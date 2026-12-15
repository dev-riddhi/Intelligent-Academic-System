# Database Schema Documentation

This document describes the PostgreSQL database schema for the **Intelligent Academic System** backend (`backend/src/db/schema/`), managed with **Drizzle ORM**. All primary keys use time-ordered **UUIDv7** (`primaryUuid()`) for B-tree index locality, and all timestamps are stored with time zones (`TIMESTAMPTZ`).

---

## 1. Separated Employee/Student Auth & Dynamic RBAC Module

`users`, `faculties`, and `users_refresh_tokens` have been removed. Authentication and profile data live directly on `employees` and `students`, with separate session token tables and dynamic RBAC for internal staff.

```mermaid
erDiagram
    employees ||--o{ employee_refresh_tokens : owns
    employees ||--o{ employee_roles : assigned
    roles ||--o{ employee_roles : granted
    roles ||--o{ role_permissions : has
    permissions ||--o{ role_permissions : mapped
    departments ||--o{ employee_roles : scopes
    students ||--o{ student_refresh_tokens : owns
```

### `employees`
Internal staff, faculty, and administrators (`src/db/schema/table/employee.ts`).
* **Key Columns**: `id` (UUIDv7 PK), `email` (VARCHAR 255, Unique + `lower(email)`), `password_hash`, `name`, `phone`, `employee_code` (Unique), `department_id` (`-> departments.id`, nullable), `designation`, `joining_date`, `employment_type`, `is_faculty`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

### `students`
Student-only accounts (`src/db/schema/table/student.ts`).
* **Key Columns**: `id` (UUIDv7 PK), `email` (VARCHAR 255, Unique + `lower(email)`), `password_hash`, `name`, `phone`, `student_code` (Unique), `roll_number` (Unique), `program_id` (`-> programs.id`, `ON DELETE RESTRICT`), `batch`, `date_of_birth`, `gender`, `address`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

### `employee_refresh_tokens` & `student_refresh_tokens`
Separate hashed JWT session tables (`src/db/schema/table/employee-refresh-token.ts`, `student-refresh-token.ts`).
* **Key Columns**: `id` (UUIDv7 PK), `employee_id` (`-> employees.id`, `ON DELETE CASCADE`) or `student_id` (`-> students.id`, `ON DELETE CASCADE`), `refresh_token` (Unique), `access_token` (Unique, nullable), `ip_address`, `user_agent`, `expires_at`, `access_expires_at`, `revoked_at`, `created_at`, `updated_at`.

### Dynamic RBAC (`permissions`, `roles`, `role_permissions`, `employee_roles`)
* **`permissions`**: `id`, `key` (Unique, e.g. `routine:create`, `routine:approve`), `description`, `module`, timestamps.
* **`roles`**: `id`, `name` (Unique, dynamic names like `"CSE Head"`), `description`, `is_system`, timestamps.
* **`role_permissions`**: Composite PK `(role_id, permission_id)`.
* **`employee_roles`**: `id`, `employee_id` (`-> employees.id`), `role_id` (`-> roles.id`), `department_id` (`-> departments.id`, nullable; `NULL` = global, non-null = department-scoped), unique on `(employee_id, role_id, COALESCE(department_id, zero_uuid))`.

### Separated Attendance (`employee_attendance`, `student_attendance`)
* **`employee_attendance`**: `id`, `employee_id`, `date`, `check_in`, `check_out`, `status` (`PRESENT | ABSENT | LEAVE | LATE`), `remarks`, timestamps, `deleted_at`.
* **`student_attendance`**: `id`, `student_id`, `course_id`, `date`, `status` (`PRESENT | ABSENT | LATE`), `marked_by_employee_id` (`-> employees.id`), `remarks`, timestamps, `deleted_at`.

---

## 2. Academic Structure Module

Models departments, degree programs, academic years, semesters, batches/sections, classes, courses, subjects, and curriculums.

```mermaid
erDiagram
    departments ||--o{ programs : offers
    departments ||--o{ subjects : owns
    departments ||--o{ courses : contains
    departments ||--o{ employees : employs
    programs ||--o{ batches : has
    programs ||--o{ classes : defines
    programs ||--o{ curriculums : structures
    academic_years ||--o{ batches : aligns
    academic_years ||--o{ classes : schedules
    academic_years ||--o{ curriculums : versions
    batches ||--o{ sections : divides
    sections ||--o{ classes : links
    semesters ||--o{ classes : links
    curriculums ||--o{ curriculum_subjects : contains
    subjects ||--o{ curriculum_subjects : mapped_in
    semesters ||--o{ curriculum_subjects : placed_in
    subjects ||--o{ subject_prerequisites : requires
```

### `departments`
* **Columns**: `id` (PK), `school_id` (`-> schools.id`, `SET NULL`, nullable), `name` (Unique), `code` (Unique), `description`, `created_at`, `updated_at`.

### `schools`
* **Columns**: `id` (PK), `name` (Unique), `code` (Unique), `description`, `created_at`, `updated_at` (groups departments under a Dean).

### `roles`, `permissions`, `role_permissions`, `user_roles`
* **`roles`**: `id` (PK), `name` (Unique), `description`, `is_system`.
* **`permissions`**: `id` (PK), `code` (Unique), `description`.
* **`role_permissions`**: Composite PK `(role_id, permission_id)`.
* **`user_roles`**: `id` (PK), `user_id`, `role_id`, optional scopes (`school_id`, `department_id`, `program_id`, `batch_id`, `academic_year_id`), `valid_from`, `valid_to`, `is_active`. `CHECK (valid_to IS NULL OR valid_to > valid_from)`.

### `programs`
* **Columns**: `id` (PK), `department_id` (`-> departments.id`, `RESTRICT`), `name` (Unique), `code` (Unique), `duration_years`, `total_fee` (NUMERIC 12,2), `semester_fee` (NUMERIC 10,2), `description`, `created_at`, `updated_at`, `deleted_at`.
* **Constraints**: `CHECK (duration_years > 0 AND total_fee >= 0 AND semester_fee >= 0)`.

### `academic_years`
* **Columns**: `id` (PK), `name` (Unique), `start_date`, `end_date`, `is_current` (BOOLEAN), `created_at`, `updated_at`.
* **Constraints**: `CHECK (end_date > start_date)`, partial unique index on `is_current` (`WHERE is_current = true`) ensuring at most one current academic year.

### `semesters`
* **Columns**: `id` (PK), `name` (Unique), `number` (INTEGER, Unique), `created_at`, `updated_at`.

### `batches` & `sections`
* **`batches`**: `id` (PK), `name`, `program_id` (`-> programs.id`, `RESTRICT`), `academic_year_id` (`-> academic_years.id`, `RESTRICT`). Unique on `(program_id, academic_year_id, name)`.
* **`sections`**: `id` (PK), `name`, `batch_id` (`-> batches.id`, `CASCADE`). Unique on `(batch_id, name)`.

### `classes`
* **Columns**: `id` (PK), `program_id` (`-> programs.id`, `CASCADE`), `academic_year_id` (`-> academic_years.id`, `RESTRICT`), `semester_id` (`-> semesters.id`, `RESTRICT`, nullable), `section_id` (`-> sections.id`, `SET NULL`, nullable), `name`, `semester` (INTEGER), `section` (VARCHAR 10), `created_at`, `updated_at`.
* **Constraints**: Unique on `(program_id, academic_year_id, semester, section)`.

### `courses` & `subjects` & `subject_prerequisites`
* **`courses`**: `id` (PK), `name`, `code` (Unique), `credits` (`CHECK credits > 0`), `department_id` (`RESTRICT`), `program_id` (`RESTRICT`).
* **`subjects`**: `id` (PK), `department_id` (`RESTRICT`), `name`, `code` (Unique), `credits` (`CHECK credits > 0`), `subject_type` (`subject_type_enum`: `THEORY | PRACTICAL | LAB | PROJECT`), `deleted_at`.
* **`subject_prerequisites`**: Composite PK `(subject_id, prerequisite_id)` (`-> subjects.id`, `CASCADE`), `CHECK (subject_id <> prerequisite_id)`.

### `curriculums` & `curriculum_subjects`
* **`curriculums`**: `id` (PK), `name`, `program_id` (`RESTRICT`), `academic_year_id` (`RESTRICT`). Unique on `(program_id, academic_year_id, name)`.
* **`curriculum_subjects`**: Composite PK `(curriculum_id, subject_id, semester_id)`.

---

## 3. Faculty & Timetabling Module

### `employees`
* **Columns**: `id` (PK), `user_id` (`-> users.id`, `CASCADE`, Unique), `employee_code` (Unique), `department_id` (`-> departments.id`, `RESTRICT`), `designation`, `joining_date`, `employment_type` (`employment_type_enum`), `is_faculty` (BOOLEAN), `created_at`, `updated_at`, `deleted_at`.

### `faculty_assignments`
* **Columns**: `id` (PK), `employee_id`, `subject_id`, `class_id`, `academic_year_id`, `assignment_role` (`assignment_role_enum`: `PRIMARY_FACULTY | CO_FACULTY | TA | LAB_INSTRUCTOR`), `is_primary`.
* **Constraints**: Unique on `(employee_id, subject_id, class_id, academic_year_id)`.

### `rooms` & `timetables` (Class Routine)
* **`rooms`**: `id` (PK), `building`, `room_number`, `capacity` (`CHECK capacity > 0`), `room_type` (`room_type_enum`: `CLASSROOM | LAB | EXAM_HALL | AUDITORIUM`), `is_available`. Unique on `(building, room_number)`.
* **`timetables`**: `id` (PK), `class_id`, `subject_id`, `faculty_id`, `academic_year_id`, `room_id` (`-> rooms.id`, `SET NULL`, nullable), `day_of_week` (`day_of_week_enum`), `start_time`, `end_time`, `room_number`, `status` (`routine_status_enum`: `DRAFT | PENDING_HOD_APPROVAL | APPROVED | REJECTED`), `created_by`, `approved_by` (`HoD`), `approved_at`.
* **Constraints & Indexes**: `CHECK (end_time > start_time)`. Indexes on `(class_id, day_of_week)`, `(faculty_id)`, `(subject_id)`, `(room_id)`, `(status)`, and `(academic_year_id, faculty_id, day_of_week)`.

---

## 4. Student, Attendance, Examination & Fee Modules

```mermaid
erDiagram
    students ||--o{ student_enrollments : enrolls
    students ||--o{ student_guardians : has
    students ||--o{ student_documents : uploads
    students ||--o{ attendance : records
    students ||--o{ exam_results : earns
    students ||--o{ fee_payments : pays
    exams ||--o{ exam_results : produces
```

### `students`, `student_guardians`, `student_documents`
* **`students`**: `id` (PK), `user_id` (`-> users.id`, `CASCADE`, Unique), `student_code` (Unique), `roll_number` (Unique), `date_of_birth`, `gender` (`gender_enum`), `blood_group`, `guardian_name`, `guardian_phone`, `address`, `created_at`, `updated_at`, `deleted_at`.
* **`student_guardians`**: `id` (PK), `student_id` (`-> students.id`, `CASCADE`), normalized fields (`full_name`, `relationship`, `phone`, `email`, `is_primary`), legacy fields (`mother_name`, `father_name`, `mother_phone`, `father_phone`), `occupation`.
* **`student_documents`**: `id` (PK), `student_id` (`-> students.id`, `CASCADE`), `document_name`, `document_type`, `file_path`, `uploaded_at`.

### `student_enrollments`
* **Columns**: `id` (PK), `student_id` (`-> students.id`, `RESTRICT`), `program_id` (`RESTRICT`), `academic_year_id` (`RESTRICT`), `semester_id` (`-> semesters.id`, `RESTRICT`, nullable), `class_id` (`-> classes.id`, `SET NULL`, nullable), `enrollment_date`, `status` (`enrollment_status_enum`).
* **Constraints**: Partial unique indexes on `(student_id, program_id, academic_year_id, semester_id) WHERE semester_id IS NOT NULL` and `(student_id, program_id, academic_year_id) WHERE semester_id IS NULL`.

### `attendance`
* **Columns**: `id` (PK), `student_id` (`-> students.id`, `RESTRICT`), `class_id` (`CASCADE`), `subject_id` (`CASCADE`), `timetable_id` (`-> timetables.id`, `SET NULL`, nullable), `marked_by` (`-> users.id`, `SET NULL`, nullable), `date`, `status` (`attendance_status_enum`), `remarks`, `deleted_at`.
* **Constraints & Indexes**: Partial unique indexes on `(student_id, subject_id, date, timetable_id) WHERE timetable_id IS NOT NULL` and `(student_id, subject_id, date) WHERE timetable_id IS NULL` (prevents duplicate rows when `timetable_id` is `NULL`). Composite indexes on `(date, status)` and `(subject_id, date)`.

### `exams`, `exam_question_papers`, `exam_moderation_committees`, `exam_schedules`, `exam_results`
* **`exams`**: `id` (PK), `subject_id` (`CASCADE`), `academic_year_id` (`RESTRICT`), `name`, `exam_type` (`exam_type_enum`), `date`, `total_marks`, `passing_marks`, `status` (`exam_status_enum`: `DRAFT | SCHEDULED | MARKS_SUBMITTED | COE_VERIFIED | PUBLISHED`), `published_by` (`CoE`), `published_at`, `deleted_at`. `CHECK (total_marks > 0 AND passing_marks >= 0 AND passing_marks <= total_marks)`.
* **`exam_question_papers`**: `id` (PK), `exam_id`, `subject_id`, `submitted_by` (`employees.id`), `version` (`CHECK version > 0`), `file_path`, `content_hash`, `status` (`question_paper_status_enum`), `moderated_by`, `moderated_at`, `moderation_remarks`, `coe_approved_by`, `coe_approved_at`. Unique on `(exam_id, version)`.
* **`exam_moderation_committees`**: `id` (PK), `department_id`, `academic_year_id`, `exam_id` (nullable), `employee_id` (nullable), `external_name`, `external_email`, `external_institution`, `role` (`moderator_role_enum`). `CHECK (employee_id IS NOT NULL OR external_name IS NOT NULL)`.
* **`exam_schedules`**: `id` (PK), `exam_id`, `class_id`, `room_id`, `invigilator_id`, `created_by` (`CoE`), `exam_date`, `start_time`, `end_time`, `status` (`exam_schedule_status_enum`). `CHECK (end_time > start_time)`.
* **`exam_results`**: `id` (PK), `exam_id` (`-> exams.id`, `RESTRICT`), `student_id` (`-> students.id`, `RESTRICT`), `graded_by` (`-> users.id`, `SET NULL`, nullable), `marks_obtained` (`CHECK marks_obtained >= 0`), `grade`, `remarks`, `is_absent`, `deleted_at`. Unique on `(exam_id, student_id)`.

### `student_course_registrations`, `fee_invoices`, `fee_payments`, `exam_admit_cards`
* **`student_course_registrations`**: `id` (PK), `enrollment_id`, `subject_id`, `status` (`course_registration_status_enum`), `approved_by`, `approved_at`, `remarks`. Unique on `(enrollment_id, subject_id)`.
* **`fee_invoices`**: `id` (PK), `student_id`, `academic_year_id`, `semester_id`, `invoice_number` (Unique), `gross_amount`, `scholarship_waiver`, `net_amount`, `due_date`, `status` (`invoice_status_enum`), `issued_by`, `deleted_at`.
* **`fee_payments`**: `id` (PK), `student_id` (`-> students.id`, `RESTRICT`), `invoice_id` (`-> fee_invoices.id`, `SET NULL`, nullable), `academic_year_id` (`-> academic_years.id`, `RESTRICT`, nullable), `semester_id` (`-> semesters.id`, `RESTRICT`, nullable), `transaction_id` (Unique), `amount` (`CHECK amount > 0`), `semester`, `due_date`, `payment_date`, `payment_method` (`payment_method_enum`), `status` (`payment_status_enum`), `remarks`, `deleted_at`.
* **`exam_admit_cards`**: `id` (PK), `student_id`, `academic_year_id`, `semester_id`, `admit_number` (Unique), `finance_cleared`, `library_cleared`, `attendance_cleared`, `is_issued`, `issued_by`, `issued_at`. Unique on `(student_id, academic_year_id, semester_id)`.

### `library_books` & `library_borrowings`
* **`library_books`**: `id` (PK), `isbn` (Unique), `title`, `author`, `category`, `total_copies`, `available_copies`.
* **`library_borrowings`**: `id` (PK), `book_id`, `borrower_user_id`, `issued_by`, `borrowed_at`, `due_at`, `returned_at`, `fine_amount`.

### `notifications`
* **Columns**: `id` (PK), `user_id` (`-> users.id`, `CASCADE`, nullable), `student_id` (`-> students.id`, `CASCADE`, nullable), `employee_id` (`-> employees.id`, `CASCADE`, nullable), `title`, `message`, `type` (`notification_type_enum`), `is_read`, `read_at`.
* **Constraints & Indexes**: `CHECK (user_id IS NOT NULL OR student_id IS NOT NULL OR employee_id IS NOT NULL)`, `CHECK (is_read = false OR read_at IS NOT NULL)`. Composite indexes `(user_id, is_read, created_at)`, `(student_id, is_read, created_at)`, `(employee_id, is_read, created_at)`.
