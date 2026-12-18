# Intelligent Academic System - API Specification & Documentation

The **Intelligent Academic System Backend** is built with **Node.js**, **Hono**, **Drizzle ORM**, **PostgreSQL**, **Zod**, **uuidv7**, and tested with **Vitest + Supertest**.

---

## 🏗️ Architectural Doctrine: Unified Identity & Feature-Focused Access Control

### 1. Unified User Identity Architecture
The system decouples core identity and authentication from role-specific institutional records:
- **`users` (`users`)**: Single source of truth for authentication credentials and profile identity (`id`, `user_name`, `email`, `password_hash`, `user_type`, `first_name`, `last_name`, `phone_number`, `is_active`, `is_verified`). `user_type` is the account category (`ADMIN`, `EMPLOYEE`, or `STUDENT`), while the JWT continues to expose it as `role`.
- **`users_refresh_tokens` (`users_refresh_tokens`)**: Unified JWT session vault mapped to `users.id` storing both `refresh_token` (`expires_at`) and `access_token` (`access_expires_at`) with expiration tracking and instant cryptographic revocation.
- **`employees` (`employees`)**: Extension profile containing employment-specific data (`employee_code`, `department_id`, `designation`, `joining_date`, `employment_type`, `is_faculty`) linked 1-to-1 to `users.id` via `user_id` with `ON DELETE CASCADE`. Employee roles are dynamically assigned through `employee_roles`; each role receives its permissions through `role_permissions`.
- **`students` (`students`)**: Extension profile containing student-specific academic data (`student_code`, `roll_number`, `date_of_birth`, `gender`, `blood_group`, `guardian_name`, `guardian_phone`, `address`) linked 1-to-1 to `users.id` via `user_id` with `ON DELETE CASCADE`.

### 2. Database Enum for Account Type
- **`role_enum`**: `"ADMIN"`, `"EMPLOYEE"`, `"STUDENT"` (NOT NULL)

### 3. Modular Feature-Based Organization (`src/features/`)
Mirroring the frontend feature architecture (`frontend/src/features/`), backend routes, controllers, services, and validators are co-located inside feature domains under `src/features/`:

```
src/
├── app.ts                   # Exports Hono application (testable without binding TCP port)
├── index.ts                 # HTTP Server entry point
├── config/                  # Typed environment schema (env.ts)
├── db/
│   ├── schema/              # Drizzle ORM tables, enums, & relations
│   ├── seed.ts              # Idempotent database seeder
│   └── index.ts             # PostgreSQL connection pool & Drizzle ORM client
├── middleware/              # Decoupled authentication, role guards & AppError handler
│   ├── auth.middleware.ts     # Bearer JWT verification & context user hydration
│   ├── admin.middleware.ts    # Enforces role === 'admin'
│   ├── employee.middleware.ts # Enforces employee access and assigned permission checks
│   ├── student.middleware.ts  # Enforces role === 'student' || 'admin'
│   └── error.middleware.ts    # Standardized ZodError, Postgres constraint & AppError JSON formatting
└── features/
    ├── index.ts             # Mounts /health and feature routers (/auth, /admin, /employee, /student)
    ├── auth/                # Auth gateway (routes, controller, service, validator)
    ├── admin/               # Each feature owns its routes, controller, validator, and model
    │   ├── dashboard/       # KPIs & metrics
    │   ├── users/           # User directory, Faculty & Student CRUD
    │   ├── departments/     # Department CRUD
    │   ├── programs/        # Degree program CRUD
    │   ├── courses/         # Curricular course catalog CRUD
    │   ├── academic-years/  # Academic year calendar CRUD
    │   ├── buildings/       # Buildings
    │   ├── rooms/           # Rooms
    │   ├── semesters/       # Semester management
    │   ├── employees/       # Employee records
    │   ├── timetable/       # Timetable CRUD
    │   ├── backups/         # Backups
    │   ├── accreditation/   # Accreditation standards
    │   └── settings/        # Institutional settings
    ├── employee/            # Staff operational domains, feature-local layers
    │   ├── dashboard/       # Employee dashboard & announcements
    │   ├── teacher/         # Sections, Attendance roll call, & Exam Gradebook
    │   ├── it/              # Live DB telemetry, Security sessions, & IT Support Tickets
    │   └── accounts/        # Tuition fee receipts, Payroll, & General Ledgers
    └── student/             # Student self-service domains, feature-local layers
        ├── portal/          # Student profile & academic standing
        ├── attendance/      # Attendance history & rate analytics
        ├── schedule/        # Weekly class timetable
        ├── tuition/         # Fee statement & online settlement
        └── documents/       # Academic documents vault (GET, POST, DELETE)
```

### 4. Router-Level Role Guards
Access control is enforced at the router level through dedicated middleware:
- **`requireAuth`** (`src/middleware/auth.middleware.ts`): Validates Bearer JWT access token (returning `"access_token expired"` or `"refresh_token expired"` on expiration), checks that both `access_token` and paired `refresh_token` exist unrevoked in `users_refresh_tokens`, validates decoded/request payloads against DB records, and attaches `AuthUserPayload` to context.
- **`requireRefreshAuth`** (`src/middleware/auth.middleware.ts`): Applied to `/auth/refresh` and `/auth/logout` to validate refresh token expiration (`"refresh_token expired"`), DB persistence, optional access token match, and payload consistency.
- **`requireAdmin`** (`src/middleware/admin.middleware.ts`): Dedicated admin guard enforcing administrator privileges (`user.role === 'admin'`).
- **`requireEmployee`** (`src/middleware/employee.middleware.ts`): Dedicated employee guard enforcing staff access (`user.role === 'employee' || user.role === 'admin'`).
- **`requireEmployeePermission(permission)`** (`src/middleware/employee.middleware.ts`): Restricts employee sub-features to permissions provided by their dynamically assigned roles.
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
  - [Attendance History](#student-attendance-history)
  - [Weekly Class Schedule](#student-weekly-class-schedule)
  - [Academic Transcript & Grades](#student-academic-transcript--grades)
  - [Tuition & Fee Settlement](#student-tuition--fee-settlement)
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
  "password": "Admin@123456"
}
```

##### Body (Faculty/Employee Example):
```json
{
  "email": "teacher@academia.edu",
  "password": "SecurePassword123!"
}
```

##### Body (Student Example):
```json
{
  "email": "student@academia.edu",
  "password": "SecurePassword123!"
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
      "roles": ["Faculty"],
      "permissions": ["academics:read", "attendance:read"],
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

### Admin Roles & Permissions

Custom roles are records in `roles` with permission links in `role_permissions`. Assigning roles to an employee stores mappings in `employee_roles`; the same mapping determines employee API access.
The fixed employee specialization (`roleType`) has been removed. Existing employee assignments in `user_roles` are migrated to `employee_roles`; employees without custom role assignments must be assigned roles to access permission-protected features.

#### `GET /api/v1/admin/roles` and `GET /api/v1/admin/roles/permissions`
List configured roles (including their permissions) and available permission records.

#### `POST /api/v1/admin/roles`
Creates a role with the selected permissions.

```json
{
  "name": "Faculty",
  "description": "Teaching and grading access",
  "permissionIds": ["0192e2fb-834c-70d1-a4b5-65d3ec62491a"]
}
```

#### `PATCH /api/v1/admin/roles/:id` and `DELETE /api/v1/admin/roles/:id`
Update a role or delete a non-system role. Updating `permissionIds` replaces the role's permission set.

#### `PUT /api/v1/admin/roles/users/:userId`
Replaces role assignments for the specified user. If the user has an employee profile, the assignments are written to `employee_roles`; other users retain generic `user_roles` assignments. Employee create/update endpoints also accept `roleIds`.

---

### Admin User Directory Administration

#### `GET /api/v1/admin/users`
Lists institutional members with filtering by account category (`admin`, `employee`, `student`) and keyword search. Employee items include their dynamically assigned roles and `roleIds`.

##### Query Parameters:
- `userType` (optional): `admin` | `employee` | `student`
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
      "userType": "employee",
      "subRole": "Faculty",
      "assignedRoles": [{ "id": "role-id", "name": "Faculty" }],
      "roleIds": ["role-id"],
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

#### `GET /api/v1/admin/buildings` and `POST /api/v1/admin/buildings`

List or create buildings. Update or delete an individual building at `/api/v1/admin/buildings/:id`. Rooms remain at `/api/v1/admin/rooms`.

#### `POST /api/v1/admin/employees`
Creates a new faculty or administrative employee atomically inside a database transaction.
- **Workflow**:
  1. Hashes provided password (default: `Faculty@123`).
  2. Inserts the user entity with `userType: "EMPLOYEE"` and the employee profile.
  3. Inserts each supplied `roleIds` assignment into `employee_roles` in the same transaction. Each role's `role_permissions` determine employee feature access.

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
  "isFaculty": true,
  "roleIds": ["0192e2fb-834c-70d1-a4b5-65d3ec62491a"]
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
    "roleIds": ["0192e2fb-834c-70d1-a4b5-65d3ec62491a"],
    "assignedRoles": [{ "id": "0192e2fb-834c-70d1-a4b5-65d3ec62491a", "name": "Faculty" }],
    "isFaculty": true,
    "user": {
      "id": "0192e340-9921-7fa1-a189-usr1cb902143",
      "userName": "elena_rostova",
      "email": "elena.rostova@university.edu",
      "userType": "EMPLOYEE",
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

#### `GET /api/v1/admin/employees/:id`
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
    "facultyAssignments": [],
    "roleIds": ["0192e2fb-834c-70d1-a4b5-65d3ec62491a"],
    "assignedRoles": [{ "id": "0192e2fb-834c-70d1-a4b5-65d3ec62491a", "name": "Faculty" }]
  }
}
```

---

#### `PATCH /api/v1/admin/employees/:id`
Updates employee record. Automatically synchronizes identity updates (`firstName`, `lastName`, `email`, `phoneNumber`) to `users`, operational metadata to `employees`, and replaces employee role assignments when `roleIds` is supplied.

##### Body:
```json
{
  "designation": "Associate Professor of Robotics",
  "phoneNumber": "+1-555-013-9999",
  "roleIds": ["0192e2fb-834c-70d1-a4b5-65d3ec62491a"]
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

#### `DELETE /api/v1/admin/employees/:id`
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
      "userType": "STUDENT",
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
Deletes student record and cascades removal of associated `users` entity and `users_refresh_tokens`.

##### Response (`200 OK`)
```json
{
  "success": true,
  "message": "Student user deleted successfully"
}
```

---

### Student enrollment management

All routes under `/api/v1/admin/enrollments` require an administrator bearer token.
Create the student profile first. Use its `id` (the student ID) for enrollment.

| Method | Path | Result |
| --- | --- | --- |
| POST | `/admin/enrollments` | Create an enrollment and return the saved row with HTTP 201 |
| GET | `/admin/enrollments` | List enrollments by enrollment date, newest first |
| GET | `/admin/enrollments/:id` | Read one enrollment with student, program, academic year, batch and class details |
| PATCH | `/admin/enrollments/:id` | Change the batch, class, enrollment date or status and return the updated row |

Example request for `POST /api/v1/admin/enrollments`

```json
{
  "studentId": "550e8400-e29b-41d4-a716-446655440001",
  "programId": "550e8400-e29b-41d4-a716-446655440002",
  "academicYearId": "550e8400-e29b-41d4-a716-446655440003",
  "batchId": "550e8400-e29b-41d4-a716-446655440004",
  "classId": "550e8400-e29b-41d4-a716-446655440005",
  "enrollmentDate": "2026-08-01",
  "status": "ACTIVE"
}
```

Only the student, program and academic year IDs are required. The date defaults to the database's current date and status defaults to `ACTIVE`. The batch and class are optional. The batch must match the program and academic year. A class requires a batch and must belong to it. Changing or clearing the batch clears the previous class unless the request includes a valid replacement. Send `{"classId": null}` to clear only the class. Reassign enrollments before moving a class to a different batch.

Filter the list by `studentId`, `programId`, `academicYearId`, `batchId`, `classId` or `status`. Pagination uses `limit` (1–100, default 50) and `offset` (default 0). Successful responses wrap the result in `{ "success": true, "data": ... }`.

To preserve history, change status to `COMPLETED`, `SUSPENDED` or `DROPPED` before activating another enrollment. Reuse the existing record for the same student, program and year. Duplicate records and simultaneous active enrollments return 409. A mismatched batch returns 400. A missing enrollment returns 404.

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

#### `GET /api/v1/admin/programs`, `POST /api/v1/admin/programs`, `GET/PATCH/DELETE /api/v1/admin/programs/:id`
Full CRUD degree program management (B.Tech, M.S., Ph.D.).
`durationYears` must be a positive whole number or a half-year increment (for example, `3`, `2.5`, or `3.5`); other fractional values are rejected.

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

#### `GET /api/v1/admin/courses`, `POST /api/v1/admin/courses`, `GET/PATCH/DELETE /api/v1/admin/courses/:id`
Full CRUD curricular course catalog and credit management.

##### POST Body:
```json
{
  "departmentId": "0192e2fb-721a-7db0-880d-13c588e1bb34",
  "batchId": null,
  "semesterId": null,
  "name": "Distributed Systems",
  "code": "CS410",
  "credits": 4
}
```

#### `/api/v1/admin/timetable`
Admin weekly timetable CRUD. Each recurring weekday/time slot belongs to a class; the class belongs to a batch and may be assigned a semester. `GET` lists slots with class, batch, semester, subject, and teacher details. `POST` creates a weekly slot; `PATCH /:id` edits it; `DELETE /:id` removes it. `GET /teachers` and `GET /subjects` provide form choices.

##### POST Body:
```json
{
  "classId": "0192e2fb-721a-7db0-880d-13c588e1bb34",
  "subjectId": "0192e2fb-721a-7db0-880d-13c588e1bb36",
  "facultyId": "0192e2fb-721a-7db0-880d-13c588e1bb37",
  "dayOfWeek": "MONDAY",
  "startTime": "09:00",
  "endTime": "10:00",
  "roomNumber": "B-201"
}
```

#### `GET /api/v1/admin/academic-years`, `POST /api/v1/admin/academic-years`, `GET/PATCH/DELETE /api/v1/admin/academic-years/:id`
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

#### Admin batches and generated semesters

`GET /api/v1/admin/batches`, `POST /api/v1/admin/batches`, `GET/PATCH/DELETE /api/v1/admin/batches/:id` manage program batches. Creating or updating a batch synchronizes its semesters to twice the selected program's `durationYears`. The list endpoint `GET /api/v1/admin/semesters?batchId=:id` remains available for course forms. Classes are created through `/api/v1/admin/classes` and assigned to a batch; timetable entries select a class.

When an update would remove semesters referenced by courses, curriculum subjects, faculty assignments, attendance, or timetable entries, the update returns `409 Conflict` and keeps the existing batch and semesters.

---

### Admin Backups

#### `GET /api/v1/admin/backups` & `POST /api/v1/admin/backups`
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

#### `GET /api/v1/admin/accreditation`
Returns compliance standards. Requires `accreditation:read`.

#### `GET /api/v1/admin/settings` & `PATCH /api/v1/admin/settings`
Reading institutional policies requires `settings:read`. Updating them requires `settings:write`. Settings are held in memory until the server restarts.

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
      "roles": ["Faculty"],
      "permissions": ["academics:read", "attendance:read"]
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
> Employee routes require the corresponding permission from an assigned role; administrators are permitted.

#### `GET /api/v1/employee/teacher/sections`
Requires `academics:read`.
Lists batch and semester subject assignments for this professor.

#### `GET /api/v1/employee/teacher/timetable`
Requires `academics:read`.
Returns the authenticated teacher's weekly sessions, each linked to a class, batch, semester, subject, and room.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": [
    {
      "id": "fa-demo-01",
      "subject": { "name": "Artificial Intelligence & Neural Nets", "code": "CS405", "credits": 4 },
      "class": { "name": "CSE Section A - Year 4", "section": "A", "batch": { "name": "Batch 2023" }, "semester": { "name": "Semester 7" } },
      "isPrimary": true
    }
  ]
}
```

#### `GET /api/v1/employee/teacher/attendance` & `POST /api/v1/employee/teacher/attendance`
Retrieves class attendance roster and records session roll calls.
GET requires `attendance:read`; POST requires `attendance:write`.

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

#### Dedicated admin endpoints for shared pages

The admin portal uses `/api/v1/admin` for examinations, marks, class notes, fees, payroll, infrastructure, security and tickets. These eight admin routes require the admin role. The employee portal uses the corresponding paths under `/api/v1/employee` with feature permissions. Both use the same records.

| Resource under either prefix | Methods and subpaths |
| --- | --- |
| `/exams` | GET, POST, GET /options |
| `/marks` | GET, POST, GET /options, DELETE /:id |
| `/notes` | GET, POST, GET /classes, GET /options, POST /upload, GET /:id/file, PATCH /:id, DELETE /:id |
| `/fees` | GET, POST |
| `/payroll`, `/infrastructure`, `/security` | GET |
| `/tickets` | GET, POST, PATCH /:id |

Sections, the personal teaching schedule and General Ledger are employee pages. The admin timetable remains available at `/api/v1/admin/timetable`.

#### Class note attachments

Send multipart form data to `POST /api/v1/employee/notes/upload` with `title`, `classId`, `semesterId`, `courseId`, `file` and optional `body`. The file must be PDF, DOC or DOCX up to 10 MiB. Use `GET /api/v1/employee/notes/options` for semester and course choices. Text-only notes still use the JSON endpoint.

Staff with notes read access can use `GET /api/v1/employee/notes/:id/file`. Students use `GET /api/v1/student/notes/:id/file` for a class in which they have an active enrollment. Preserve the private `backend/storage/class-notes` directory alongside database backups. Its folders use batch, semester and course IDs, followed by a unique file name. The original name is returned when downloading.

#### `GET /api/v1/employee/exams` and `POST /api/v1/employee/exams`

For `CLASS_TEST` and `SEMESTER`, supply `batchId`, `classId` and `semesterId` along with the subject, academic year, name, date and marks. The class identifies the section. Its batch must match the semester and academic year. Only actively enrolled students in that section can receive marks. Older untargeted exam types remain supported.

List examinations with `exams:read` and create them with `exams:write`. The form loads subjects and academic years from `GET /api/v1/employee/exams/options`. Record results separately through `/api/v1/employee/marks`.

#### `GET /api/v1/employee/teacher/gradebook` & `POST /api/v1/employee/teacher/gradebook`
Teacher examination gradebook and student grade submissions.
GET requires `grades:read`; POST requires `grades:write`.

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
> Employee routes require the corresponding `it:read` or `it:write` permission from an assigned role; administrators are permitted.

#### `GET /api/v1/employee/it/infrastructure`
Requires `it:read`.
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
Requires `it:read`.
Firewall audit logs, active sessions count (queried from unrevoked `users_refresh_tokens`), and failed authentication events.

#### `GET /api/v1/employee/it/tickets`, `POST /api/v1/employee/it/tickets`, `PATCH /api/v1/employee/it/tickets/:id`
IT maintenance and technical support ticket ledger (list, create, update status/priority).
GET requires `it:read`; POST and PATCH require `it:write`.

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
> Employee routes require the corresponding `finance:read` or `finance:write` permission from an assigned role; administrators are permitted.

#### `GET /api/v1/employee/accounts/fees`
Requires `finance:read`.
Tuition payment collection transactions and student receivables.

#### `POST /api/v1/employee/accounts/fees`
Requires `finance:write`.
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
Requires `finance:read`.
Faculty and staff salary disbursement ledgers.

#### `GET /api/v1/employee/accounts/ledgers`
Requires `finance:read`.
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

---

## 6. Student Domain (`/api/v1/student`)
> **Authorization**: Requires `Authorization: Bearer <token>` with `role: "student"` (or `"admin"`). Enforced via `requireAuth` + `requireStudent`.

### Student Portal Overview

#### `GET /api/v1/student/portal`
Student personal academic profile, degree track, cumulative GPA, and assigned advisor.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "name": "Alice Johnson",
    "email": "student@academia.edu",
    "rollNumber": "STU-2024-001",
    "studentCode": "CS-001",
    "status": "ACTIVE",
    "degreeTrack": "B.Tech in Computer Science & Engineering",
    "academicYear": "Senior Year (2026-2027)",
    "cumulativeGpa": 3.84,
    "totalCreditsCompleted": 112,
    "academicAdvisor": "Dr. Sarah Chen"
  }
}
```

---

### Student Attendance History

#### `GET /api/v1/student/attendance`
Student attendance records across all enrolled courses and overall compliance percentage.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalSessions": 48,
      "presentSessions": 46,
      "attendanceRate": "95.8%",
      "status": "GOOD_STANDING"
    },
    "records": [
      {
        "date": "2026-11-06",
        "status": "PRESENT",
        "subject": { "name": "Artificial Intelligence & Neural Nets", "code": "CS405" }
      }
    ]
  }
}
```

---

### Student Weekly Class Schedule

#### `GET /api/v1/student/schedule`
Weekly class timetable with slot timings, course codes, classroom locations, and instructors.
The weekly schedule shows the active enrollment’s assigned class. A batch without a class assignment shows all classes in that batch. A student without an active batch has an empty schedule. Each slot includes its class name.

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
            "type": "LECTURE",
            "className": "CSE Section A · Sec A"
          }
        ]
      }
    ]
  }
}
```

---

### Student Academic Transcript & Grades

#### `GET /api/v1/student/transcript`
Complete semester-by-semester grade ledger, course marks, and cumulative GPA.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "cumulativeGpa": 3.84,
    "totalCreditsEarned": 112,
    "academicStanding": "DEANS_HONORS_LIST",
    "semesters": [
      {
        "term": "Semester 6 - Spring 2026",
        "termGpa": 3.91,
        "creditsCompleted": 18,
        "courses": [
          { "code": "CS 350", "name": "Operating System Kernels", "credits": 4, "grade": "A", "points": 4.0 }
        ]
      }
    ]
  }
}
```

---

### Student Tuition & Fee Settlement

#### `GET /api/v1/student/tuition`
Tuition breakdown, grants/scholarships, outstanding balance, and billing cycles.

##### Response (`200 OK`)
```json
{
  "success": true,
  "data": {
    "accountSummary": {
      "totalTuitionPerTerm": "$6,250.00",
      "scholarshipGrant": "-$1,400.00 (Provost Honors)",
      "netDueThisTerm": "$4,850.00",
      "amountPaid": "$4,850.00",
      "outstandingBalance": "$0.00",
      "paymentStatus": "PAID_IN_FULL"
    }
  }
}
```

#### `POST /api/v1/student/tuition/pay`
Self-service tuition payment.

##### Body:
```json
{
  "amount": 4850.00,
  "paymentMethod": "ONLINE",
  "remarks": "Fall 2026 Tuition Term Settlement"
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

## 7. Error Handling & HTTP Status Codes

Errors are normalized by the global `errorHandler` middleware (`src/middleware/error.middleware.ts`), including custom `AppError` exceptions, Zod validation failures, and PostgreSQL driver error codes:

| Status Code | Meaning | Example Trigger |
| :--- | :--- | :--- |
| **`200 OK`** | Request succeeded | `GET /api/v1/student/portal` |
| **`201 Created`** | Resource successfully created | `POST /api/v1/admin/employees` |
| **`400 Bad Request`** | Input validation (`ZodError`), FK violation (`23503`), or invalid UUID syntax (`22P02`) | Missing required fields, invalid UUID or date format |
| **`401 Unauthorized`** | Missing, expired, invalid, or revoked JWT token | Calling protected endpoint without token, bad password, or revoked refresh token |
| **`403 Forbidden`** | User role or assigned permissions lack required privilege | Student calling `/api/v1/admin/users`, employee without `it:read` calling `/api/v1/employee/it/*` |
| **`404 Not Found`** | Route or requested database entity does not exist | `GET /api/v1/invalid-route`, unknown `:id`, or missing student profile on `POST /student/tuition/pay` |
| **`409 Conflict`** | Unique database constraint collision (`23505`) | Duplicate email address, username, employee code, or student code |
| **`500 Internal Error`** | Unhandled server exception | Database connectivity interruption |

---

## 8. Database Architecture & Seeding Guide

### 8.1 Schema Breakdown (`src/db/schema/table/`)

All database entities are built using **PostgreSQL** with UUIDv7 primary keys, explicit foreign key cascade/restrict rules, indexes, and timestamps. Each table resides in an isolated definition file:

| Module | Table File | Database Table Name | Description |
| :--- | :--- | :--- | :--- |
| **Authentication & Core** | `user.ts` | `users` | Unified user accounts (`userName`, `email`, `passwordHash`, `userType`, `firstName`, `lastName`, `phoneNumber`, `isActive`, `isVerified`) |
| | `user-refresh-token.ts` | `users_refresh_tokens` | Active JWT session tokens per user (`user_id -> users.id`, `refresh_token`, `access_token`, `expires_at`, `access_expires_at`, `revoked_at`) |
| **Academic Governance** | `department.ts` | `departments` | Academic divisions & faculties (`name`, `code`, `description`) |
| | `program.ts` | `programs` | Degree programs (B.Tech, M.S., Ph.D.) linked to departments |
| | `academic-year.ts` | `academic_years` | Academic calendars with current-term indicator |
| | `semester.ts` | `semesters` | Numerical terms/semesters linked to academic years |
| | `batch.ts` | `batches` | Cohorts linked to program & academic year |
| | `class.ts` | `classes` | Classes assigned to batches, with optional semester and room |
| | `section.ts` | `sections` | Student sections within cohorts |
| | `course.ts` | `courses` | Curricular courses & credit allocations |
| | `subject.ts` | `subjects` | Subjects with THEORY/PRACTICAL/LAB/PROJECT classification |
| | `subject-prerequisite.ts` | `subject_prerequisites` | Composite-key prerequisite dependencies |
| | `curriculum.ts` | `curriculums` | Program degree curricula per academic year |
| | `curriculum-subject.ts` | `curriculum_subjects` | Subjects assigned to a curriculum & term |
| | `timetable.ts` | `timetables` | Weekly class, subject, and teacher schedule slots |
| **Employee Domain** | `employee.ts` | `employees` | Employee-specific details mapped 1-to-1 to `users.id` via `user_id` (`employee_code`, `department_id`, `designation`, `joining_date`, `employment_type`, `is_faculty`) |
| | `employee-role.ts` | `employee_roles` | Many-to-many assignments between employees and dynamically created roles |
| | `faculty-assignment.ts` | `faculty_assignments` | Teaching appointments per class, subject, & academic year |
| **Student Domain** | `student.ts` | `students` | Student-specific details mapped 1-to-1 to `users.id` via `user_id` (`student_code`, `roll_number`, `date_of_birth`, `gender`, `blood_group`, `guardian_name`, `guardian_phone`, `address`) |
| | `student-enrollment.ts` | `student_enrollments` | Program, academic year, optional batch and class, and enrollment status |
| | `student-guardian.ts` | `student_guardians` | Emergency and parental contact records |
| | `student-document.ts` | `student_documents` | Certificates, transcripts, & verification files |
| | `attendance.ts` | `attendance` | Daily attendance roll call records per subject & class |
| **Examination Domain** | `exam.ts` | `exams` | Midterm, final, quiz, & practical exam specifications |
| | `exam-result.ts` | `exam_results` | Grades, marks obtained, & absence tracking per student |
| **Finance Domain** | `fee-payment.ts` | `fee_payments` | Tuition receipts, online transactions, & audits |
| **Notification Domain** | `notification.ts` | `notifications` | Role-targeted announcements & alerts |

---

### 8.2 PostgreSQL Enums (`src/db/schema/enums.ts`)

| Enum Name | PostgreSQL Type | Permitted Values |
| :--- | :--- | :--- |
| **`roleEnum`** | `role_enum` | `"ADMIN"`, `"EMPLOYEE"`, `"STUDENT"` |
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

### 8.3 Feature Layering (`src/features/`)

Each admin, employee, and student feature keeps its own routes, controller, validator, and model. Routes bind endpoints and Zod validators; controllers handle HTTP input and output; models own database CRUD and query logic. Features must not import another feature's model, controller, validator, or routes. A service can coordinate small feature workflows when needed; features without that need do not require one.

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

# Seed dummy users from src/db/dummy_user.json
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
| `tests/admin.test.ts` | Role guards (401/403), dashboard KPIs/metrics, full CRUD for departments/programs/courses/years, user directory search + employee/student lifecycle CRUD, backups | 15 |
| `tests/admin-settings-accreditation.test.ts` | Settings updates, accreditation standards and permission checks | 3 |
| `tests/employee.test.ts` | Dynamic role-permission isolation, employee dashboard, teacher sections/attendance/gradebook, IT infrastructure/security/tickets CRUD, accounts fees/payroll/ledgers | 13 |
| `tests/student.test.ts` | Student guard enforcement, portal, attendance, schedule, transcript, tuition & payment persistence (201/400/404), document vault upload/list/delete with ownership checks | 9 |

### Running Tests

```bash
# Execute full API test suite (50 tests across 5 suites)
npm test

# Run Vitest in interactive watch mode
npm run test:watch
```
