# Intelligent Academic System - Backend (Node.js & Hono)

Welcome to the backend service for the **Intelligent Academic System**, an academic management platform designed for universities and educational institutions.

The backend is built with **Node.js**, **Hono**, **Drizzle ORM**, **Zod**, **dotenv**, and **uuidv7**, delivering high throughput, type-safe database queries, and structured schema validations.

---

## 🚀 Tech Stack

* **Runtime**: [Node.js](https://nodejs.org/) (v22+ / v24+)
* **Framework**: [Hono](https://hono.dev/) with `@hono/node-server`
* **Validation**: [Zod](https://zod.dev/) & `@hono/zod-validator`
* **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
* **Database Driver**: [Postgres.js](https://github.com/porsager/postgres)
* **Migrations & Studio**: [Drizzle Kit](https://orm.drizzle.team/kit-docs/overview)
* **Identifier Generation**: [uuidv7](https://github.com/kripod/uuidv7) (time-ordered sequential UUIDs)
* **Authentication**: [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) & [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
* **Environment**: [dotenv](https://github.com/motdotla/dotenv)

---

## 📁 Directory Structure

```text
backend/
├── drizzle/                    # Generated SQL migration files (Drizzle Kit)
├── src/
│   ├── config/
│   │   └── env.ts              # Zod-validated environment configuration
│   ├── db/
│   │   ├── index.ts            # Drizzle database client & connection pool
│   │   └── schema/             # Drizzle ORM tables, enums, & relations
│   │       ├── common.ts       # UUIDv7 primary key helper & timestamp mixins
│   │       ├── enums.ts        # PostgreSQL enums
│   │       ├── tables.ts       # All 26 schema table definitions
│   │       ├── relations.ts    # Drizzle relational mappings
│   │       └── index.ts        # Schema barrel export
│   ├── middleware/
│   │   ├── auth.middleware.ts     # JWT bearer token verification
│   │   ├── admin.middleware.ts    # Dedicated administrator guard
│   │   ├── employee.middleware.ts # Dedicated staff & specialization guards
│   │   ├── student.middleware.ts  # Dedicated student guard
│   │   ├── error.middleware.ts    # Global error handling & constraint formatting
│   │   └── index.ts               # Middleware barrel export
│   ├── routes/
│   │   ├── admin/              # Institutional governance & administration (/api/v1/admin)
│   │   ├── employee/           # Staff capabilities (teacher, IT, accounts) (/api/v1/employee)
│   │   ├── student/            # Student portal & self-service (/api/v1/student)
│   │   ├── auth.routes.ts      # Authentication gateway (/api/v1/auth)
│   │   └── index.ts            # Main API v1 router mounting all sub-routes
│   ├── services/
│   │   ├── auth.service.ts     # Password hashing, JWT token generation & revocation
│   │   ├── student.service.ts  # Student query & business logic
│   │   ├── faculty.service.ts  # Faculty query & business logic
│   │   └── academic.service.ts # Academic domain queries
│   ├── validators/             # Zod input schemas for requests
│   │   ├── auth.validator.ts
│   │   ├── student.validator.ts
│   │   ├── faculty.validator.ts
│   │   ├── academic.validator.ts
│   │   └── attendance.validator.ts
│   └── index.ts                # Application entry point & Hono server bootstrap
├── drizzle.config.ts           # Drizzle Kit configuration
├── API.md                      # Complete API specification with JSON request/response examples
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript compiler configuration
├── .env                        # Local environment variables
└── example.env                 # Example environment template
```

---

## 🗄️ Database Architecture

The system models academic workflows across six domains:
1. **Academic**: Departments, Programs, Academic Years, Semesters, Batches, Sections, Classes, Courses, Subjects, Subject Prerequisites, Curriculums, Curriculum Subjects, Timetables.
2. **Employee & Faculty**: Employees (staff/professors), Refresh Tokens, Faculty Assignments.
3. **Student**: Students, Refresh Tokens, Enrollments, Guardians, Uploaded Documents, Attendance.
4. **Examination**: Exams, Exam Results.
5. **Finance**: Fee Payments.
6. **Notifications**: System, Academic, and Fee Alerts.

Every entity uses time-ordered **UUIDv7** (`uuidv7`) for primary keys and indexed foreign keys.

---

## 🛠️ Getting Started

### Prerequisites
- Node.js 22+ or 24+
- PostgreSQL database

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `example.env` to `.env` and fill in your connection details:
```bash
cp example.env .env
```

Ensure `DATABASE_URL` is set:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/academic_system
PORT=8000
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_here
```

### 3. Generate & Apply Migrations
```bash
# Generate SQL migrations
npm run db:generate

# Push schema directly to database
npm run db:push

# Or run migrations
npm run db:migrate
```

### 4. Drizzle Studio (Visual DB Browser)
```bash
npm run db:studio
```

### 5. Start Development Server
```bash
npm run dev
```

The server starts on `http://localhost:8000`:
- **API Base**: `http://localhost:8000/api/v1`
- **Health Check**: `http://localhost:8000/api/v1/health`
- **Auth**: `http://localhost:8000/api/v1/auth/login`
- **Admin**: `http://localhost:8000/api/v1/admin/dashboard/stats`
- **Employee**: `http://localhost:8000/api/v1/employee/dashboard`
- **Teacher**: `http://localhost:8000/api/v1/employee/teacher/sections`
- **Student**: `http://localhost:8000/api/v1/student/portal`

---

## 📖 Complete API Documentation

For the full list of all available endpoints, query parameters, headers, and comprehensive JSON request & response examples, refer to:
👉 **[API.md](API.md)**

