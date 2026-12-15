-- 0009_dynamic_rbac_and_separated_auth.sql
-- Removes users & faculties, separates employees & students auth/profiles,
-- implements Dynamic RBAC (permissions, roles, role_permissions, employee_roles),
-- and separates employee_attendance & student_attendance.

-- 1. Create new attendance status enums
DO $$ BEGIN
  CREATE TYPE "public"."employee_attendance_status_enum" AS ENUM('PRESENT', 'ABSENT', 'LEAVE', 'LATE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "public"."student_attendance_status_enum" AS ENUM('PRESENT', 'ABSENT', 'LATE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Drop deprecated tables
DROP TABLE IF EXISTS "role_assignments" CASCADE;
DROP TABLE IF EXISTS "user_roles" CASCADE;
DROP TABLE IF EXISTS "attendance" CASCADE;
DROP TABLE IF EXISTS "users_refresh_tokens" CASCADE;
DROP TABLE IF EXISTS "role_permissions" CASCADE;
DROP TABLE IF EXISTS "permissions" CASCADE;
DROP TABLE IF EXISTS "roles" CASCADE;
DROP TABLE IF EXISTS "faculties" CASCADE;
DROP TYPE IF EXISTS "public"."rbac_role_enum" CASCADE;

-- 3. Remove school_id / faculty_id from departments (departments is top-level)
ALTER TABLE "departments" DROP COLUMN IF EXISTS "school_id";
ALTER TABLE "departments" DROP COLUMN IF EXISTS "faculty_id";

-- 4. Refactor employees & students (drop users FK, add direct auth/profile columns)
TRUNCATE TABLE "employees", "students" RESTART IDENTITY CASCADE;

ALTER TABLE "employees" DROP COLUMN IF EXISTS "user_id";
ALTER TABLE "employees" ALTER COLUMN "department_id" DROP NOT NULL;
ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "email" varchar(255) NOT NULL DEFAULT '';
ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "password_hash" varchar(255) NOT NULL DEFAULT '';
ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "name" varchar(150) NOT NULL DEFAULT '';
ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "phone" varchar(20);
ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "is_active" boolean DEFAULT true NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "employees_email_uq_idx" ON "employees" USING btree ("email");
CREATE UNIQUE INDEX IF NOT EXISTS "employees_email_lower_uq_idx" ON "employees" USING btree (lower("email"));
CREATE INDEX IF NOT EXISTS "employees_is_active_idx" ON "employees" USING btree ("is_active");

ALTER TABLE "students" DROP COLUMN IF EXISTS "user_id";
ALTER TABLE "students" DROP COLUMN IF EXISTS "blood_group";
ALTER TABLE "students" DROP COLUMN IF EXISTS "guardian_name";
ALTER TABLE "students" DROP COLUMN IF EXISTS "guardian_phone";
ALTER TABLE "students" ALTER COLUMN "date_of_birth" DROP NOT NULL;
ALTER TABLE "students" ALTER COLUMN "gender" DROP NOT NULL;
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "email" varchar(255) NOT NULL DEFAULT '';
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "password_hash" varchar(255) NOT NULL DEFAULT '';
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "name" varchar(150) NOT NULL DEFAULT '';
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "phone" varchar(20);
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "program_id" uuid NOT NULL REFERENCES "public"."programs"("id") ON DELETE restrict;
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "batch" varchar(50) NOT NULL DEFAULT '';
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "is_active" boolean DEFAULT true NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "students_email_uq_idx" ON "students" USING btree ("email");
CREATE UNIQUE INDEX IF NOT EXISTS "students_email_lower_uq_idx" ON "students" USING btree (lower("email"));
CREATE INDEX IF NOT EXISTS "students_program_id_idx" ON "students" USING btree ("program_id");
CREATE INDEX IF NOT EXISTS "students_batch_idx" ON "students" USING btree ("batch");
CREATE INDEX IF NOT EXISTS "students_is_active_idx" ON "students" USING btree ("is_active");

-- 5. Recreate users_refresh_tokens referencing employees / students
CREATE TABLE "users_refresh_tokens" (
  "id" uuid PRIMARY KEY NOT NULL,
  "employee_id" uuid REFERENCES "public"."employees"("id") ON DELETE cascade,
  "student_id" uuid REFERENCES "public"."students"("id") ON DELETE cascade,
  "refresh_token" varchar(500) NOT NULL,
  "access_token" varchar(1000),
  "ip_address" varchar(45),
  "user_agent" varchar(512),
  "expires_at" timestamp with time zone NOT NULL,
  "access_expires_at" timestamp with time zone,
  "revoked_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "users_refresh_tokens_owner_check" CHECK (("employee_id" IS NOT NULL AND "student_id" IS NULL) OR ("employee_id" IS NULL AND "student_id" IS NOT NULL))
);
CREATE UNIQUE INDEX "users_refresh_tokens_refresh_token_idx" ON "users_refresh_tokens" USING btree ("refresh_token");
CREATE UNIQUE INDEX "users_refresh_tokens_access_token_idx" ON "users_refresh_tokens" USING btree ("access_token");
CREATE INDEX "users_refresh_tokens_employee_id_idx" ON "users_refresh_tokens" USING btree ("employee_id");
CREATE INDEX "users_refresh_tokens_student_id_idx" ON "users_refresh_tokens" USING btree ("student_id");
CREATE INDEX "users_refresh_tokens_expires_at_idx" ON "users_refresh_tokens" USING btree ("expires_at");

-- 6. Create Dynamic RBAC tables
CREATE TABLE "permissions" (
  "id" uuid PRIMARY KEY NOT NULL,
  "key" varchar(100) NOT NULL,
  "description" text,
  "module" varchar(50) NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "permissions_key_uq_idx" ON "permissions" USING btree ("key");
CREATE INDEX "permissions_module_idx" ON "permissions" USING btree ("module");

CREATE TABLE "roles" (
  "id" uuid PRIMARY KEY NOT NULL,
  "name" varchar(100) NOT NULL,
  "description" text,
  "is_system" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "roles_name_uq_idx" ON "roles" USING btree ("name");

CREATE TABLE "role_permissions" (
  "role_id" uuid NOT NULL REFERENCES "public"."roles"("id") ON DELETE cascade,
  "permission_id" uuid NOT NULL REFERENCES "public"."permissions"("id") ON DELETE cascade,
  CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id", "permission_id")
);

CREATE TABLE "employee_roles" (
  "id" uuid PRIMARY KEY NOT NULL,
  "employee_id" uuid NOT NULL REFERENCES "public"."employees"("id") ON DELETE cascade,
  "role_id" uuid NOT NULL REFERENCES "public"."roles"("id") ON DELETE cascade,
  "department_id" uuid REFERENCES "public"."departments"("id") ON DELETE cascade,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "employee_roles_employee_id_idx" ON "employee_roles" USING btree ("employee_id");
CREATE INDEX "employee_roles_role_id_idx" ON "employee_roles" USING btree ("role_id");
CREATE INDEX "employee_roles_department_id_idx" ON "employee_roles" USING btree ("department_id");
CREATE UNIQUE INDEX "employee_roles_scope_uq_idx" ON "employee_roles" USING btree (
  "employee_id",
  "role_id",
  COALESCE("department_id", '00000000-0000-0000-0000-000000000000'::uuid)
);

-- 7. Create separated attendance tables
CREATE TABLE "employee_attendance" (
  "id" uuid PRIMARY KEY NOT NULL,
  "employee_id" uuid NOT NULL REFERENCES "public"."employees"("id") ON DELETE restrict,
  "date" date NOT NULL,
  "check_in" time,
  "check_out" time,
  "status" "employee_attendance_status_enum" NOT NULL,
  "remarks" varchar(255),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "deleted_at" timestamp with time zone
);
CREATE UNIQUE INDEX "employee_attendance_emp_date_uq_idx" ON "employee_attendance" USING btree ("employee_id", "date");
CREATE INDEX "employee_attendance_date_status_idx" ON "employee_attendance" USING btree ("date", "status");

CREATE TABLE "student_attendance" (
  "id" uuid PRIMARY KEY NOT NULL,
  "student_id" uuid NOT NULL REFERENCES "public"."students"("id") ON DELETE restrict,
  "course_id" uuid NOT NULL REFERENCES "public"."courses"("id") ON DELETE cascade,
  "date" date NOT NULL,
  "status" "student_attendance_status_enum" NOT NULL,
  "marked_by_employee_id" uuid REFERENCES "public"."employees"("id") ON DELETE set null,
  "remarks" varchar(255),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "deleted_at" timestamp with time zone
);
CREATE UNIQUE INDEX "student_attendance_stu_course_date_uq_idx" ON "student_attendance" USING btree ("student_id", "course_id", "date");
CREATE INDEX "student_attendance_course_date_idx" ON "student_attendance" USING btree ("course_id", "date");
CREATE INDEX "student_attendance_date_status_idx" ON "student_attendance" USING btree ("date", "status");

-- 8. Drop users table last
DROP TABLE IF EXISTS "users" CASCADE;
