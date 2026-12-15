# Intelligent Academic System - API Specification & Documentation

The **Intelligent Academic System Backend** is built with **Node.js**, **Hono**, **Drizzle ORM**, **PostgreSQL**, **Zod**, **uuidv7**, and tested with **Vitest + Supertest**.

---

## 🏗️ Architectural Doctrine: Unified Identity & Feature-Focused Access Control

### 1. Unified User Identity Architecture
The system decouples core identity and authentication from role-specific institutional records:
- **`users` (`users`)**: Single source of truth for authentication credentials and profile identity (`id`, `user_name`, `email`, `password_hash`, `role`, `role_type`, `first_name`, `last_name`, `phone_number`, `is_active`, `is_verified`).
- **`users_refresh_tokens` (`users_refresh_tokens`)**: Unified JWT session vault mapped to `users.id` storing both `refresh_token` (`expires_at`) and `access_token` (`access_expires_at`) with expiration tracking and instant cryptographic revocation.
- **`employees` (`employees`)**: Extension profile containing employment-specific data (`employee_code`, `department_id`, `designation`, `joining_date`, `employment_type`, `is_faculty`) linked 1-to-1 to `users.id` via `user_id` with `ON DELETE CASCADE`.
- **`students` (`students`)**: Extension profile containing student-specific academic data (`student_code`, `roll_number`, `date_of_birth`, `gender`, `blood_group`, `guardian_name`, `guardian_phone`, `address`) linked 1-to-1 to `users.id` via `user_id` with `ON DELETE CASCADE`.

### 2. Database Enums for Role Classification
- **`role_enum`**: `"ADMIN"`, `"EMPLOYEE"`, `"STUDENT"` (NOT NULL)
- **`role_type_enum`**: `"TEACHER"`, `"IT"`, `"ACCOUNTS"`, `"STAFF"` (NULLABLE - specified for employees)

### 3. Modular Feature-Based Organization (`src/features/`)
Mirroring the frontend feature architecture (`frontend/src/features/`), backend routes, controllers, services, and validators are co-located inside feature domains under `src/features/`:

```
src/
├── app.ts                   # Exports Hono application (testable without binding TCP port)
├── index.ts                 # HTTP Server entry point
├── config/                  # Typed environment schema (env.ts)
├── db/
│   ├── schema/              # 26 discrete Drizzle ORM tables, enums, & relations
│   ├── seed.ts              # Idempotent database seeder
│   └── index.ts             # PostgreSQL connection pool & Drizzle ORM client
├── models/                  # Drizzle ORM model classes per database table
├── middleware/              # Decoupled authentication, role guards & AppError handler
│   ├── auth.middleware.ts     # Bearer JWT verification & context user hydration
│   ├── admin.middleware.ts    # Enforces role === 'admin'
│   ├── employee.middleware.ts # Enforces role === 'employee' || 'admin' & employeeType checks
│   ├── student.middleware.ts  # Enforces role === 'student' || 'admin'
│   └── error.middleware.ts    # Standardized ZodError, Postgres constraint & AppError JSON formatting
└── features/
    ├── index.ts             # Mounts /health and feature routers (/auth, /admin, /employee, /student)
    ├── auth/                # Auth gateway (routes, controller, service, validator)
    ├── admin/               # Institutional administration feature
    │   ├── dashboard/       # KPIs & metrics
    │   ├── users/           # User directory, Faculty/Student CRUD, & Scoped RBAC roles
    │   ├── departments/     # Schools, Departments, Programs, Courses, Years, & Rooms CRUD
    │   └── system/          # Backups, Accreditation & System Settings
    ├── employee/            # Staff operational domains
    │   ├── dashboard/       # Employee dashboard & announcements
    │   ├── teacher/         # Sections, Attendance, Gradebook, & Question Paper authoring
    │   ├── it/              # Live DB telemetry, Security sessions, & IT Support Tickets
    │   ├── accounts/        # Tuition receipts, Fee Invoices, Payroll, & General Ledgers
    │   ├── registrar/       # Rooms, Enrollments, & Course Registration confirmation
    │   ├── coe/             # Exams, Exam Schedules, Moderation Committee, Paper Approval, Admit Cards
    │   ├── dean/            # School-scoped oversight & curriculum standards
    │   ├── hod/             # Faculty assignments & Class Routine approval/rejection
    │   ├── coordinator/     # Class Routine drafting & Course Advising approvals
    │   ├── moderation/      # Question Paper peer/external moderation workflow
    │   └── library/         # Catalog, Borrowings, Returns, & Library Clearance
    └── student/             # Student self-service domains
        ├── portal/          # CGPA, last semester SGPA, credits, upcoming fee, & approved weekly calendar
        ├── attendance/      # Semester attendance totals (upcoming blank) & subject breakdowns
        ├── schedule/        # Approved weekly class timetable
        ├── tuition/         # Program fees, upcoming installments, 50/day fines, & payment history
        ├── registrations/   # Course registration requests & status
        ├── exams/           # Published exam schedules, admit cards, & published results
        ├── library/         # Borrowed books & library clearance status
        └── documents/       # Academic documents vault (GET, POST, DELETE)
```

### 4. Router-Level Role Guards
Access control is enforced at the router level through dedicated middleware:
- **`requireAuth`** (`src/middleware/auth.middleware.ts`): Validates Bearer JWT access token (returning `"access_token expired"` or `"refresh_token expired"` on expiration), checks that both `access_token` and paired `refresh_token` exist unrevoked in `users_refresh_tokens`, validates decoded/request payloads against DB records, and attaches `AuthUserPayload` to context.
- **`requireRefreshAuth`** (`src/middleware/auth.middleware.ts`): Applied to `/auth/refresh` and `/auth/logout` to validate refresh token expiration (`"refresh_token expired"`), DB persistence, optional access token match, and payload consistency.
- **`requireAdmin`** (`src/middleware/admin.middleware.ts`): Dedicated admin guard enforcing administrator privileges (`user.role === 'admin'`).
- **`requireEmployee`** (`src/middleware/employee.middleware.ts`): Dedicated employee guard enforcing staff access (`user.role === 'employee' || user.role === 'admin'`).
- **`requireRole(allowedRoles, { scope?, resolveScope? })`** (`src/middleware/rbac.middleware.ts`): Scoped RBAC guard enforcing `global`, `faculty`, `department`, or `program` scope against `role_assignments` (`SUPER_ADMIN`, `REGISTRAR`, `EXAM_CONTROLLER`, `ACCOUNTS` are global; `DEAN` is faculty-scoped; `HOD`/`COORDINATOR`/`FACULTY` are department/program-scoped; `STUDENT` is program-scoped).
- **`requireEmployeeType(...allowedTypes)`** (`src/middleware/employee.middleware.ts`): Restricts sub-features to specific operational specializations (`vc`, `pro_vc`, `registrar`, `coe`, `dean`, `hod`, `program_coordinator`, `teacher`, `ta_lab_instructor`, `external_examiner`, `accounts`, `it`, `librarian`, `staff`).
- **`requirePermission(...permissionCodes)`** (`src/middleware/employee.middleware.ts`): Enforces fine-grained RBAC permissions loaded from `user_roles` + `role_permissions` (`ADMIN`, `VC`, and `PRO_VC` bypass granular checks).
- **`requireStudent`** (`src/middleware/student.middleware.ts`): Dedicated student guard enforcing student privileges (`user.role === 'student' || user.role === 'admin'`).

---

## Table of Contents

- [1. Overview & General Standards](#1-overview--general-standards)
- [2. System & Health Endpoints](#2-system--health-endpoints)
- [3. Authentication Gateway (`/api/v1/auth`)](#3-authentication-gateway-apiv1auth)
- [4. Admin Domain (`/api/v1/admin`)](#4-admin-domain-apiv1admin)
  - [Dashboard & Institutional Metrics](#admin-dashboard--institutional-metrics)
  - [User Directory Administration](#admin-user-directory-administration)
  - [Academic Governance (Departments & Degrees)](#admin-academic-governance)
  - [System Infrastructure & Compliance](#admin-system-infrastructure--compliance)
- [5. Employee Domain (`/api/v1/employee`)](#5-employee-domain-apiv1employee)
  - [Employee Dashboard Overview](#employee-dashboard-overview)
  - [Teacher / Faculty Features](#teacher--faculty-features)
  - [IT Infrastructure & Security Features](#it-infrastructure--security-features)
  - [Accounts & Financial Ledger Features](#accounts--financial-ledger-features)
- [6. Student Domain (`/api/v1/student`)](#6-student-domain-apiv1student)
  - [Student Portal Overview](#student-portal-overview)
  - [Attendance History & Semester Breakdowns](#student-attendance-history--semester-breakdowns)
  - [Weekly Class Schedule](#student-weekly-class-schedule)
  - [Tuition, Fines & Payment History](#student-tuition-fines--payment-history)
  - [Document Repository](#student-document-repository)
- [7. Error Handling & HTTP Status Codes](#7-error-handling--http-status-codes)
- [8. Database Architecture & Seeding Guide](#8-database-architecture--seeding-guide)
- [9. Automated API Testing (Vitest + Supertest)](#9-automated-api-testing-vitest--supertest)

---

## 1. Overview & General Standards

### Base URL & Versioning
- **Local Development**: `http://localhost:8000`
- **API Version 1 Base**: `http://localhost:8000/api/v1`

### Authentication Header
Protected endpoints require an HTTP `Authorization` header containing a valid Bearer JWT:
```http
Authorization: Bearer <access_token>
```
Access tokens expire in **15 minutes**. Use `POST /api/v1/auth/refresh` with your **Refresh Token** (valid for 7 days) to obtain a new access token.

### Standard Response Formats

#### Successful Response (`200 OK` / `201 Created`)
```json
{
  "success": true,
  "data": { ... },
  "pagination": { ... } // (Optional: present on paginated arrays)
}
```

#### Validation Error (`400 Bad Request`)
```json
{
  "success": false,
  "error": "Validation failed",
  "issues": [
    {
      "path": "email",
      "message": "Invalid email address"
    }
  ]
}
```

#### Unauthorized Request (`401 Unauthorized`)
```json
{
  "success": false,
  "error": "Authentication token required"
}
```

#### Forbidden Access (`403 Forbidden`)
```json
{
  "success": false,
  "error": "Forbidden: Employee privileges required. Current role: 'student'"
}
```

---

## 2. System & Health Endpoints

### `GET /`
Root welcome payload and API documentation pointer.

#### Response (`200 OK`)
```json
{
  "message": "Welcome to Intelligent Academic System API",
  "docs": "/api/v1/health"
}
```

### `GET /api/v1/health`
Health check reporting uptime, system timestamp, and API version.

#### Request
- **Method**: `GET`
- **URL**: `http://localhost:8000/api/v1/health`

#### Response (`200 OK`)
```json
{
  "status": "ok",
  "timestamp": "2026-11-06T14:00:00.000Z",
  "service": "Intelligent Academic System Backend (Hono + Drizzle)",
  "version": "2.0.0"
}
```

---

## 3. Authentication Gateway (`/api/v1/auth`)

### `POST /api/v1/auth/login`
Authenticates an institutional member against the unified `users` table (with preset fallbacks for rapid testing). Verifies password hash, verifies active status, issues JWT access and refresh tokens, and persists the refresh token in `users_refresh_tokens`.

#### Request
- **Method**: `POST`
- **URL**: `http://localhost:8000/api/v1/auth/login`
- **Headers**: `Content-Type: application/json`

##### Body (Administrator Example):
```json
{
  "email": "admin@academia.edu",
  "password": "Admin@123456",
  "role": "admin"
}
```

##### Body (Faculty/Employee Example):
```json
{
  "email": "teacher@academia.edu",
  "password": "SecurePassword123!",
  "role": "employee",
  "employeeType": "teacher"
}
```

##### Body (Student Example):
```json
{
  "email": "student@academia.edu",
  "password": "SecurePassword123!",
  "role": "student"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "0192e2fb-0000-7000-a000-teach0000001",
      "name": "Dr. Sarah Chen",
      "email": "teacher@academia.edu",
      "userName": "sarah_chen",
      "role": "employee",
      "employeeType": "teacher",
      "isFaculty": true,
      "departmentId": "0192e2fb-721a-7db0-880d-13c588e1bb34"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

---

### `POST /api/v1/auth/refresh`
Rotates access tokens. Verifies the token against `users_refresh_tokens`, confirms the associated user is active and unrevoked, and issues a fresh 15-minute Bearer JWT.

#### Request
- **Method**: `POST`
- **URL**: `http://localhost:8000/api/v1/auth/refresh`
- **Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### `POST /api/v1/auth/logout`
Revokes an active refresh token by timestamping `revoked_at` in `users_refresh_tokens`.

#### Request
- **Method**: `POST`
- **URL**: `http://localhost:8000/api/v1/auth/logout`
- **Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### `GET /api/v1/auth/me`
Retrieves currently authenticated session data hydrated by `requireAuth`.

#### Request
- **Method**: `GET`
- **URL**: `http://localhost:8000/api/v1/auth/me`
- **Headers**: `Authorization: Bearer <access_token>`

#### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "id": "0192e2fb-0000-7000-a000-admin0000001",
    "name": "Dr. Arthur Pendelton",
    "email": "admin@academia.edu",
    "userName": "admin_dean",
    "role": "admin"
  }
}
```

---

## 4. Admin Domain (`/api/v1/admin`)
> **Authorization**: Requires `Authorization: Bearer <token>` with `role: "admin"`. Enforced via `requireAuth` + `requireAdmin`.

### Admin Dashboard & Institutional Metrics

#### `GET /api/v1/admin/dashboard/stats`
Returns university-wide KPIs and operational statistics.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "totalStudents": 2840,
    "totalFaculty": 142,
    "totalCourses": 186,
    "totalDepartments": 12,
    "dailyAttendanceRate": "96.8%",
    "systemHealth": "Operational (100% SLA)",
    "activeTerm": "Fall 2026 Academic Term"
  }
}
```

#### `GET /api/v1/admin/dashboard/metrics`
Institutional academic performance metrics.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "retentionRate": "94.2%",
    "graduationRate4Yr": "88.6%",
    "studentFacultyRatio": "18:1",
    "campusCapacity": "82.4%",
    "researchFundingYTD": "$14.2M"
  }
}
```

---

### Admin User Directory Administration

#### `GET /api/v1/admin/users`
Lists institutional members with filtering by role (`admin`, `employee`, `student`) and keyword search.

##### Query Parameters:
- `role` (optional): `admin` | `employee` | `student`
- `q` (optional): Search across names, email, employee code, or roll number
- `page` (number, default: 1)
- `limit` (number, default: 20)

##### Response (`200 OK` - Employee Query)
```json
{
  "success": true,
  "data": [
    {
      "id": "0192e2fb-834c-70d1-a4b5-65d3ec62491a",
      "userId": "0192e2fb-834c-70d1-a4b5-65d3ec62491a",
      "userName": "sarah_chen",
      "email": "teacher@academia.edu",
      "firstName": "Sarah",
      "lastName": "Chen",
      "name": "Sarah Chen",
      "role": "employee",
      "roleType": "TEACHER",
      "subRole": "teacher",
      "department": "Computer Science & Engineering",
      "employeeCode": "FAC-2022-014",
      "designation": "Associate Professor of Computer Science",
      "isActive": true,
      "isVerified": true,
      "createdAt": "2026-08-01T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 142,
    "totalPages": 8
  }
}
```

---

#### `POST /api/v1/admin/users/employee`
Creates a new faculty or administrative employee atomically inside a database transaction.
- **Workflow**:
  1. Hashes provided password (default: `Faculty@123`).
  2. Inserts core user entity into `users` (`role: "EMPLOYEE"`, `roleType` defaulting to `"TEACHER"`, `isActive: true`, `isVerified: true`).
  3. Inserts linked profile into `employees` with `userId = user.id`.

##### Body:
```json
{
  "userName": "elena_rostova",
  "email": "elena.rostova@university.edu",
  "password": "FacultyPassword2026!",
  "firstName": "Elena",
  "lastName": "Rostova",
  "phoneNumber": "+1-555-013-8871",
  "employeeCode": "FAC-2026-102",
  "departmentId": "0192e2fb-721a-7db0-880d-13c588e1bb34",
  "designation": "Assistant Professor of Robotics",
  "joiningDate": "2026-09-01",
  "employmentType": "FULL_TIME",
  "roleType": "TEACHER",
  "isFaculty": true
}
```

##### Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "id": "0192e340-9921-7fa1-a189-9821cb902143",
    "userId": "0192e340-9921-7fa1-a189-usr1cb902143",
    "employeeCode": "FAC-2026-102",
    "departmentId": "0192e2fb-721a-7db0-880d-13c588e1bb34",
    "designation": "Assistant Professor of Robotics",
    "joiningDate": "2026-09-01",
    "employmentType": "FULL_TIME",
    "isFaculty": true,
    "user": {
      "id": "0192e340-9921-7fa1-a189-usr1cb902143",
      "userName": "elena_rostova",
      "email": "elena.rostova@university.edu",
      "role": "EMPLOYEE",
      "roleType": "TEACHER",
      "firstName": "Elena",
      "lastName": "Rostova",
      "phoneNumber": "+1-555-013-8871",
      "isActive": true,
      "isVerified": true
    }
  }
}
```

---

#### `GET /api/v1/admin/users/employee/:id`
Retrieves single employee profile with linked user identity, department details, and assigned course sections. Accepts either `employees.id` or `users.id` (`userId`); returns `404` if not found.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "id": "0192e340-9921-7fa1-a189-9821cb902143",
    "userId": "0192e340-9921-7fa1-a189-usr1cb902143",
    "userName": "elena_rostova",
    "firstName": "Elena",
    "lastName": "Rostova",
    "email": "elena.rostova@university.edu",
    "phoneNumber": "+1-555-013-8871",
    "employeeCode": "FAC-2026-102",
    "designation": "Assistant Professor of Robotics",
    "department": {
      "id": "0192e2fb-721a-7db0-880d-13c588e1bb34",
      "name": "Computer Science & Engineering",
      "code": "CSE"
    },
    "facultyAssignments": []
  }
}
```

---

#### `PATCH /api/v1/admin/users/employee/:id`
Updates employee record. Automatically synchronizes identity updates (`firstName`, `lastName`, `email`, `phoneNumber`) to `users` and operational metadata (`designation`, `departmentId`, `employmentType`) to `employees`.

##### Body:
```json
{
  "designation": "Associate Professor of Robotics",
  "phoneNumber": "+1-555-013-9999"
}
```

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "id": "0192e340-9921-7fa1-a189-9821cb902143",
    "designation": "Associate Professor of Robotics",
    "updatedAt": "2026-11-06T15:30:00.000Z"
  }
}
```

---

#### `DELETE /api/v1/admin/users/employee/:id`
Deletes the employee record and cascades removal of associated `users` entity and `users_refresh_tokens`.

##### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Employee user deleted successfully"
}
```

---

#### `POST /api/v1/admin/users/student`
Registers a new student.
- **Workflow**:
  1. Hashes provided password (default: `Student@123`).
  2. Inserts core identity into `users` (`role: "STUDENT"`, `isActive: true`, `isVerified: true`).
  3. Inserts linked academic record into `students` with `userId = user.id`.
  4. Optionally creates emergency record in `student_guardians`.

##### Body:
```json
{
  "userName": "david_kim",
  "email": "david.kim@university.edu",
  "password": "StudentPassword789!",
  "firstName": "David",
  "lastName": "Kim",
  "phoneNumber": "+1-555-017-3829",
  "studentCode": "CS-042",
  "rollNumber": "STU-2026-042",
  "dateOfBirth": "2006-09-22",
  "gender": "MALE",
  "bloodGroup": "O+",
  "guardianName": "Joon-ho Kim",
  "guardianPhone": "+1-555-017-3800",
  "address": "402 Campus View Drive, Apt 3B"
}
```

##### Response (`201 Created`)
```json
{
  "success": true,
  "data": {
    "id": "0192e325-1018-7b9c-8512-ab789123c456",
    "userId": "0192e325-1018-7b9c-8512-usr89123c456",
    "studentCode": "CS-042",
    "rollNumber": "STU-2026-042",
    "gender": "MALE",
    "user": {
      "id": "0192e325-1018-7b9c-8512-usr89123c456",
      "userName": "david_kim",
      "email": "david.kim@university.edu",
      "role": "STUDENT",
      "firstName": "David",
      "lastName": "Kim",
      "isActive": true
    }
  }
}
```

---

#### `GET /api/v1/admin/users/student/:id`
Retrieves student profile with linked user identity, program enrollments, guardian contacts, and verified documents. Accepts either `students.id` or `users.id` (`userId`); returns `404` if not found.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "id": "0192e325-1018-7b9c-8512-ab789123c456",
    "userId": "0192e325-1018-7b9c-8512-usr89123c456",
    "userName": "david_kim",
    "firstName": "David",
    "lastName": "Kim",
    "email": "david.kim@university.edu",
    "studentCode": "CS-042",
    "rollNumber": "STU-2026-042",
    "gender": "MALE",
    "bloodGroup": "O+",
    "enrollments": [],
    "guardians": [
      {
        "fatherName": "Joon-ho Kim",
        "fatherPhone": "+1-555-017-3800"
      }
    ]
  }
}
```

---

#### `PATCH /api/v1/admin/users/student/:id`
Updates student academic profile and synchronizes identity updates to `users`.

##### Body:
```json
{
  "address": "900 West Boulevard, Suite 12",
  "guardianPhone": "+1-555-017-3999"
}
```

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "id": "0192e325-1018-7b9c-8512-ab789123c456",
    "address": "900 West Boulevard, Suite 12",
    "updatedAt": "2026-11-06T15:35:00.000Z"
  }
}
```

---

#### `DELETE /api/v1/admin/users/student/:id`
Soft-deletes the student record and associated `users` identity (`deletedAt` timestamp + `isActive: false`) while revoking active `users_refresh_tokens` sessions and preserving historical academic/financial records (`ON DELETE RESTRICT`).

##### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Student user deleted successfully"
}
```

---

### Admin Academic Governance

#### `GET /api/v1/admin/departments`, `POST /api/v1/admin/departments`, `GET/PATCH/DELETE /api/v1/admin/departments/:id`
Full CRUD lifecycle for university departments.

##### POST Body:
```json
{
  "name": "Mechanical & Aerospace Engineering",
  "code": "MAE",
  "description": "Department of Aerodynamics, Thermal Systems, and Mechatronics"
}
```

#### `GET /api/v1/admin/departments/programs`, `POST /api/v1/admin/departments/programs`, `GET/PATCH/DELETE /api/v1/admin/departments/programs/:id`
Full CRUD degree program management (B.Tech, M.S., Ph.D.).

##### POST Body:
```json
{
  "departmentId": "0192e2fb-721a-7db0-880d-13c588e1bb34",
  "name": "B.Tech in Computer Science",
  "code": "BTCSE",
  "durationYears": 4,
  "description": "4-year undergraduate engineering degree"
}
```

#### `GET /api/v1/admin/departments/courses`, `POST /api/v1/admin/departments/courses`, `GET/PATCH/DELETE /api/v1/admin/departments/courses/:id`
Full CRUD curricular course catalog and credit management.

##### POST Body:
```json
{
  "departmentId": "0192e2fb-721a-7db0-880d-13c588e1bb34",
  "programId": "0192e2fb-721a-7db0-880d-prog00000001",
  "name": "Distributed Systems",
  "code": "CS410",
  "credits": 4
}
```

#### `GET /api/v1/admin/departments/years`, `POST /api/v1/admin/departments/years`, `GET/PATCH/DELETE /api/v1/admin/departments/years/:id`
Full CRUD academic year calendar and term configuration.

##### POST Body:
```json
{
  "name": "AY 2026-2027",
  "startDate": "2026-08-15",
  "endDate": "2027-05-30",
  "isCurrent": true
}
```

---

### Admin System Infrastructure & Compliance

#### `GET /api/v1/admin/system/backups` & `POST /api/v1/admin/system/backups`
Lists database backup history and initiates manual on-demand snapshots.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": [
    {
      "id": "bk-2026-11-06-01",
      "timestamp": "2026-11-06T04:00:00.000Z",
      "type": "AUTOMATED_DAILY",
      "sizeMb": 142.8,
      "status": "VERIFIED",
      "location": "s3://academia-db-snapshots/daily/snap-20261106.tar.gz"
    }
  ]
}
```

#### `GET /api/v1/admin/system/accreditation`
ABET & regional accreditation standards compliance status.

#### `GET /api/v1/admin/system/settings` & `PATCH /api/v1/admin/system/settings`
Institutional policies, grading thresholds, and FERPA enforcement rules.

---

## 5. Employee Domain (`/api/v1/employee`)
> **Authorization**: Requires `Authorization: Bearer <token>` with `role: "employee"` or `"admin"`. Enforced via `requireAuth` + `requireEmployee`.

### Employee Dashboard Overview

#### `GET /api/v1/employee/dashboard`
Personalized staff dashboard with upcoming tasks, scheduled classes, and announcements.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "profile": {
      "userName": "sarah_chen",
      "role": "employee",
      "employeeType": "teacher"
    },
    "announcements": [
      {
        "id": "notif-01",
        "title": "Mid-Term Grade Submission Window Open",
        "message": "Please ensure all section grades are posted by Nov 15th, 2026."
      }
    ]
  }
}
```

---

### Teacher / Faculty Features
> Sub-restricted to `employeeType: "teacher"` (or admin) via `requireEmployeeType("teacher")`.

#### `GET /api/v1/employee/teacher/sections`
Lists classes and subjects assigned to this professor.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": [
    {
      "id": "fa-demo-01",
      "subject": { "name": "Artificial Intelligence & Neural Nets", "code": "CS405", "credits": 4 },
      "class": { "name": "CSE Section A - Year 4", "semester": 7, "section": "A" },
      "isPrimary": true
    }
  ]
}
```

#### `GET /api/v1/employee/teacher/attendance` & `POST /api/v1/employee/teacher/attendance`
Retrieves class attendance roster and records session roll calls.

##### POST Body:
```json
{
  "studentId": "0192e310-82a1-7c90-95ec-31a8bc76d412",
  "classId": "0192e2fb-721a-7db0-880d-13c588e1dd02",
  "subjectId": "0192e2fb-721a-7db0-880d-13c588e1cc01",
  "date": "2026-11-06",
  "status": "PRESENT",
  "remarks": "On time"
}
```

#### `GET /api/v1/employee/teacher/gradebook` & `POST /api/v1/employee/teacher/gradebook`
Teacher examination gradebook and student grade submissions.

##### POST Body:
```json
{
  "examId": "0192e2fb-721a-7db0-880d-13c588e1ee01",
  "studentId": "0192e310-82a1-7c90-95ec-31a8bc76d412",
  "marksObtained": 94.5,
  "grade": "A",
  "remarks": "Excellent project submission"
}
```

---

### IT Infrastructure & Security Features
> Sub-restricted to `employeeType: "it"` (or admin) via `requireEmployeeType("it")`.

#### `GET /api/v1/employee/it/infrastructure`
Live telemetry: memory footprint, process uptime, DB pool utilization, query latency.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "uptimeSeconds": 18420,
    "memory": { "heapUsedMb": "84.20", "rssMb": "142.50" },
    "database": {
      "status": "CONNECTED",
      "poolActive": 4,
      "poolIdle": 6,
      "averageQueryLatencyMs": 1.2
    }
  }
}
```

#### `GET /api/v1/employee/it/security`
Firewall audit logs (including persisted `ip` and `userAgent` metadata from `users_refresh_tokens`), active sessions count, and revoked authentication events.

#### `GET /api/v1/employee/it/tickets`, `POST /api/v1/employee/it/tickets`, `PATCH /api/v1/employee/it/tickets/:id`
IT maintenance and technical support ticket ledger (list, create, update status/priority).

##### POST Body:
```json
{
  "title": "Lab Switch Firmware Upgrade",
  "priority": "HIGH",
  "category": "NETWORK"
}
```

##### PATCH Body:
```json
{
  "status": "RESOLVED",
  "priority": "MEDIUM"
}
```

---

### Accounts & Financial Ledger Features
> Sub-restricted to `employeeType: "accounts"` (or admin) via `requireEmployeeType("accounts")`.

#### `GET /api/v1/employee/accounts/fees`
Tuition payment collection transactions and student receivables.

#### `POST /api/v1/employee/accounts/fees`
Records receipt of a student tuition payment.

##### POST Body:
```json
{
  "studentId": "0192e310-82a1-7c90-95ec-31a8bc76d412",
  "transactionId": "TXN-2026-BURS-9912",
  "amount": 4850.00,
  "paymentMethod": "ONLINE",
  "remarks": "Fall 2026 Tuition Installment"
}
```

#### `GET /api/v1/employee/accounts/payroll`
Faculty and staff salary disbursement ledgers.

#### `GET /api/v1/employee/accounts/ledgers`
Institutional general ledger accounts (YTD tuition revenues aggregated from completed `fee_payments`, accounts receivable, payroll expense, and operating surplus).

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": [
    {
      "code": "GL-4001",
      "name": "Tuition & Academic Fee Revenue YTD",
      "balance": "$12,450,200.00",
      "category": "REVENUE"
    }
  ]
}
```

#### `GET /api/v1/employee/accounts/invoices`, `POST /api/v1/employee/accounts/invoices`, `PATCH /api/v1/employee/accounts/invoices/:id`
Creates and updates `fee_invoices` (`grossAmount`, `scholarshipWaiver`, `netAmount`, `dueDate`, `status`: `UNPAID`, `PARTIALLY_PAID`, `PAID`, `WAIVED`, `CANCELLED`). Unpaid invoices gate CoE exam admit card issuance.

---

### University Governance & Specialized Role Sub-Routers (`/api/v1/employee/*`)

#### Teacher Question Paper Authoring (`/api/v1/employee/teacher/question-papers`)
> **Guard**: `teacher` or `hod` (blocked `403` for `ta_lab_instructor`; TAs/Lab Instructors are also blocked from `FINAL`/`MIDTERM` gradebook submission).
- `GET /api/v1/employee/teacher/question-papers`: List authored question papers.
- `POST /api/v1/employee/teacher/question-papers`: Draft a new question paper (`DRAFT`).
- `PATCH /api/v1/employee/teacher/question-papers/:id`: Edit paper while `DRAFT` or `REVISION_REQUESTED`.
- `POST /api/v1/employee/teacher/question-papers/:id/submit`: Transition to `SUBMITTED_FOR_MODERATION`.

#### Registrar (`/api/v1/employee/registrar`)
> **Guard**: `registrar`, `vc`, `pro_vc` (or `admin`).
- `GET /rooms`, `POST /rooms`: Room inventory & availability.
- `GET /academic-years`: Institutional academic calendars.
- `GET /enrollments`, `POST /enrollments`: Student program/semester/class enrollments.
- `GET /registrations`, `POST /registrations/:id/confirm`: Confirm `ADVISOR_APPROVED` course registrations as `REGISTERED` or `CREDIT_TRANSFERRED`.

#### Controller of Examinations — CoE (`/api/v1/employee/coe`)
> **Guard**: `coe` (or `admin`).
- `GET /exams`, `POST /exams`, `POST /exams/:id/verify` (`MARKS_SUBMITTED` → `COE_VERIFIED`), `POST /exams/:id/publish` (`COE_VERIFIED` → `PUBLISHED`).
- `GET /schedules`, `POST /schedules` (clash-checked against room/date/time), `POST /schedules/:id/publish`.
- `GET /moderation-committee`, `POST /moderation-committee`: Assign internal moderators / external examiners.
- `GET /question-papers`, `POST /question-papers/:id/approve` (`MODERATED` → `COE_APPROVED`), `POST /question-papers/:id/publish` (`COE_APPROVED` → `PUBLISHED`).
- `GET /admit-cards`, `POST /admit-cards/issue`: Verifies zero unpaid `fee_invoices`, zero overdue `library_borrowings`, and `attendanceCleared` before issuing (`400` if blocked).

#### Dean (`/api/v1/employee/dean`)
> **Guard**: `dean`, `vc`, `pro_vc` (or `admin`).
- `GET /overview`: School-scoped departments, programs, and faculty count.
- `GET /curriculums`: Curriculum standards across programs.

#### Head of Department — HoD (`/api/v1/employee/hod`)
> **Guard**: `hod`, `dean`, `vc`, `pro_vc` (or `admin`).
- `GET /assignments`, `POST /assignments`: Assign courses to faculty/TAs (`assignmentRole`: `PRIMARY_FACULTY`, `CO_FACULTY`, `TA`, `LAB_INSTRUCTOR`).
- `GET /routines`, `POST /routines/:id/approve` (`PENDING_HOD_APPROVAL` → `APPROVED`), `POST /routines/:id/reject`.
- `GET /credit-transfers`: View credit-transferred registrations.

#### Program Coordinator (`/api/v1/employee/coordinator`)
> **Guard**: `program_coordinator`, `hod` (or `admin`).
- `GET /routines`, `POST /routines` (creates `DRAFT` class routine slot), `POST /routines/:id/submit` (`PENDING_HOD_APPROVAL`).
- `GET /registrations`, `POST /registrations/:id/approve` (`ADVISOR_PENDING` → `ADVISOR_APPROVED`), `POST /registrations/:id/drop`.

#### Question Paper Moderation (`/api/v1/employee/moderation`)
> **Guard**: `external_examiner`, `hod`, `teacher` (self-moderation blocked `403`; `teacher` requires `exam_moderation_committees` membership).
- `GET /question-papers`: List papers pending moderation.
- `POST /question-papers/:id/review`: Transition `SUBMITTED_FOR_MODERATION` → `MODERATED` or `REVISION_REQUESTED`.

#### Library (`/api/v1/employee/library`)
> **Guard**: `librarian` (or `admin`).
- `GET /books`, `POST /books`: Book catalog management.
- `GET /borrowings`, `POST /borrow`, `POST /return/:id`: Issue/return tracking & fine calculation.
- `GET /clearance/:userId`: Library clearance check (`cleared: boolean`).

---

## 6. Student Domain (`/api/v1/student`)
> **Authorization**: Requires `Authorization: Bearer <token>` with `role: "student"` (or `"admin"`). Enforced via `requireAuth` + `requireStudent`.

### Student Portal Overview

#### `GET /api/v1/student/portal`
Returns only academic performance metrics (`cumulativeGpa`, `lastSemesterSgpa`, `credit`), the next `upcomingSemesterPayment`, and a `weeklyCalendar` keyed by weekday with `{ subject, subjectCode, teacherName, time: { start, end } }` from `timetables`.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "cumulativeGpa": 3.79,
    "lastSemesterSgpa": 4.0,
    "credit": 7,
    "upcomingSemesterPayment": {
      "id": "b192e310-82a1-7c90-95ec-31a8bc76d401",
      "transactionId": "INV-SEM2-001",
      "semester": 2,
      "amount": 25000,
      "lastDate": "2026-12-10",
      "overdueDays": 3,
      "finePerDay": 50,
      "fine": 150,
      "totalPayable": 25150,
      "status": "PENDING",
      "remarks": "Semester 2 Tuition Invoice"
    },
    "weeklyCalendar": {
      "MONDAY": [
        {
          "subject": "Database Systems",
          "subjectCode": "CS201",
          "teacherName": "Dr. Sarah Chen",
          "time": { "start": "09:00:00", "end": "10:00:00" }
        }
      ],
      "TUESDAY": [],
      "WEDNESDAY": [],
      "THURSDAY": [],
      "FRIDAY": [],
      "SATURDAY": [],
      "SUNDAY": []
    }
  }
}
```

---

### Student Attendance History & Semester Breakdowns

#### `GET /api/v1/student/attendance`
Returns overall attendance and total attendance across all semesters of the student's program. Completed/current semesters contain numeric counts and percentages; upcoming semesters (`semester > currentSemester` with no recorded sessions) are returned with `isUpcoming: true` and `null` (blank) metrics.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "currentSemester": 2,
    "overall": {
      "totalClasses": 5,
      "attended": 4,
      "present": 3,
      "absent": 1,
      "late": 1,
      "excused": 0,
      "percentage": 80
    },
    "semesters": [
      {
        "semester": 1,
        "isUpcoming": false,
        "totalClasses": 3,
        "attended": 2,
        "present": 2,
        "absent": 1,
        "late": 0,
        "excused": 0,
        "percentage": 66.7
      },
      {
        "semester": 3,
        "isUpcoming": true,
        "totalClasses": null,
        "attended": null,
        "present": null,
        "absent": null,
        "late": null,
        "excused": null,
        "percentage": null
      }
    ]
  }
}
```

#### `GET /api/v1/student/attendance/semesters`
Returns per-semester attendance summaries along with per-subject breakdowns (`subjectId`, `subjectCode`, `subjectName`, `subjectType`, `credits`, `totalCount`, `attended`, `present`, `absent`, `late`, `excused`, `percentage`, `records`).

#### `GET /api/v1/student/attendance/semesters/:semester`
Returns detailed subject-wise attendance information for the specified semester number (`400` if invalid parameter, `404` if outside the student's program).

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "semester": 1,
    "isUpcoming": false,
    "totalClasses": 3,
    "attended": 2,
    "present": 2,
    "absent": 1,
    "late": 0,
    "excused": 0,
    "percentage": 66.7,
    "subjects": [
      {
        "subjectId": "a192e310-82a1-7c90-95ec-31a8bc76d499",
        "subjectCode": "CS101",
        "subjectName": "Data Structures",
        "subjectType": "THEORY",
        "credits": 4,
        "totalCount": 3,
        "attended": 2,
        "present": 2,
        "absent": 1,
        "late": 0,
        "excused": 0,
        "percentage": 66.7,
        "records": [
          { "id": "...", "date": "2025-08-01", "status": "PRESENT", "remarks": null }
        ]
      }
    ]
  }
}
```

---

### Student Weekly Class Schedule

#### `GET /api/v1/student/schedule`
Weekly class timetable with slot timings, course codes, classroom locations, and instructors.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "term": "Fall 2026 Term",
    "weeklySchedule": [
      {
        "day": "MONDAY",
        "slots": [
          {
            "time": "09:00 - 10:30 AM",
            "course": "CS405 Artificial Intelligence",
            "instructor": "Dr. Sarah Chen",
            "room": "Turing Hall 401",
            "type": "LECTURE"
          }
        ]
      }
    ]
  }
}
```

---

> **Note**: `/api/v1/student/transcript` has been removed and returns `404 Not Found`.

---

### Student Tuition, Fines & Payment History

#### `GET /api/v1/student/tuition`
Returns total program fee, total amount paid, remaining program balance, current semester payment status (`DUE` or `COMPLETED`), per-day fine rate (`50`), accrued `totalFine` (calculated as `50` per overdue day past `lastDate`), and upcoming fee items.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "programName": "B.Tech in Computer Science",
    "programCode": "BTCS",
    "totalProgramAmount": 100000,
    "totalPaidAmount": 25000,
    "remainingProgramAmount": 75000,
    "currentSemester": 2,
    "currentSemesterStatus": "DUE",
    "fineRatePerDay": 50,
    "totalFine": 150,
    "upcomingFees": [
      {
        "id": "b192e310-82a1-7c90-95ec-31a8bc76d401",
        "transactionId": "INV-SEM2-001",
        "semester": 2,
        "amount": 25000,
        "lastDate": "2026-12-10",
        "overdueDays": 3,
        "finePerDay": 50,
        "fine": 150,
        "totalPayable": 25150,
        "status": "PENDING",
        "remarks": "Semester 2 Tuition Invoice"
      }
    ]
  }
}
```

#### `GET /api/v1/student/tuition/history`
Returns the chronological list of all payment records for the student.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "id": "b192e310-82a1-7c90-95ec-31a8bc76d400",
        "transactionId": "TXN-SEM1-001",
        "semester": 1,
        "amount": 25000,
        "paymentDate": "2026-07-01T10:00:00.000Z",
        "dueDate": "2026-07-05",
        "paymentMethod": "ONLINE",
        "status": "COMPLETED",
        "remarks": "Semester 1 Tuition Fee"
      }
    ]
  }
}
```

#### `POST /api/v1/student/tuition/pay`
Self-service tuition payment or pending invoice settlement (`feeId` settles an existing pending invoice with status `200`, while direct payments create a completed receipt with status `201`).

##### Body:
```json
{
  "feeId": "b192e310-82a1-7c90-95ec-31a8bc76d401",
  "amount": 25150,
  "paymentMethod": "UPI",
  "semester": 2,
  "remarks": "Semester 2 Tuition Settlement"
}
```

---

### Student Document Repository

#### `GET /api/v1/student/documents`
Lists student uploaded official certificates and verification statuses.

#### `POST /api/v1/student/documents`
Uploads and registers new academic documentation.

##### Body:
```json
{
  "documentName": "Dean's Research Fellowship Award Letter",
  "documentType": "PDF",
  "filePath": "/uploads/documents/2026/STU-2024-001_fellowship.pdf"
}
```

#### `DELETE /api/v1/student/documents/:id`
Deletes a registered academic document (verified ownership or admin).

---

### Student Course Registrations, Exams & Library

- `GET /api/v1/student/registrations` & `POST /api/v1/student/registrations`: List course registrations or submit a new course registration request (`ADVISOR_PENDING`).
- `GET /api/v1/student/exams/schedule`: Lists `PUBLISHED` `exam_schedules` for the student's active class.
- `GET /api/v1/student/exams/admit-card`: Lists issued `exam_admit_cards` for the student.
- `GET /api/v1/student/exams/results`: Lists `exam_results` exclusively for exams with `status = "PUBLISHED"`.
- `GET /api/v1/student/library`: Returns the student's active/past `library_borrowings` and `cleared` status.

> Note: Student `portal` and `schedule` endpoints return only `APPROVED` class routine slots from `timetables`.

---

## 7. Error Handling & HTTP Status Codes

Errors are normalized by the global `errorHandler` middleware (`src/middleware/error.middleware.ts`), including custom `AppError` exceptions, Zod validation failures, and PostgreSQL driver error codes:

| Status Code | Meaning | Example Trigger |
| :--- | :--- | :--- |
| **`200 OK`** | Request succeeded | `GET /api/v1/student/portal` |
| **`201 Created`** | Resource successfully created | `POST /api/v1/admin/users/employee` |
| **`400 Bad Request`** | Input validation (`ZodError`), FK violation (`23503`), CHECK violation (`23514`), NOT NULL (`23502`), or invalid UUID syntax (`22P02`) | Missing required fields, invalid UUID/date format, constraint check failure |
| **`401 Unauthorized`** | Missing, expired, invalid, or revoked JWT token | Calling protected endpoint without token, bad password, or revoked refresh token |
| **`403 Forbidden`** | User role or specialization lacks required privilege | Student calling `/api/v1/admin/users`, Teacher calling `/api/v1/employee/it/*` |
| **`404 Not Found`** | Route or requested database entity does not exist | `GET /api/v1/invalid-route`, unknown `:id`, or missing student profile on `POST /student/tuition/pay` |
| **`409 Conflict`** | Unique database constraint collision (`23505`) | Duplicate email address, username, employee code, or student code |
| **`500 Internal Error`** | Unhandled server exception | Database connectivity interruption |

---

## 8. Database Architecture & Seeding Guide

### 8.1 Schema Breakdown (`src/db/schema/table/`)

All database entities are built using **PostgreSQL** with UUIDv7 primary keys, explicit foreign key cascade/restrict rules, indexes, and timestamps. Each table resides in an isolated definition file:

| Module | Table File | Database Table Name | Description |
| :--- | :--- | :--- | :--- |
| **Authentication & Core** | `user.ts` | `users` | Unified user accounts (`userName`, `email`, `passwordHash`, `role`, `roleType`, `firstName`, `lastName`, `phoneNumber`, `isActive`, `isVerified`) |
| | `user-refresh-token.ts` | `users_refresh_tokens` | Active JWT session SHA-256 hashes per user (`user_id -> users.id`, hashed `refresh_token` & `access_token`, `ip_address`, `user_agent`, `expires_at`, `access_expires_at`, `revoked_at`) |
| **Academic Governance** | `department.ts` | `departments` | Academic divisions & faculties (`name`, `code`, `description`) |
| | `program.ts` | `programs` | Degree programs (B.Tech, M.S., Ph.D.) with `total_fee` and `semester_fee` linked to departments |
| | `academic-year.ts` | `academic_years` | Academic calendars with current-term indicator |
| | `semester.ts` | `semesters` | Numerical terms/semesters linked to academic years |
| | `batch.ts` | `batches` | Cohorts linked to program & academic year |
| | `section.ts` | `sections` | Student sections within cohorts |
| | `class.ts` | `classes` | Class cohorts mapped to program, year, & semester |
| | `course.ts` | `courses` | Curricular courses & credit allocations |
| | `subject.ts` | `subjects` | Subjects with THEORY/PRACTICAL/LAB/PROJECT classification |
| | `subject-prerequisite.ts` | `subject_prerequisites` | Composite-key prerequisite dependencies |
| | `curriculum.ts` | `curriculums` | Program degree curricula per academic year |
| | `curriculum-subject.ts` | `curriculum_subjects` | Subjects assigned to a curriculum & term |
| | `timetable.ts` | `timetables` | Weekly lecture/lab room & schedule slots with day of week |
| **Employee Domain** | `employee.ts` | `employees` | Employee-specific details mapped 1-to-1 to `users.id` via `user_id` (`employee_code`, `department_id`, `designation`, `joining_date`, `employment_type`, `is_faculty`) |
| | `faculty-assignment.ts` | `faculty_assignments` | Teaching appointments per class, subject, & academic year |
| **Student Domain** | `student.ts` | `students` | Student-specific details mapped 1-to-1 to `users.id` via `user_id` (`student_code`, `roll_number`, `date_of_birth`, `gender`, `blood_group`, `guardian_name`, `guardian_phone`, `address`) |
| | `student-enrollment.ts` | `student_enrollments` | Program and academic year enrollment status |
| | `student-guardian.ts` | `student_guardians` | Normalized primary/secondary guardian contacts (`full_name`, `relationship`, `phone`, `email`, `is_primary`) |
| | `student-document.ts` | `student_documents` | Certificates, transcripts, & verification files |
| | `attendance.ts` | `attendance` | Daily attendance roll call records per subject & class (`marked_by -> users.id`, `deleted_at`) |
| **Examination Domain** | `exam.ts` | `exams` | Midterm, final, quiz, & practical exam specifications |
| | `exam-result.ts` | `exam_results` | Grades, marks obtained, `graded_by -> users.id`, & soft deletes |
| **Finance Domain** | `fee-payment.ts` | `fee_payments` | Tuition receipts, upcoming invoices (`semester`, `semester_id`, `academic_year_id`, `due_date`), online transactions, & soft deletes |
| **Notification Domain** | `notification.ts` | `notifications` | Unified `user_id` and role-targeted announcements & alerts |

---

### 8.2 PostgreSQL Enums (`src/db/schema/enums.ts`)

| Enum Name | PostgreSQL Type | Permitted Values |
| :--- | :--- | :--- |
| **`roleEnum`** | `role_enum` | `"ADMIN"`, `"EMPLOYEE"`, `"STUDENT"` |
| **`roleTypeEnum`** | `role_type_enum` | `"TEACHER"`, `"IT"`, `"ACCOUNTS"`, `"STAFF"` |
| **`employmentTypeEnum`** | `employment_type_enum` | `"FULL_TIME"`, `"PART_TIME"`, `"CONTRACT"`, `"ADJUNCT"` |
| **`subjectTypeEnum`** | `subject_type_enum` | `"THEORY"`, `"PRACTICAL"`, `"LAB"`, `"PROJECT"` |
| **`dayOfWeekEnum`** | `day_of_week_enum` | `"MONDAY"`, `"TUESDAY"`, `"WEDNESDAY"`, `"THURSDAY"`, `"FRIDAY"`, `"SATURDAY"`, `"SUNDAY"` |
| **`examTypeEnum`** | `exam_type_enum` | `"MIDTERM"`, `"FINAL"`, `"QUIZ"`, `"ASSIGNMENT"`, `"PRACTICAL"` |
| **`paymentMethodEnum`** | `payment_method_enum` | `"CASH"`, `"CREDIT_CARD"`, `"DEBIT_CARD"`, `"BANK_TRANSFER"`, `"UPI"`, `"ONLINE"` |
| **`paymentStatusEnum`** | `payment_status_enum` | `"PENDING"`, `"COMPLETED"`, `"FAILED"`, `"REFUNDED"` |
| **`notificationTypeEnum`** | `notification_type_enum` | `"INFO"`, `"WARNING"`, `"ALERT"`, `"SYSTEM"`, `"ACADEMIC"`, `"FEE"` |
| **`genderEnum`** | `gender_enum` | `"MALE"`, `"FEMALE"`, `"OTHER"` |
| **`enrollmentStatusEnum`** | `enrollment_status_enum` | `"ACTIVE"`, `"COMPLETED"`, `"DROPPED"`, `"SUSPENDED"` |
| **`attendanceStatusEnum`** | `attendance_status_enum` | `"PRESENT"`, `"ABSENT"`, `"LATE"`, `"EXCUSED"` |

---

### 8.3 Models Layer (`src/models/`)

Each database table is paired with a strongly-typed model class in `src/models/` exposing clean, strongly-typed asynchronous query methods:
- Standard methods: `findById(id)`, `findMany(options)`, `create(data)`, `update(id, data)`, `delete(id)`, `countAll(filter)`
- Domain-specific queries: e.g. `UserModel.findByEmail()`, `EmployeeModel.findByUserId()`, `StudentModel.findByRollNumber()`, `AttendanceModel.getRate()`, `TimetableModel.findByClassId()`, `FeePaymentModel.findByTransactionId()`.

---

### 8.4 Administrator Seeding (`src/db/seed.ts`)

The database includes an idempotent seed script designed to bootstrap the system with an initial Chief Administrator account and default administrative division.

#### Seed Configuration (`.env`)
```env
# Admin Initial Seed Credentials
ADMIN_EMAIL=admin@academia.edu
ADMIN_PASSWORD=Admin@123456
ADMIN_USERNAME=admin_dean
ADMIN_FIRST_NAME=Arthur
ADMIN_LAST_NAME=Pendelton
```

#### Seeder Behavior:
1. **Ensures Administrative Department**: Verifies and creates the default `Academic Affairs & Administration` (`ADMIN`) department if not present.
2. **Hashes Admin Password**: Computes a bcrypt hash (cost factor `12`) using `ADMIN_PASSWORD`.
3. **Idempotent Dual-Table Upsert**:
   - Queries `users` by `ADMIN_EMAIL`.
   - **If user does not exist**: Inserts a new user into `users` (`role: "ADMIN"`, `is_active: true`, `is_verified: true`), then inserts an employee profile into `employees` linked by `userId: user.id`.
   - **If user already exists**: Updates `users` credentials (`userName`, `passwordHash`, `firstName`, `lastName`) and ensures an associated `employees` profile exists with `departmentId: adminDept.id`.
4. **Clean Exit**: Safely closes PostgreSQL connection pools upon completion.

---

### 8.5 Developer & CLI Commands

From the `backend/` directory:

```bash
# Development server with hot-reload (tsx)
npm run dev

# Compile TypeScript to dist/
npm run build

# Start production server
npm start

# Run automated Vitest + Supertest API test suite
npm test

# Watch mode for API tests
npm run test:watch

# Run database seed (create/update initial Administrator)
npm run seed
# or
npm run db:seed

# Seed 60 dummy users from src/db/dummy_user.json (10 per role & roleType)
npm run db:dummy-seed

# Generate Drizzle migration SQL files from schema
npm run db:generate

# Execute pending database migrations
npm run db:migrate

# Push schema directly to database (development only)
npm run db:push

# Open Drizzle Studio visual database inspector (GUI)
npm run db:studio
```

---

## 9. Automated API Testing (Vitest + Supertest)

All backend API routes are covered by an integration test suite built with **Vitest** and **Supertest** (`vitest.config.ts`, `tests/`).

### Test Harness Architecture
- **`src/app.ts`** exports the configured Hono application instance without binding a port (`serve()` remains isolated in `src/index.ts`).
- **`tests/helpers/testClient.ts`** wraps `app.fetch` with `@hono/node-server`'s `createAdaptorServer` so **Supertest** runs real HTTP assertions directly against Hono routes and middleware.
- **`fileParallelism: false`** in `vitest.config.ts` prevents database race conditions across test files, and each suite provisions and cleans up its own test fixtures.

### Test Suites (`backend/tests/`)

| Suite File | Coverage Scope | Tests |
| :--- | :--- | :--- |
| `tests/health.test.ts` | Root `/`, `/api/v1/health`, and `404` fallback behavior | 3 |
| `tests/auth.test.ts` | `/auth/register` disabled (404), `/auth/login` DB token persistence, `access_token expired` / `refresh_token expired` middleware checks, DB existence + payload validation, `/auth/refresh` rotation, `/auth/logout` revocation | 10 |
| `tests/admin.test.ts` | Role guards (401/403), dashboard KPIs/metrics, full CRUD for departments/programs/courses/years, user directory search + employee/student lifecycle CRUD, system backups/accreditation/settings | 16 |
| `tests/employee.test.ts` | Role & specialization isolation (`teacher` vs `it` vs `accounts` vs `admin`), employee dashboard, teacher sections/attendance/gradebook, IT infrastructure/security/tickets CRUD, accounts fees/payroll/ledgers | 12 |
| `tests/student.test.ts` | Student guard enforcement, minimal portal (GPA/SGPA/credit, upcoming fee, approved weekly calendar), transcript removal (404), attendance semester totals (upcoming blank) & subject breakdowns, tuition totals/fines (50/day) & payment history, settlement persistence (200/400/404), document vault upload/list/delete | 11 |
| `tests/governance.test.ts` | End-to-end university governance separation of duties: School/Room/Registrar setup, Coordinator draft → HoD approval routine workflow, TA restrictions, Teacher → External Examiner → CoE question paper & result publication flow, Accounts invoice → CoE admit card gating, Librarian borrow/return clearance, Student → Coordinator → Registrar course registration | 4 |
| `tests/rbac.test.ts` | Scoped RBAC (`requireRole`) enforcement: `role_assignments` scope validation, `GET /me/permissions`, `REGISTRAR` global CRUD for `faculties`/`departments`/`programs`, `DEAN` faculty-scope isolation (403), `HOD` department-scope isolation (403 on cross-dept access & routine approval), and role revocation | 5 |

### Running Tests

```bash
# Execute full API test suite (61 tests across 7 suites)
npm test

# Run Vitest in interactive watch mode
npm run test:watch
```
