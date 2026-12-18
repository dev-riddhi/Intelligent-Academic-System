# Intelligent Academic System (IAS)

[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Hono](https://img.shields.io/badge/Hono-Framework-E36002?logo=hono&logoColor=white)](https://hono.dev/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-PostgreSQL-C5F74F?logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)

**Intelligent Academic System (IAS)** is a modern, enterprise-grade academic management, registrar, and institutional governance platform designed for universities, colleges, and higher-education research institutes.

Engineered with end-to-end type safety from the PostgreSQL database schema up to the React 19 UI layer, IAS unifies scholar records, faculty appointments, ABET curricular catalogs, attendance compliance tracking, FERPA-certified archival credentials, and executive analytics into a cohesive system.

---

## 🏛️ System Architecture Overview

```
                                  +------------------------------------+
                                  |         Web Browser Client         |
                                  |    React 19 + TypeScript + Vite 8  |
                                  +-----------------+------------------+
                                                    |
                                    REST API / JSON | (Bearer JWT)
                                                    v
                                  +-----------------+------------------+
                                  |        Backend API Server          |
                                  |       Hono on Node.js Runtime      |
                                  +--------+------------------+--------+
                                           |                  |
                       Zod Input Validation|                  |Auth Middleware
                                           v                  v
                                  +--------+------------------+--------+
                                  |        Domain Service Layer        |
                                  | (Students, Faculty, Academics, etc)|
                                  +-----------------+------------------+
                                                    |
                                         Drizzle ORM| (UUIDv7 Keys)
                                                    v
                                  +-----------------+------------------+
                                  |       PostgreSQL Database          |
                                  |   (26 Relational Domain Tables)    |
                                  +------------------------------------+
```

---

## ✨ Key Capabilities & Modules

### 1. Persona-Driven Layouts & Flat Navigation
- **Automatic Role-Based Dispatch**: Logging in as a **Student**, **Employee**, or **Admin** automatically routes the user to their respective layout and dashboard view.
- **Student Layout (`StudentLayout.tsx`)**: Dedicated scholar environment providing views for personal degree progress, timetable, certified transcripts, roll call logs, official credentials, and bursar ledger.
- **Employee Layout (`EmployeeLayout.tsx`)**: Dynamically shifts left navigation options based on employee assignment:
  - **Teacher**: Faculty Dashboard, Assigned Sections, Roll Call Register, Gradebook & Marks.
  - **IT**: Systems Dashboard, Server Infrastructure, Access & Security, Service Desk Tickets.
  - **Accounts**: Bursar Dashboard, Tuition Fee Collections, Faculty Payroll Ledger, General Ledgers & Audits.
- **Admin Layout (`AdminLayout.tsx`)**: Central institutional command center with directory governance, college structure, curricular catalog, ABET compliance, system settings, and database backups.
- **Flat Navigation Hierarchy**: The left navigation bar strictly uses **page names as navigation tiles** with **zero category grouping**, ensuring immediate one-click discoverability.

### 2. Scholar & Student Registry
- Comprehensive roster tracking matriculation year, degree program, cumulative GPA, credits completed, and academic status.
- Color-coded GPA benchmarks: **Green** (Honor Roll / Dean's List $\ge 3.5$), **Neutral** ($3.0 - 3.49$), and **Red** (Academic Review / Probation $< 3.0$).
- Modal-driven new scholar matriculation workflow and comprehensive student dossier view.

### 3. Faculty & Department Governance
- Directory of academic deans, department chairs, and professors across academic colleges.
- Office hours, teaching section allocations, advisee counts, and scholarly portfolios.
- Rapid appointment workflow for new instructors and tenure evaluation records.

### 4. Curricular Course Catalog & Schedule
- Departmental course listings with credit hours, lecture/lab schedules, prerequisites, and capacity monitoring.
- Dynamic enrollment load tracking: **Green** ($<85\%$ capacity), **Yellow** ($85\% - 99\%$), and **Red** ($100\%$ full / waitlisted).
- Detailed ABET syllabus inspector and section creation engine.

### 5. Attendance & Roll Call Compliance
- Class-session-based roll call ledger with four-way toggle: **Present** (Green), **Late** (Yellow), **Absent** (Red), and **Excused** (Neutral).
- Real-time session attendance quota calculations compliant with ABET accreditation benchmarks.
- Automated threshold warnings for students with attendance rates below mandatory course thresholds.

### 6. FERPA Credential & Document Archive
- Cryptographically verified repository for official transcripts, syllabi, tenure files, and student petitions.
- Multi-format archival support (PDF, DOCX, XLSX) with digital signature auditing and document inspector.

### 7. Institutional Governance & Registry Settings
- System-wide policy controls for campus identifiers, active term census windows, and registrar correspondence.
- Grading threshold customizers (Dean's List GPA cutoffs, probation triggers, prerequisite locks).
- Strict FERPA directory suppression toggles and mandatory FIDO2 / 2FA enforcement settings.

### 8. Unified Institutional UI Component Library
A comprehensive design system in `frontend/src/components/common/` adhering strictly to `layout_helper.md` geometry and monochrome authority:
- **`Button`**: Variants (`primary`, `secondary`, `outline`, `ghost`, `danger`, `success`, `warning`), sizes (`sm`, `md`, `lg`, `icon-sm`, `icon`, `icon-lg`), loading spinners, and icon slots.
- **`Badge`**: High-density tags (`neutral`, `success`, `failure`, `warning`, `primary`, `scholar`) with optional dot indicators.
- **`Icon`**: Centralized icon helper with standardized sizing tokens (`xs: 12px`, `sm: 14px`, `md: 16px`, `lg: 18px`, `xl: 22px`) and re-exported Lucide icons.
- **`Input` & `SearchInput`**: Institutional inputs with left/right icons, error/helper text, and clear buttons.
- **`Dropdown` & `Select`**: Dropdown menus and accessible custom single-selection controls with click-away support.
- **`Card`**: Structured card hierarchy (`Card`, `CardHeader`, `CardContent`, `CardFooter`) with clean hairline dividers.
- **`Table`**: Standardized data ledgers (`Table`, `TableContainer`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableEmptyState`).
- **`Modal`**: High-contrast dialogs with backdrop blur, escape key handlers, and clean header/content/footer layouts.
- **`Tabs`**: Pill and underline style category switchers.

### 9. Modular Route Category API Architecture (`frontend/src/api/`)
The frontend contains a modular, typed API service layer categorized by domain routes as documented in `backend/API.md`:
- **`client.ts`**: Core HTTP client with JWT Bearer token management, automatic 401 token refresh queue, and typed error handling (`ApiError`).
- **`auth.ts`**: Authentication endpoints (`POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`).
- **`students.ts`**: Student registry operations (`GET /students`, `GET /students/:id`, `POST /students`, `PATCH /students/:id`, `DELETE /students/:id`).
- **`faculty.ts`**: Faculty appointments and professorship directory (`GET /faculty`, `POST /faculty`, `PATCH /faculty/:id`, `DELETE /faculty/:id`).
- **`academic.ts`**: Academic governance (`GET /academic/departments`, `/programs`, `/courses`, `/years`).
- **`attendance.ts`**: Roll call compliance logging and session query (`GET /attendance`, `POST /attendance`).
- **`documents.ts`**: FERPA document archiving (`GET /documents`, `POST /documents`).
- **`dashboard.ts`**: Institutional metrics aggregation (`GET /dashboard/stats`).
- **`system.ts`**: Platform health check (`GET /health`).
- **`index.ts`**: Central barrel export with unified `api` namespace.

---

## 🎨 Visual Identity & Theme Architecture

The system implements the **Monochrome Authority** design doctrine:
- **Zero Neon Effect**: Saturated greens, magentas, cyans, and neon glows are completely prohibited.
- **Pure Black Canvas (Dark Theme)**: Dark mode background is pure black `#000000`, with white text and muted shades of white/zinc (`#A1A1AA`, `#71717A`) for secondary layers.
- **Pure White Canvas (Light Theme)**: Light mode canvas is `#FFFFFF` with zinc backgrounds (`#F4F4F5`, `#FAFAFA`) and rich black text (`#09090B`).
- **Semantic Colors**:
  - 🟢 **Success**: Forest/Emerald `#15803D` / `#22C55E`
  - 🔴 **Failure**: Crimson/Red `#B91C1C` / `#EF4444`
  - 🟡 **Warning / Wrong**: Amber/Yellow `#B45309` / `#F59E0B`
- **Fluid Layout Geometry**: Critical layout containers strictly follow `layout_helper.md` rules with `minWidth: 0`, explicit padding/gap, and boundary safeguards.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v20.x` or `v22.x` (LTS recommended)
- **PostgreSQL**: `v15+` or `v16+`

---

### 1. Backend Setup

1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Create your local environment configuration:
   ```bash
   cp example.env .env
   ```

4. Edit `.env` with your PostgreSQL database credentials and JWT secret keys:
   ```env
   PORT=8000
   DATABASE_URL=postgresql://postgres:password@localhost:5432/academic_system
   JWT_SECRET=super_secret_jwt_key_here
   JWT_REFRESH_SECRET=super_secret_refresh_key_here
   ```

5. Push the database schema:
   ```bash
   npm run db:push
   ```

6. Start the backend development server:
   ```bash
   npm run dev
   ```

The backend API will be available at `http://localhost:8000/api/v1`.  
*(Optional: Run `npm run db:studio` to inspect database tables visually via Drizzle Studio).*

---

### 2. Frontend Setup

1. Open a separate terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```text
   http://localhost:5173
   ```

---

### 3. Docker Setup (Unified Backend + Frontend)

1. Install Docker Compose v2 & Buildx (Ubuntu/Debian):
   ```bash
   sudo apt update && sudo apt install -y docker-compose-v2 docker-buildx
   ```

2. Build and start (or push an update):
   ```bash
   sudo docker compose --env-file backend/.env up -d --build
   ```

3. Check container logs for errors:
   ```bash
   sudo docker logs ias-app --tail 50
   ```

4. Test the health endpoint:
   ```bash
   curl -i http://127.0.0.1:8000/api/v1/health
   ```

5. Delete all data (stop containers and wipe database volumes):
   ```bash
   sudo docker compose --env-file backend/.env down -v
   ```

---

## 🛠️ Available Scripts Reference

### Backend (`/backend`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Hono development server with hot-reload (`tsx watch`) |
| `npm run build` | Compiles TypeScript code to `dist/` |
| `npm run start` | Runs compiled production server from `dist/index.js` |
| `npm run db:generate` | Generates SQL migrations from schema |
| `npm run db:push` | Pushes Drizzle schema directly to database |
| `npm run db:migrate` | Executes pending migrations |
| `npm run db:studio` | Launches visual Drizzle Studio database manager |

### Frontend (`/frontend`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server with Fast Refresh |
| `npm run build` | Runs TypeScript type-check and builds optimized production bundle |
| `npm run preview` | Locally previews production build |

---

## 🔒 Security & Privacy Compliance

- **FERPA Compliance**: Suppression flags on student directory listings, authorization auditing, and certified credential watermarks.
- **Sequential UUIDv7 Keys**: Primary keys avoid table fragmentation while remaining unguessable and cryptographically secure.
- **Dual-Token Authentication**: Short-lived Access Tokens paired with revocable Refresh Tokens hashed in the database.
- **Strong Password Hashing**: Hashed with `bcryptjs` using 10 salt rounds.
- **Strict Input Validation**: All route inputs are validated by Zod schemas before hitting business logic.

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
