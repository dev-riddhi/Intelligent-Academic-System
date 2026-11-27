#!/usr/bin/env bash

# ==============================================================================
# Intelligent Academic System - Runner & Build Tool (Bash)
# ==============================================================================
# Works on Linux, macOS, WSL, and Git Bash.
# ==============================================================================

set -e

# Colors
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
GRAY='\033[0;90m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Directories
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="${SCRIPT_DIR}/backend"
FRONTEND_DIR="${SCRIPT_DIR}/frontend"

# Default arguments
MODE=""
SERVICE="all"
DO_INSTALL=false
FORCE=false

show_banner() {
    echo ""
    echo -e "${CYAN}==================================================================${NC}"
    echo -e "${CYAN}${BOLD}       INTELLIGENT ACADEMIC SYSTEM - RUNNER & BUILD TOOL          ${NC}"
    echo -e "${CYAN}==================================================================${NC}"
    echo ""
}

show_help() {
    show_banner
    echo -e "${YELLOW}USAGE:${NC}"
    echo -e "  ./run.sh [Mode] [Service] [Options]"
    echo ""
    echo -e "${YELLOW}MODES:${NC}"
    echo -e "  ${BOLD}dev${NC}        Run live development servers with hot reload (default)"
    echo -e "  ${BOLD}build${NC}      Compile both backend (tsc) and frontend (vite build)"
    echo -e "  ${BOLD}prod${NC}       Build & start production servers (backend + frontend preview)"
    echo -e "  ${BOLD}start${NC}      Start existing production build without compiling"
    echo -e "  ${BOLD}help${NC}       Show this help documentation"
    echo ""
    echo -e "${YELLOW}SERVICES:${NC}"
    echo -e "  ${BOLD}all${NC}        Operate on both backend and frontend (default)"
    echo -e "  ${BOLD}backend${NC}    Operate only on the backend service"
    echo -e "  ${BOLD}frontend${NC}   Operate only on the frontend service"
    echo ""
    echo -e "${YELLOW}OPTIONS:${NC}"
    echo -e "  -i, --install    Run 'npm install' on target services before starting"
    echo -e "  -h, --help       Show this help screen"
    echo ""
    echo -e "${YELLOW}EXAMPLES:${NC}"
    echo -e "  ./run.sh                     # Interactive mode or dev"
    echo -e "  ./run.sh dev                 # Run dev servers"
    echo -e "  ./run.sh build               # Build both frontend & backend"
    echo -e "  ./run.sh prod                # Build and launch production preview"
    echo -e "  ./run.sh dev backend         # Run only backend dev server"
    echo -e "  ./run.sh dev --install       # Install missing packages then run dev"
    echo ""
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case "$1" in
        dev|build|prod|start|preview|build-run)
            MODE="$1"
            shift
            ;;
        all|backend|frontend|both)
            SERVICE="$1"
            if [ "$SERVICE" = "both" ]; then SERVICE="all"; fi
            shift
            ;;
        -i|--install)
            DO_INSTALL=true
            shift
            ;;
        -f|--force)
            FORCE=true
            shift
            ;;
        -h|--help|help)
            show_help
            exit 0
            ;;
        *)
            echo -e "${RED}[ERROR] Unknown option or argument: $1${NC}"
            show_help
            exit 1
            ;;
    esac
done

# Normalize mode aliases
if [ "$MODE" = "preview" ] || [ "$MODE" = "build-run" ]; then
    MODE="prod"
fi

show_banner

# If mode is not supplied, show interactive menu if running interactively
if [ -z "$MODE" ]; then
    if [ -t 0 ]; then
        echo -e "${BOLD}Choose execution mode:${NC}"
        echo -e "  ${CYAN}[1] dev   - Run Development servers (hot reload, tsx + vite)${NC}"
        echo -e "  ${GREEN}[2] prod  - Build & run Production servers (node + vite preview)${NC}"
        echo -e "  ${YELLOW}[3] build - Build both Frontend and Backend only${NC}"
        echo -e "  ${BLUE}[4] start - Run existing Production build without rebuilding${NC}"
        echo -e "  ${GRAY}[Q] Quit${NC}"
        echo ""
        read -r -p "Enter choice [1-4, Default: 1]: " choice
        case "$choice" in
            2|prod)   MODE="prod" ;;
            3|build)  MODE="build" ;;
            4|start)  MODE="start" ;;
            q|Q|quit) echo "Exited."; exit 0 ;;
            *)        MODE="dev" ;;
        esac
    else
        MODE="dev"
    fi
fi

# Function to check command existence
check_command() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a TCP port is in use
check_port() {
    local port="$1"
    if check_command lsof; then
        lsof -i :"$port" -sTCP:LISTEN -t 2>/dev/null || true
    elif check_command fuser; then
        fuser "$port/tcp" 2>/dev/null || true
    elif check_command netstat; then
        netstat -ano 2>/dev/null | grep -E "(:|\\.)${port}\\s+.*LISTEN" | awk '{print $NF}' || true
    fi
}

# Prerequisite Checks
echo -e "${GRAY}[1/3] Checking prerequisites...${NC}"

if ! check_command node; then
    echo -e "${RED}[ERROR] Node.js is not installed or not in PATH! Please install Node.js.${NC}"
    exit 1
fi

if ! check_command npm; then
    echo -e "${RED}[ERROR] npm is not installed or not in PATH!${NC}"
    exit 1
fi

if [ ! -d "$BACKEND_DIR" ]; then
    echo -e "${RED}[ERROR] Backend directory not found at: $BACKEND_DIR${NC}"
    exit 1
fi

if [ ! -d "$FRONTEND_DIR" ]; then
    echo -e "${RED}[ERROR] Frontend directory not found at: $FRONTEND_DIR${NC}"
    exit 1
fi

# Check backend .env
BACKEND_ENV="${BACKEND_DIR}/.env"
if [ ! -f "$BACKEND_ENV" ]; then
    EXAMPLE_ENV="${BACKEND_DIR}/example.env"
    if [ -f "$EXAMPLE_ENV" ]; then
        echo -e "${YELLOW}[WARN] Backend .env not found. Creating from example.env...${NC}"
        cp "$EXAMPLE_ENV" "$BACKEND_ENV"
        echo -e "${GREEN}[INFO] Created backend/.env successfully.${NC}"
    else
        echo -e "${YELLOW}[WARN] Backend .env not found. Ensure DATABASE_URL is set in environment.${NC}"
    fi
fi

# Install dependencies if needed
install_deps() {
    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "backend" ]; then
        echo -e "${CYAN}--> Installing Backend dependencies...${NC}"
        (cd "$BACKEND_DIR" && npm install)
    fi
    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "frontend" ]; then
        echo -e "${MAGENTA}--> Installing Frontend dependencies...${NC}"
        (cd "$FRONTEND_DIR" && npm install)
    fi
}

if [ "$DO_INSTALL" = true ]; then
    install_deps
else
    needs_install=false
    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "backend" ]; then
        if [ ! -d "${BACKEND_DIR}/node_modules" ]; then
            echo -e "${YELLOW}[WARN] Backend node_modules is missing.${NC}"
            needs_install=true
        fi
    fi
    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "frontend" ]; then
        if [ ! -d "${FRONTEND_DIR}/node_modules" ]; then
            echo -e "${YELLOW}[WARN] Frontend node_modules is missing.${NC}"
            needs_install=true
        fi
    fi
    if [ "$needs_install" = true ]; then
        echo -e "${CYAN}[INFO] Automatically running 'npm install' on missing packages...${NC}"
        install_deps
    fi
fi

echo -e "${GREEN}[OK] Prerequisites validated.${NC}"

# Port conflict resolution
resolve_port() {
    local port="$1"
    local service_name="$2"
    local pid_in_use
    pid_in_use=$(check_port "$port" | head -n 1)

    if [ -n "$pid_in_use" ]; then
        echo -e "${YELLOW}[WARN] Port $port ($service_name) is currently in use by PID: $pid_in_use.${NC}"
        local should_kill=false
        if [ "$FORCE" = true ]; then
            should_kill=true
        elif [ -t 0 ]; then
            read -r -p "       Terminate conflicting PID $pid_in_use to free port $port? [Y/n, Default: Y]: " resp
            if [ -z "$resp" ] || [ "$resp" = "y" ] || [ "$resp" = "Y" ]; then
                should_kill=true
            fi
        fi

        if [ "$should_kill" = true ]; then
            echo -e "${CYAN}       Terminating PID $pid_in_use to release port $port...${NC}"
            kill_tree "$pid_in_use"
            sleep 0.6
            local still_in_use
            still_in_use=$(check_port "$port" | head -n 1)
            if [ -n "$still_in_use" ]; then
                echo -e "${RED}[ERROR] Could not free port $port (still in use by PID $still_in_use).${NC}"
                exit 1
            else
                echo -e "${GREEN}[OK] Port $port has been freed.${NC}"
            fi
        else
            echo -e "${RED}[ERROR] Cannot start $service_name while port $port is occupied.${NC}"
            exit 1
        fi
    fi
}

resolve_port_conflicts() {
    local target_mode="$1"
    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "backend" ]; then
        resolve_port 8000 "Backend"
    fi

    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "frontend" ]; then
        local ui_port=5173
        if [ "$target_mode" = "prod" ]; then ui_port=4173; fi
        resolve_port "$ui_port" "Frontend"
    fi
}

# Build function
build_projects() {
    echo -e "${CYAN}==================================================================${NC}"
    echo -e "${CYAN}${BOLD}                        BUILDING PROJECTS                         ${NC}"
    echo -e "${CYAN}==================================================================${NC}"

    local start_time
    start_time=$(date +%s)

    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "backend" ]; then
        echo -e "${CYAN}[BUILD] Building Backend (tsc)...${NC}"
        (cd "$BACKEND_DIR" && npm run build)
        echo -e "${GREEN}[OK] Backend build completed (dist/).${NC}"
    fi

    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "frontend" ]; then
        echo -e "${MAGENTA}[BUILD] Building Frontend (tsc -b && vite build)...${NC}"
        (cd "$FRONTEND_DIR" && npm run build)
        echo -e "${GREEN}[OK] Frontend build completed (dist/).${NC}"
    fi

    local end_time
    end_time=$(date +%s)
    local elapsed=$((end_time - start_time))

    echo ""
    echo -e "${GREEN}[SUCCESS] All requested builds finished cleanly in ${elapsed}s!${NC}"
    echo ""
}

# Prefix helper for unified streaming
prefix_output() {
    local tag="$1"
    local color="$2"
    while IFS= read -r line || [ -n "$line" ]; do
        printf "${color}%s${NC} %s\n" "$tag" "$line"
    done
}

# Recursive process killer for clean termination
kill_tree() {
    local pid="$1"
    if [ -z "$pid" ]; then return 0; fi

    # Terminate child processes if pkill/pgrep is available
    if check_command pkill; then
        pkill -P "$pid" 2>/dev/null || true
    fi

    # On Windows / Git Bash, taskkill cleans up windows native processes reliably
    if check_command taskkill; then
        taskkill /F /T /PID "$pid" >/dev/null 2>&1 || true
    fi

    kill -TERM "$pid" 2>/dev/null || true
    sleep 0.1
    kill -KILL "$pid" 2>/dev/null || true
}

# Server runner (Unified)
run_servers() {
    local backend_npm_cmd="$1"
    local frontend_npm_cmd="$2"
    local mode_label="$3"

    echo -e "${GREEN}==================================================================${NC}"
    echo -e "${GREEN}${BOLD}             STARTING SERVERS (UNIFIED CONSOLE)                   ${NC}"
    echo -e "${YELLOW}   Press [Ctrl + C] anytime to stop all running services cleanly  ${NC}"
    echo -e "${GREEN}==================================================================${NC}"
    echo ""

    local backend_pid=""
    local frontend_pid=""

    cleanup() {
        echo ""
        echo -e "${YELLOW}[STOP] Shutting down services...${NC}"
        if [ -n "$backend_pid" ]; then kill_tree "$backend_pid"; fi
        if [ -n "$frontend_pid" ]; then kill_tree "$frontend_pid"; fi
        echo -e "${GREEN}[OK] All processes stopped. Ports released.${NC}"
        exit 0
    }

    trap cleanup INT TERM EXIT

    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "backend" ]; then
        (
            cd "$BACKEND_DIR"
            export FORCE_COLOR="1"
            npm run "$backend_npm_cmd"
        ) 2>&1 | prefix_output "[BACKEND] " "$CYAN" &
        backend_pid=$!
    fi

    if [ "$SERVICE" = "all" ] || [ "$SERVICE" = "frontend" ]; then
        (
            cd "$FRONTEND_DIR"
            export FORCE_COLOR="1"
            npm run "$frontend_npm_cmd"
        ) 2>&1 | prefix_output "[FRONTEND]" "$MAGENTA" &
        frontend_pid=$!
    fi

    # Wait for child processes
    wait
}

# Mode execution routing
case "$MODE" in
    build)
        build_projects
        echo -e "${GRAY}Hint: To run the production servers, run: ./run.sh prod${NC}"
        ;;

    dev)
        resolve_port_conflicts "dev"
        echo -e "${CYAN}Starting Development Servers...${NC}"
        echo -e "  ${CYAN}Backend  : tsx watch src/index.ts -> http://localhost:8000${NC}"
        echo -e "  ${MAGENTA}Frontend : vite                   -> http://localhost:5173${NC}"
        echo ""
        run_servers "dev" "dev" "DEV"
        ;;

    prod)
        backend_dist="${BACKEND_DIR}/dist"
        frontend_dist="${FRONTEND_DIR}/dist"
        if [ ! -d "$backend_dist" ] || [ ! -d "$frontend_dist" ]; then
            echo -e "${YELLOW}[INFO] Missing build artifacts in dist/. Building now...${NC}"
            build_projects
        else
            echo -e "${GRAY}[INFO] Found existing build in dist/. (Use './run.sh build' if you updated code)${NC}"
        fi

        resolve_port_conflicts "prod"
        echo -e "${GREEN}Starting Production Servers...${NC}"
        echo -e "  ${CYAN}Backend  : npm start        -> http://localhost:8000${NC}"
        echo -e "  ${MAGENTA}Frontend : npm run preview  -> http://localhost:4173${NC}"
        echo ""
        run_servers "start" "preview" "PROD"
        ;;

    start)
        backend_dist="${BACKEND_DIR}/dist"
        frontend_dist="${FRONTEND_DIR}/dist"
        if [ ! -d "$backend_dist" ] || [ ! -d "$frontend_dist" ]; then
            echo -e "${YELLOW}[WARN] Built artifacts not found. Building now...${NC}"
            build_projects
        fi

        resolve_port_conflicts "prod"
        echo -e "${GREEN}Starting Production Servers...${NC}"
        echo -e "  ${CYAN}Backend  : npm start        -> http://localhost:8000${NC}"
        echo -e "  ${MAGENTA}Frontend : npm run preview  -> http://localhost:4173${NC}"
        echo ""
        run_servers "start" "preview" "PROD"
        ;;
esac

