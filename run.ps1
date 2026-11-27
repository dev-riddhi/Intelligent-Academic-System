<#
.SYNOPSIS
    Runs or builds both Backend and Frontend for the Intelligent Academic System.

.DESCRIPTION
    A unified orchestration script for managing development and production runs of:
    - Backend (Node.js / Hono / Drizzle ORM) on http://localhost:8000
    - Frontend (React 19 / Vite / TailwindCSS v4) on http://localhost:5173 (dev) or :4173 (preview)

.PARAMETER Mode
    Execution mode:
    - 'dev'   : Runs live development servers (backend: tsx watch, frontend: vite dev) [Default]
    - 'build' : Compiles both backend (tsc) and frontend (tsc + vite build)
    - 'prod'  : Builds (if needed) and runs production servers (backend: node/tsx, frontend: vite preview)
    - 'start' : Alias for 'prod' without forced re-building

.PARAMETER Service
    Target service:
    - 'all'      : Both Backend and Frontend [Default]
    - 'backend'  : Only Backend
    - 'frontend' : Only Frontend

.PARAMETER Separate
    Switch to launch backend and frontend in separate, dedicated PowerShell windows.
    Default is unified mode (streaming both outputs side-by-side in the current terminal).

.PARAMETER Install
    Switch to automatically run 'npm install' in both projects before starting.

.EXAMPLE
    .\run.ps1
    # Interactive menu or default to dev servers

.EXAMPLE
    .\run.ps1 dev
    # Runs dev servers for both backend and frontend in the current terminal

.EXAMPLE
    .\run.ps1 dev -Separate
    # Runs dev servers in two separate PowerShell windows

.EXAMPLE
    .\run.ps1 build
    # Compiles both backend and frontend

.EXAMPLE
    .\run.ps1 prod
    # Builds both projects and launches production servers

.EXAMPLE
    .\run.ps1 dev -Service backend
    # Runs only the backend dev server
#>

[CmdletBinding()]
param (
    [Parameter(Position = 0)]
    [ValidateSet('dev', 'build', 'prod', 'start', 'preview', 'build-run', 'help')]
    [string]$Mode,

    [Parameter(Position = 1)]
    [ValidateSet('all', 'backend', 'frontend', 'both')]
    [string]$Service = 'all',

    [Alias('SeparateWindows', 'split', 's')]
    [switch]$Separate,

    [Alias('i')]
    [switch]$Install,

    [Alias('Force', 'f', 'kill')]
    [switch]$KillConflicts,

    [Alias('h', '?')]
    [switch]$Help
)

$ErrorActionPreference = "Stop"
$ScriptRoot = $PSScriptRoot
if (-not $ScriptRoot) { $ScriptRoot = (Get-Location).Path }

$BackendDir = Join-Path $ScriptRoot "backend"
$FrontendDir = Join-Path $ScriptRoot "frontend"

# Normalize Service aliases
if ($Service -eq 'both') { $Service = 'all' }

function Show-Banner {
    Write-Host ""
    Write-Host " ==================================================================" -ForegroundColor Cyan
    Write-Host "       INTELLIGENT ACADEMIC SYSTEM - RUNNER & BUILD TOOL           " -ForegroundColor Cyan
    Write-Host " ==================================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Show-HelpText {
    Show-Banner
    Write-Host " USAGE:" -ForegroundColor Yellow
    Write-Host "   .\run.ps1 [Mode] [Service] [-Separate] [-Install]"
    Write-Host ""
    Write-Host " MODES:" -ForegroundColor Yellow
    Write-Host "   dev        Run live development servers with hot reload (default)"
    Write-Host "   build      Compile both backend (tsc) and frontend (vite build)"
    Write-Host "   prod       Build & start production servers (backend + frontend preview)"
    Write-Host "   start      Start existing production build without compiling"
    Write-Host "   help       Show this help documentation"
    Write-Host ""
    Write-Host " SERVICES:" -ForegroundColor Yellow
    Write-Host "   all        Run/build both backend and frontend (default)"
    Write-Host "   backend    Operate only on the backend service"
    Write-Host "   frontend   Operate only on the frontend service"
    Write-Host ""
    Write-Host " OPTIONS:" -ForegroundColor Yellow
    Write-Host "   -Separate, -s   Launch services in separate, dedicated console windows"
    Write-Host "   -Install,  -i   Run 'npm install' on target services before starting"
    Write-Host "   -Help,     -h   Show this help screen"
    Write-Host ""
    Write-Host " EXAMPLES:" -ForegroundColor Yellow
    Write-Host "   .\run.ps1                     # Interactive menu or run dev"
    Write-Host "   .\run.ps1 dev                 # Dev servers in unified terminal"
    Write-Host "   .\run.ps1 dev -Separate       # Dev servers in separate windows"
    Write-Host "   .\run.ps1 build               # Build both frontend & backend"
    Write-Host "   .\run.ps1 prod                # Build and launch production preview"
    Write-Host "   .\run.ps1 dev -Service backend# Run only backend dev server"
    Write-Host ""
}

if ($Help -or $Mode -eq 'help') {
    Show-HelpText
    exit 0
}

function Test-CommandAvailable {
    param([string]$Cmd)
    $found = Get-Command $Cmd -ErrorAction SilentlyContinue
    return ($null -ne $found)
}

function Test-PortInUse {
    param([int]$Port)
    try {
        $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
        if ($conns) {
            foreach ($c in $conns) {
                if ($c.OwningProcess -and $c.OwningProcess -ne 0) {
                    return [int]$c.OwningProcess
                }
            }
        }
    } catch {}

    try {
        $output = netstat -ano 2>$null | Select-String ":$Port\s+.*LISTENING\s+(\d+)"
        if ($output -match ":$Port\s+.*LISTENING\s+(\d+)") {
            return [int]$matches[1]
        }
    } catch {}

    return $null
}

function Resolve-PortConflicts {
    param([string]$TargetMode)

    if ($Service -in @('all', 'backend')) {
        Resolve-Port -Port 8000 -ServiceName "Backend"
    }

    if ($Service -in @('all', 'frontend')) {
        $frontendPort = if ($TargetMode -in @('prod', 'start', 'preview')) { 4173 } else { 5173 }
        Resolve-Port -Port $frontendPort -ServiceName "Frontend"
    }
}

function Resolve-Port {
    param([int]$Port, [string]$ServiceName)

    $pidInUse = Test-PortInUse -Port $Port
    if (-not $pidInUse) { return }

    $procName = "node"
    try {
        $p = Get-Process -Id $pidInUse -ErrorAction SilentlyContinue
        if ($p) { $procName = $p.ProcessName }
    } catch {}

    Write-Host " [WARN] Port $Port ($ServiceName) is currently in use by process: $procName (PID $pidInUse)." -ForegroundColor Yellow

    $shouldKill = $false
    if ($KillConflicts) {
        $shouldKill = $true
    } elseif ([Environment]::UserInteractive) {
        $resp = Read-Host "        Terminate conflicting PID $pidInUse to free port $Port? [Y/n, Default: Y]"
        if ([string]::IsNullOrWhiteSpace($resp) -or $resp.Trim().ToLower() -eq 'y') {
            $shouldKill = $true
        }
    }

    if ($shouldKill) {
        Write-Host "        Terminating PID $pidInUse to release port $Port..." -ForegroundColor Cyan
        try {
            cmd /c "taskkill /F /T /PID $pidInUse 2>nul" | Out-Null
            Start-Sleep -Milliseconds 600
            $stillInUse = Test-PortInUse -Port $Port
            if ($stillInUse) {
                Write-Host " [ERROR] Could not free port $Port (still occupied by PID $stillInUse)." -ForegroundColor Red
                exit 1
            } else {
                Write-Host " [OK] Port $Port has been freed." -ForegroundColor Green
            }
        } catch {
            Write-Host " [ERROR] Failed to terminate PID $($pidInUse): $_" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host " [ERROR] Cannot start $ServiceName while port $Port is occupied. Please free it and rerun." -ForegroundColor Red
        exit 1
    }
}

function Check-Prerequisites {
    Write-Host " [1/3] Checking prerequisites..." -ForegroundColor DarkGray

    if (-not (Test-CommandAvailable "node")) {
        Write-Host " [ERROR] Node.js is not found in PATH! Please install Node.js (v18+ recommended)." -ForegroundColor Red
        exit 1
    }

    if (-not (Test-CommandAvailable "npm")) {
        Write-Host " [ERROR] npm is not found in PATH!" -ForegroundColor Red
        exit 1
    }

    # Verify project directories exist
    if (-not (Test-Path $BackendDir)) {
        Write-Host " [ERROR] Backend folder not found at: $BackendDir" -ForegroundColor Red
        exit 1
    }
    if (-not (Test-Path $FrontendDir)) {
        Write-Host " [ERROR] Frontend folder not found at: $FrontendDir" -ForegroundColor Red
        exit 1
    }

    # Check backend .env
    $backendEnv = Join-Path $BackendDir ".env"
    if (-not (Test-Path $backendEnv)) {
        $exampleEnv = Join-Path $BackendDir "example.env"
        if (Test-Path $exampleEnv) {
            Write-Host " [WARN] Backend .env not found. Creating from example.env..." -ForegroundColor Yellow
            Copy-Item $exampleEnv $backendEnv
            Write-Host " [INFO] Created backend/.env successfully." -ForegroundColor Green
        } else {
            Write-Host " [WARN] Backend .env file not found. Ensure DATABASE_URL is set in your environment." -ForegroundColor Yellow
        }
    }

    # Check dependencies
    if ($Install) {
        Invoke-InstallDependencies
    } else {
        $backendModules = Join-Path $BackendDir "node_modules"
        $frontendModules = Join-Path $FrontendDir "node_modules"
        $needsInstall = $false

        if (($Service -in @('all', 'backend')) -and (-not (Test-Path $backendModules))) {
            Write-Host " [WARN] Backend node_modules missing." -ForegroundColor Yellow
            $needsInstall = $true
        }
        if (($Service -in @('all', 'frontend')) -and (-not (Test-Path $frontendModules))) {
            Write-Host " [WARN] Frontend node_modules missing." -ForegroundColor Yellow
            $needsInstall = $true
        }

        if ($needsInstall) {
            Write-Host " [INFO] Running 'npm install' on missing packages..." -ForegroundColor Cyan
            Invoke-InstallDependencies
        }
    }

    Write-Host " [OK] Prerequisites validated." -ForegroundColor Green
}

function Invoke-InstallDependencies {
    if ($Service -in @('all', 'backend')) {
        Write-Host " --> Installing Backend dependencies..." -ForegroundColor Cyan
        Push-Location $BackendDir
        try { npm install } finally { Pop-Location }
    }
    if ($Service -in @('all', 'frontend')) {
        Write-Host " --> Installing Frontend dependencies..." -ForegroundColor Cyan
        Push-Location $FrontendDir
        try { npm install } finally { Pop-Location }
    }
}

function Invoke-BuildProjects {
    param([bool]$StopOnError = $true)

    Write-Host " ==================================================================" -ForegroundColor DarkCyan
    Write-Host "                        BUILDING PROJECTS                          " -ForegroundColor DarkCyan
    Write-Host " ==================================================================" -ForegroundColor DarkCyan

    $buildSuccess = $true
    $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()

    if ($Service -in @('all', 'backend')) {
        Write-Host " [BUILD] Building Backend (tsc)..." -ForegroundColor Cyan
        Push-Location $BackendDir
        try {
            cmd /c "npm run build"
            if ($LASTEXITCODE -ne 0) {
                Write-Host " [FAIL] Backend build failed with exit code $LASTEXITCODE!" -ForegroundColor Red
                $buildSuccess = $false
            } else {
                Write-Host " [OK] Backend build completed successfully (dist/)." -ForegroundColor Green
            }
        } finally {
            Pop-Location
        }
    }

    if ($buildSuccess -and ($Service -in @('all', 'frontend'))) {
        Write-Host " [BUILD] Building Frontend (tsc + vite build)..." -ForegroundColor Magenta
        Push-Location $FrontendDir
        try {
            cmd /c "npm run build"
            if ($LASTEXITCODE -ne 0) {
                Write-Host " [FAIL] Frontend build failed with exit code $LASTEXITCODE!" -ForegroundColor Red
                $buildSuccess = $false
            } else {
                Write-Host " [OK] Frontend build completed successfully (dist/)." -ForegroundColor Green
            }
        } finally {
            Pop-Location
        }
    }

    $stopwatch.Stop()
    $elapsed = [math]::Round($stopwatch.Elapsed.TotalSeconds, 2)

    if ($buildSuccess) {
        Write-Host ""
        Write-Host " [SUCCESS] Build finished cleanly in $elapsed seconds!" -ForegroundColor Green
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host " [ERROR] One or more builds failed after $elapsed seconds." -ForegroundColor Red
        Write-Host ""
        if ($StopOnError) { exit 1 }
    }

    return $buildSuccess
}

function Start-ServicesSeparate {
    param(
        [string]$BackendCmd,
        [string]$FrontendCmd,
        [string]$ModeLabel
    )

    Write-Host " [LAUNCH] Opening services in separate PowerShell windows..." -ForegroundColor Cyan

    if ($Service -in @('all', 'backend')) {
        Write-Host "  -> Launching Backend window..." -ForegroundColor Cyan
        $backendScript = @"
`$host.UI.RawUI.WindowTitle = 'IAS Backend - [$ModeLabel]'
Set-Location '$BackendDir'
Write-Host '===================================================' -ForegroundColor Cyan
Write-Host ' Intelligent Academic System - Backend ($ModeLabel)' -ForegroundColor Cyan
Write-Host ' http://localhost:8000' -ForegroundColor Cyan
Write-Host '===================================================' -ForegroundColor Cyan
$BackendCmd
"@
        Start-Process powershell.exe -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $backendScript
    }

    if ($Service -in @('all', 'frontend')) {
        Write-Host "  -> Launching Frontend window..." -ForegroundColor Magenta
        $frontendScript = @"
`$host.UI.RawUI.WindowTitle = 'IAS Frontend - [$ModeLabel]'
Set-Location '$FrontendDir'
Write-Host '===================================================' -ForegroundColor Magenta
Write-Host ' Intelligent Academic System - Frontend ($ModeLabel)' -ForegroundColor Magenta
Write-Host '===================================================' -ForegroundColor Magenta
$FrontendCmd
"@
        Start-Process powershell.exe -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $frontendScript
    }

    Write-Host ""
    Write-Host " [OK] Both service windows are running." -ForegroundColor Green
    Write-Host "      Backend API : http://localhost:8000/api/v1" -ForegroundColor Cyan
    $uiPort = if ($ModeLabel -eq 'PROD') { "4173" } else { "5173" }
    Write-Host "      Frontend UI : http://localhost:$uiPort" -ForegroundColor Magenta
    Write-Host ""
}

function Start-ServicesUnified {
    param(
        [string]$BackendNpmScript,
        [string]$FrontendNpmScript,
        [string]$ModeLabel
    )

    Write-Host " ==================================================================" -ForegroundColor DarkGreen
    Write-Host "             STARTING SERVERS (UNIFIED CONSOLE)                    " -ForegroundColor DarkGreen
    Write-Host "   Press [Ctrl + C] anytime to stop all running services cleanly   " -ForegroundColor DarkYellow
    Write-Host " ==================================================================" -ForegroundColor DarkGreen
    Write-Host ""

    $jobBackend = $null
    $jobFrontend = $null
    $backendPid = $null
    $frontendPid = $null

    $origPreference = $ErrorActionPreference
    $ErrorActionPreference = "Continue"

    if ($Service -in @('all', 'backend')) {
        $jobBackend = Start-Job -ScriptBlock {
            param($dir, $npmScript)
            Set-Location $dir
            $env:FORCE_COLOR = "1"
            $proc = [System.Diagnostics.Process]::GetCurrentProcess()
            Write-Output "JOB_PID:$($proc.Id)"
            & npm.cmd run $npmScript 2>&1
        } -ArgumentList $BackendDir, $BackendNpmScript
    }

    if ($Service -in @('all', 'frontend')) {
        $jobFrontend = Start-Job -ScriptBlock {
            param($dir, $npmScript)
            Set-Location $dir
            $env:FORCE_COLOR = "1"
            $proc = [System.Diagnostics.Process]::GetCurrentProcess()
            Write-Output "JOB_PID:$($proc.Id)"
            & npm.cmd run $npmScript 2>&1
        } -ArgumentList $FrontendDir, $FrontendNpmScript
    }

    $running = $true

    try {
        while ($running) {
            $hasActive = $false

            if ($jobBackend) {
                if ($jobBackend.State -eq 'Running') { $hasActive = $true }
                $bOut = Receive-Job $jobBackend -ErrorAction SilentlyContinue
                if ($bOut) {
                    foreach ($item in $bOut) {
                        $line = if ($item -is [System.Management.Automation.ErrorRecord]) { $item.Exception.Message } else { [string]$item }
                        if ($line -match "^JOB_PID:(\d+)") {
                            $backendPid = $matches[1]
                        } elseif (-not [string]::IsNullOrWhiteSpace($line)) {
                            Write-Host "[BACKEND]  " -ForegroundColor Cyan -NoNewline
                            Write-Host $line
                        }
                    }
                }
            }

            if ($jobFrontend) {
                if ($jobFrontend.State -eq 'Running') { $hasActive = $true }
                $fOut = Receive-Job $jobFrontend -ErrorAction SilentlyContinue
                if ($fOut) {
                    foreach ($item in $fOut) {
                        $line = if ($item -is [System.Management.Automation.ErrorRecord]) { $item.Exception.Message } else { [string]$item }
                        if ($line -match "^JOB_PID:(\d+)") {
                            $frontendPid = $matches[1]
                        } elseif (-not [string]::IsNullOrWhiteSpace($line)) {
                            Write-Host "[FRONTEND] " -ForegroundColor Magenta -NoNewline
                            Write-Host $line
                        }
                    }
                }
            }

            if (-not $hasActive) {
                Write-Host " [INFO] All services have completed or stopped." -ForegroundColor Yellow
                $running = $false
                break
            }

            Start-Sleep -Milliseconds 80
        }
    }
    finally {
        Write-Host ""
        Write-Host " [STOP] Shutting down services..." -ForegroundColor Yellow

        if ($backendPid) {
            cmd /c "taskkill /F /T /PID $backendPid 2>nul" | Out-Null
        }
        if ($frontendPid) {
            cmd /c "taskkill /F /T /PID $frontendPid 2>nul" | Out-Null
        }

        $jobsToStop = @()
        if ($jobBackend) { $jobsToStop += $jobBackend }
        if ($jobFrontend) { $jobsToStop += $jobFrontend }

        if ($jobsToStop.Count -gt 0) {
            Stop-Job $jobsToStop -ErrorAction SilentlyContinue | Out-Null
            Remove-Job $jobsToStop -Force -ErrorAction SilentlyContinue | Out-Null
        }

        Write-Host " [OK] All processes stopped cleanly. Ports released." -ForegroundColor Green
        $ErrorActionPreference = $origPreference
    }
}

# ----------------- Main Entry Point -----------------

Show-Banner

# If no mode supplied, prompt interactively if possible or default to dev
if ([string]::IsNullOrWhiteSpace($Mode)) {
    Write-Host " Choose execution mode:" -ForegroundColor White
    Write-Host "   [1] dev    - Run Development servers (hot reload, tsx + vite)" -ForegroundColor Cyan
    Write-Host "   [2] prod   - Build & run Production servers (node + vite preview)" -ForegroundColor Green
    Write-Host "   [3] build  - Build both Frontend and Backend only" -ForegroundColor Yellow
    Write-Host "   [4] start  - Run existing Production build without rebuilding" -ForegroundColor Blue
    Write-Host "   [Q] Quit" -ForegroundColor DarkGray
    Write-Host ""

    $choice = Read-Host " Enter choice [1-4, Default: 1]"
    switch ($choice.Trim().ToLower()) {
        "2"      { $Mode = "prod" }
        "prod"   { $Mode = "prod" }
        "3"      { $Mode = "build" }
        "build"  { $Mode = "build" }
        "4"      { $Mode = "start" }
        "start"  { $Mode = "start" }
        "q"      { Write-Host " Exited."; exit 0 }
        "quit"   { Write-Host " Exited."; exit 0 }
        default  { $Mode = "dev" }
    }
}

# Normalize Mode aliases
if ($Mode -in @('build-run', 'preview')) { $Mode = 'prod' }

Check-Prerequisites

switch ($Mode) {
    "build" {
        [void](Invoke-BuildProjects -StopOnError $true)
        Write-Host " Hint: To run the newly built production version, run: .\run.ps1 prod" -ForegroundColor DarkGray
    }

    "dev" {
        Resolve-PortConflicts -TargetMode "dev"

        Write-Host " Starting Development Servers..." -ForegroundColor Cyan
        Write-Host "   Backend  : tsx watch src/index.ts -> http://localhost:8000" -ForegroundColor Cyan
        Write-Host "   Frontend : vite                   -> http://localhost:5173" -ForegroundColor Magenta
        Write-Host ""

        if ($Separate) {
            Start-ServicesSeparate -BackendCmd "npm run dev" -FrontendCmd "npm run dev" -ModeLabel "DEV"
        } else {
            Start-ServicesUnified -BackendNpmScript "dev" -FrontendNpmScript "dev" -ModeLabel "DEV"
        }
    }

    "prod" {
        # Check if build dists exist; if not, build them
        $backendDist = Join-Path $BackendDir "dist"
        $frontendDist = Join-Path $FrontendDir "dist"

        $needsBuild = (-not (Test-Path $backendDist)) -or (-not (Test-Path $frontendDist))
        if ($needsBuild) {
            Write-Host " [INFO] Built artifacts missing in dist/. Running build first..." -ForegroundColor Yellow
            [void](Invoke-BuildProjects -StopOnError $true)
        } else {
            Write-Host " [INFO] Found existing build in dist/. (Tip: use '.\run.ps1 build' if you made code changes)" -ForegroundColor DarkGray
        }

        Resolve-PortConflicts -TargetMode "prod"

        Write-Host " Starting Production Servers..." -ForegroundColor Green
        Write-Host "   Backend  : npm start        -> http://localhost:8000" -ForegroundColor Cyan
        Write-Host "   Frontend : npm run preview  -> http://localhost:4173" -ForegroundColor Magenta
        Write-Host ""

        if ($Separate) {
            Start-ServicesSeparate -BackendCmd "npm start" -FrontendCmd "npm run preview" -ModeLabel "PROD"
        } else {
            Start-ServicesUnified -BackendNpmScript "start" -FrontendNpmScript "preview" -ModeLabel "PROD"
        }
    }

    "start" {
        # Start without forced build
        $backendDist = Join-Path $BackendDir "dist"
        $frontendDist = Join-Path $FrontendDir "dist"
        if ((-not (Test-Path $backendDist)) -or (-not (Test-Path $frontendDist))) {
            Write-Host " [WARN] Built artifacts not found. Building now..." -ForegroundColor Yellow
            [void](Invoke-BuildProjects -StopOnError $true)
        }

        Resolve-PortConflicts -TargetMode "prod"

        Write-Host " Starting Production Servers..." -ForegroundColor Green
        Write-Host "   Backend  : npm start        -> http://localhost:8000" -ForegroundColor Cyan
        Write-Host "   Frontend : npm run preview  -> http://localhost:4173" -ForegroundColor Magenta
        Write-Host ""

        if ($Separate) {
            Start-ServicesSeparate -BackendCmd "npm start" -FrontendCmd "npm run preview" -ModeLabel "PROD"
        } else {
            Start-ServicesUnified -BackendNpmScript "start" -FrontendNpmScript "preview" -ModeLabel "PROD"
        }
    }
}
