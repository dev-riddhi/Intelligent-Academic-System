# Database Schema Documentation

This document describes the database tables, fields, and relationships for the **Intelligent Academic System** backend. The system uses a PostgreSQL database with time-ordered **UUIDv7** (generated via `uuid-extension`) as primary keys for all entities to optimize indexing and database clustering.

---

## 1. User & Authentication Module

This module handles identity, role-based access control (RBAC), and session security.

```mermaid
erDiagram
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned
    roles ||--o{ role_permissions : has
    permissions ||--o{ role_permissions : assigned
    users ||--o{ refresh_tokens : owns
    users ||--o{ login_histories : has
```

### `users`
Stores user profile information and credentials.
* **Fields**:
  * `id` (UUID, Primary Key): Unique identifier.
  * `user_name` (VARCHAR, Unique, Index): Unique user login handle.
  * `name` (VARCHAR): Full name.
  * `email` (VARCHAR, Unique, Index): Email address.
  * `password_hash` (VARCHAR): Secure password representation.
  * `age` (INTEGER, Nullable): Optional age.
  * `phone` (VARCHAR, Nullable): Optional phone number.
  * `is_active` (BOOLEAN): Status toggle.
  * `created_at` / `updated_at` (TIMESTAMP): Audit timestamps.

### `roles`
Defines authorization groups (e.g. Admin, Teacher, Student).
* **Fields**:
  * `id` (UUID, Primary Key): Unique identifier.
  * `name` (VARCHAR, Unique, Index): Role code/name.
  * `description` (VARCHAR, Nullable): Role details.

### `permissions`
Granular actions (e.g. `read:grades`, `create:user`).
* **Fields**:
  * `id` (UUID, Primary Key): Unique identifier.
  * `name` (VARCHAR, Unique, Index): Permission code/name.
  * `description` (VARCHAR, Nullable): Permission details.

### `user_roles` (Association Table)
Many-to-Many link between Users and Roles.
* **Foreign Key Relations**:
  * `user_id` ➔ `users.id` (ON DELETE CASCADE)
  * `role_id` ➔ `roles.id` (ON DELETE CASCADE)

### `role_permissions` (Association Table)
Many-to-Many link between Roles and Permissions.
* **Foreign Key Relations**:
  * `role_id` ➔ `roles.id` (ON DELETE CASCADE)
  * `permission_id` ➔ `permissions.id` (ON DELETE CASCADE)

### `refresh_tokens`
Validates active JWT login sessions.
* **Fields**:
  * `id` (UUID, Primary Key): Unique identifier.
  * `token` (VARCHAR, Unique, Index): Raw refresh token.
  * `expires_at` (TIMESTAMP): Token validity limits.
  * `created_at` (TIMESTAMP): Generated time.
  * `revoked_at` (TIMESTAMP, Nullable): Token revocation record.
* **Foreign Key Relations**:
  * `user_id` ➔ `users.id` (ON DELETE CASCADE)

### `login_histories`
Tracks IP and client information for login audits.
* **Fields**:
  * `id` (UUID, Primary Key): Unique identifier.
  * `login_ip` (VARCHAR, Nullable): Client IP address.
  * `user_agent` (VARCHAR, Nullable): Browser/system string.
  * `login_at` (TIMESTAMP): Time of login.
* **Foreign Key Relations**:
  * `user_id` ➔ `users.id` (ON DELETE CASCADE)

---

## 2. Academic Module

Manages structures for departments, degrees, courses, and class timetabling.

```mermaid
erDiagram
    departments ||--o{ programs : offers
    departments ||--o{ courses : contains
    departments ||--o{ subjects : manages
    programs ||--o{ batches : enrolls
    programs ||--o{ curriculums : defines
    academic_years ||--o{ batches : aligns
    academic_years ||--o{ curriculums : schedules
    batches ||--o{ sections : contains
    batches ||--o{ classes : groups
    semesters ||--o{ classes : terms
    classes ||--o{ timetables : schedules
    employees ||--o{ timetables : teaches
```

### `departments`
Major organizational units (e.g. CSE, ECE, MBA).
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Unique, Index): E.g. "Computer Science & Engineering"
  * `code` (VARCHAR, Unique, Index): E.g. "CSE"
  * `description` (VARCHAR, Nullable)

### `programs`
Degrees offered by the university.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Unique, Index): E.g. "Bachelor of Technology"
  * `code` (VARCHAR, Unique, Index): E.g. "B.Tech"
  * `description` (VARCHAR, Nullable)
* **Foreign Key Relations**:
  * `department_id` ➔ `departments.id` (ON DELETE RESTRICT)

### `courses`
Catalog courses owned by a department, with optional batch and semester assignment.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Index)
  * `code` (VARCHAR, Unique, Index): Course catalog ID (e.g., CS101)
  * `credits` (INTEGER)
* **Foreign Key Relations**:
  * `department_id` ➔ `departments.id` (ON DELETE RESTRICT)
  * `batch_id` ➔ `batches.id` (ON DELETE SET NULL, nullable)
  * `semester_id` ➔ `semesters.id` (ON DELETE SET NULL, nullable)

### `subjects`
Specific learning modules or topics in the syllabus.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Index)
  * `code` (VARCHAR, Unique, Index): Subject catalog code
  * `credits` (INTEGER)
* **Foreign Key Relations**:
  * `department_id` ➔ `departments.id` (ON DELETE RESTRICT)

### `subject_prerequisites` (Association Table)
Maps prerequisite subjects required for another subject.
* **Foreign Key Relations**:
  * `subject_id` ➔ `subjects.id` (ON DELETE CASCADE)
  * `prerequisite_id` ➔ `subjects.id` (ON DELETE CASCADE)

### `semesters`
Defines academic terms.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Unique, Index): E.g., "Semester 1"
  * `number` (INTEGER, Unique): Sort index / level

### `academic_years`
Timeline configurations.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Unique, Index): E.g., "2024-2025"
  * `start_date` / `end_date` (DATE)
  * `is_current` (BOOLEAN): Denotes current term active flag

### `batches`
Year cohorts entering a degree track.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Index): E.g., "B.Tech CSE 2024 Batch"
* **Foreign Key Relations**:
  * `program_id` ➔ `programs.id` (ON DELETE RESTRICT)
  * `academic_year_id` ➔ `academic_years.id` (ON DELETE RESTRICT)

### `sections`
Subdivisions within a batch.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Index): E.g., "Section A"
* **Foreign Key Relations**:
  * `batch_id` ➔ `batches.id` (ON DELETE CASCADE)

### `curriculums`
A master program plan containing defined subjects per semester.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR, Index): E.g., "B.Tech CSE Curriculum 2024"
* **Foreign Key Relations**:
  * `program_id` ➔ `programs.id` (ON DELETE RESTRICT)
  * `academic_year_id` ➔ `academic_years.id` (ON DELETE RESTRICT)

### `curriculum_subjects` (Association Table)
Many-to-Many link matching Curriculums, Subjects, and Semesters.
* **Foreign Key Relations**:
  * `curriculum_id` ➔ `curriculums.id` (ON DELETE CASCADE)
  * `subject_id` ➔ `subjects.id` (ON DELETE CASCADE)
  * `semester_id` ➔ `semesters.id` (ON DELETE RESTRICT)

---

## 3. Student Module

Maintains information about student registration, personal info, guardians, and academic files.

```mermaid
erDiagram
    users ||--|| students : profiles
    batches ||--o{ students : groups
    sections ||--o{ students : assigns
    students ||--o{ student_guardians : listed_under
    students ||--o{ student_enrollments : tracks
    students ||--o{ student_documents : uploads
```

### `students`
Stores primary profile details for students.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `roll_number` (VARCHAR, Unique, Index): School roll ID
  * `enrollment_number` (VARCHAR, Unique, Index): Institutional enrollment registration
  * `date_of_birth` (DATE)
  * `gender` (VARCHAR)
* **Foreign Key Relations**:
  * `user_id` ➔ `users.id` (ON DELETE CASCADE)
  * `batch_id` ➔ `batches.id` (ON DELETE RESTRICT)
  * `section_id` ➔ `sections.id` (ON DELETE SET NULL, Nullable)

### `student_guardians`
Guardians/Parents info for each student.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `name` (VARCHAR): Full name
  * `relation` (VARCHAR): E.g., Father, Mother, Guardian
  * `phone` (VARCHAR)
  * `email` (VARCHAR, Nullable)
  * `occupation` (VARCHAR, Nullable)
* **Foreign Key Relations**:
  * `student_id` ➔ `students.id` (ON DELETE CASCADE)

### `student_enrollments`
History/status of student program paths.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `enrollment_date` (DATE)
  * `status` (VARCHAR): E.g., "active", "completed", "dropped"
* **Foreign Key Relations**:
  * `student_id` ➔ `students.id` (ON DELETE CASCADE)
  * `program_id` ➔ `programs.id` (ON DELETE RESTRICT)
  * `academic_year_id` ➔ `academic_years.id` (ON DELETE RESTRICT)

### `student_documents`
Scans and uploaded files associated with a student.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `document_name` (VARCHAR): E.g., "High School Certificate"
  * `document_type` (VARCHAR): E.g., PDF, JPEG
  * `file_path` (VARCHAR): Server/Cloud URI path
  * `uploaded_at` (TIMESTAMP)
* **Foreign Key Relations**:
  * `student_id` ➔ `students.id` (ON DELETE CASCADE)

---

## 4. Faculty Module

Maintains information about faculty members, their courses/subjects assignment, and attendance.

```mermaid
erDiagram
    users ||--|| teachers : profiles
    departments ||--o{ teachers : staffs
    teachers ||--o{ teacher_subjects : teaches
    teachers ||--o{ teacher_attendances : records
```

### `teachers`
Profile details for academic staff/faculty.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `employee_id` (VARCHAR, Unique, Index): School staff ID
  * `designation` (VARCHAR): E.g., "Professor"
  * `joining_date` (DATE)
  * `is_active` (BOOLEAN)
* **Foreign Key Relations**:
  * `user_id` ➔ `users.id` (ON DELETE CASCADE)
  * `department_id` ➔ `departments.id` (ON DELETE RESTRICT)

### `teacher_subjects`
Maps a teacher to the specific subjects they are assigned to teach.
* **Fields**:
  * `id` (UUID, Primary Key)
* **Foreign Key Relations**:
  * `teacher_id` ➔ `teachers.id` (ON DELETE CASCADE)
  * `subject_id` ➔ `subjects.id` (ON DELETE CASCADE)
  * `section_id` ➔ `sections.id` (ON DELETE SET NULL, Nullable)
  * `semester_id` ➔ `semesters.id` (ON DELETE RESTRICT)

### `teacher_attendances`
Logs check-in/out metrics for teachers.
* **Fields**:
  * `id` (UUID, Primary Key)
  * `date` (DATE, Index)
  * `status` (VARCHAR): E.g., "present", "absent", "leave"
  * `check_in` (TIME, Nullable)
  * `check_out` (TIME, Nullable)
* **Foreign Key Relations**:
  * `teacher_id` ➔ `teachers.id` (ON DELETE CASCADE)
