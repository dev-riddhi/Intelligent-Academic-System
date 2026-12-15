-- 0006_university_governance_schema.sql
-- Adds private university governance, scoped RBAC, question moderation,
-- split class/exam routines, course registration, fee invoices, admit cards, and library tables.

-- 1. Expand role_type_enum and create new workflow enums
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'VC';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'PRO_VC';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'REGISTRAR';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'COE';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'DEAN';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'HOD';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'PROGRAM_COORDINATOR';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'LIBRARIAN';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'TA_LAB_INSTRUCTOR';
ALTER TYPE "public"."role_type_enum" ADD VALUE IF NOT EXISTS 'EXTERNAL_EXAMINER';

CREATE TYPE "public"."assignment_role_enum" AS ENUM('PRIMARY_FACULTY', 'CO_FACULTY', 'TA', 'LAB_INSTRUCTOR');
CREATE TYPE "public"."routine_status_enum" AS ENUM('DRAFT', 'PENDING_HOD_APPROVAL', 'APPROVED', 'REJECTED');
CREATE TYPE "public"."question_paper_status_enum" AS ENUM('DRAFT', 'SUBMITTED_FOR_MODERATION', 'REVISION_REQUESTED', 'MODERATED', 'COE_APPROVED', 'PUBLISHED');
CREATE TYPE "public"."exam_status_enum" AS ENUM('DRAFT', 'SCHEDULED', 'MARKS_SUBMITTED', 'COE_VERIFIED', 'PUBLISHED');
CREATE TYPE "public"."exam_schedule_status_enum" AS ENUM('DRAFT', 'PUBLISHED', 'CANCELLED');
CREATE TYPE "public"."room_type_enum" AS ENUM('CLASSROOM', 'LAB', 'EXAM_HALL', 'AUDITORIUM');
CREATE TYPE "public"."course_registration_status_enum" AS ENUM('ADVISOR_PENDING', 'ADVISOR_APPROVED', 'REGISTERED', 'DROPPED', 'CREDIT_TRANSFERRED');
CREATE TYPE "public"."moderator_role_enum" AS ENUM('INTERNAL_MODERATOR', 'EXTERNAL_EXAMINER');
CREATE TYPE "public"."invoice_status_enum" AS ENUM('UNPAID', 'PARTIALLY_PAID', 'PAID', 'WAIVED', 'CANCELLED');

-- 2. Create new governance & academic operations tables
CREATE TABLE IF NOT EXISTS "schools" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" varchar(150) NOT NULL,
	"code" varchar(20) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "schools_name_idx" ON "schools" USING btree ("name");
CREATE UNIQUE INDEX IF NOT EXISTS "schools_code_idx" ON "schools" USING btree ("code");

CREATE TABLE IF NOT EXISTS "roles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" text,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "roles_name_uq_idx" ON "roles" USING btree ("name");

CREATE TABLE IF NOT EXISTS "permissions" (
	"id" uuid PRIMARY KEY NOT NULL,
	"code" varchar(100) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "permissions_code_uq_idx" ON "permissions" USING btree ("code");

CREATE TABLE IF NOT EXISTS "role_permissions" (
	"role_id" uuid NOT NULL REFERENCES "public"."roles"("id") ON DELETE cascade,
	"permission_id" uuid NOT NULL REFERENCES "public"."permissions"("id") ON DELETE cascade,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);

CREATE TABLE IF NOT EXISTS "user_roles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
	"role_id" uuid NOT NULL REFERENCES "public"."roles"("id") ON DELETE cascade,
	"school_id" uuid REFERENCES "public"."schools"("id") ON DELETE cascade,
	"department_id" uuid REFERENCES "public"."departments"("id") ON DELETE cascade,
	"program_id" uuid REFERENCES "public"."programs"("id") ON DELETE cascade,
	"batch_id" uuid REFERENCES "public"."batches"("id") ON DELETE cascade,
	"academic_year_id" uuid REFERENCES "public"."academic_years"("id") ON DELETE restrict,
	"valid_from" timestamp with time zone DEFAULT now() NOT NULL,
	"valid_to" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_roles_validity_check" CHECK ("valid_to" IS NULL OR "valid_to" > "valid_from")
);
CREATE INDEX IF NOT EXISTS "user_roles_user_id_idx" ON "user_roles" USING btree ("user_id");
CREATE INDEX IF NOT EXISTS "user_roles_role_id_idx" ON "user_roles" USING btree ("role_id");
CREATE INDEX IF NOT EXISTS "user_roles_department_id_idx" ON "user_roles" USING btree ("department_id");
CREATE INDEX IF NOT EXISTS "user_roles_school_id_idx" ON "user_roles" USING btree ("school_id");

CREATE TABLE IF NOT EXISTS "rooms" (
	"id" uuid PRIMARY KEY NOT NULL,
	"building" varchar(100) NOT NULL,
	"room_number" varchar(50) NOT NULL,
	"capacity" integer NOT NULL,
	"room_type" "room_type_enum" DEFAULT 'CLASSROOM' NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rooms_capacity_positive_check" CHECK ("capacity" > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS "rooms_building_number_uq_idx" ON "rooms" USING btree ("building","room_number");
CREATE INDEX IF NOT EXISTS "rooms_type_idx" ON "rooms" USING btree ("room_type");

CREATE TABLE IF NOT EXISTS "exam_question_papers" (
	"id" uuid PRIMARY KEY NOT NULL,
	"exam_id" uuid NOT NULL REFERENCES "public"."exams"("id") ON DELETE cascade,
	"subject_id" uuid NOT NULL REFERENCES "public"."subjects"("id") ON DELETE restrict,
	"submitted_by" uuid NOT NULL REFERENCES "public"."employees"("id") ON DELETE restrict,
	"version" integer DEFAULT 1 NOT NULL,
	"file_path" varchar(512) NOT NULL,
	"content_hash" varchar(128),
	"status" "question_paper_status_enum" DEFAULT 'DRAFT' NOT NULL,
	"moderated_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"moderated_at" timestamp with time zone,
	"moderation_remarks" text,
	"coe_approved_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"coe_approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exam_question_papers_version_positive_check" CHECK ("version" > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS "exam_question_papers_exam_version_uq_idx" ON "exam_question_papers" USING btree ("exam_id","version");
CREATE INDEX IF NOT EXISTS "exam_question_papers_exam_id_idx" ON "exam_question_papers" USING btree ("exam_id");
CREATE INDEX IF NOT EXISTS "exam_question_papers_status_idx" ON "exam_question_papers" USING btree ("status");

CREATE TABLE IF NOT EXISTS "exam_moderation_committees" (
	"id" uuid PRIMARY KEY NOT NULL,
	"department_id" uuid NOT NULL REFERENCES "public"."departments"("id") ON DELETE cascade,
	"academic_year_id" uuid NOT NULL REFERENCES "public"."academic_years"("id") ON DELETE restrict,
	"exam_id" uuid REFERENCES "public"."exams"("id") ON DELETE cascade,
	"employee_id" uuid REFERENCES "public"."employees"("id") ON DELETE cascade,
	"external_name" varchar(150),
	"external_email" varchar(255),
	"external_institution" varchar(150),
	"role" "moderator_role_enum" DEFAULT 'INTERNAL_MODERATOR' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exam_mod_committees_member_check" CHECK ("employee_id" IS NOT NULL OR "external_name" IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS "exam_mod_committees_dept_year_idx" ON "exam_moderation_committees" USING btree ("department_id","academic_year_id");
CREATE INDEX IF NOT EXISTS "exam_mod_committees_exam_id_idx" ON "exam_moderation_committees" USING btree ("exam_id");

CREATE TABLE IF NOT EXISTS "exam_schedules" (
	"id" uuid PRIMARY KEY NOT NULL,
	"exam_id" uuid NOT NULL REFERENCES "public"."exams"("id") ON DELETE cascade,
	"class_id" uuid REFERENCES "public"."classes"("id") ON DELETE set null,
	"room_id" uuid REFERENCES "public"."rooms"("id") ON DELETE set null,
	"invigilator_id" uuid REFERENCES "public"."employees"("id") ON DELETE set null,
	"created_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"exam_date" date NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"status" "exam_schedule_status_enum" DEFAULT 'DRAFT' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exam_schedules_time_order_check" CHECK ("end_time" > "start_time")
);
CREATE INDEX IF NOT EXISTS "exam_schedules_exam_id_idx" ON "exam_schedules" USING btree ("exam_id");
CREATE INDEX IF NOT EXISTS "exam_schedules_date_room_idx" ON "exam_schedules" USING btree ("exam_date","room_id");
CREATE INDEX IF NOT EXISTS "exam_schedules_class_id_idx" ON "exam_schedules" USING btree ("class_id");

CREATE TABLE IF NOT EXISTS "student_course_registrations" (
	"id" uuid PRIMARY KEY NOT NULL,
	"enrollment_id" uuid NOT NULL REFERENCES "public"."student_enrollments"("id") ON DELETE cascade,
	"subject_id" uuid NOT NULL REFERENCES "public"."subjects"("id") ON DELETE restrict,
	"status" "course_registration_status_enum" DEFAULT 'ADVISOR_PENDING' NOT NULL,
	"approved_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"approved_at" timestamp with time zone,
	"remarks" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "student_course_reg_enroll_subj_uq_idx" ON "student_course_registrations" USING btree ("enrollment_id","subject_id");
CREATE INDEX IF NOT EXISTS "student_course_reg_subject_id_idx" ON "student_course_registrations" USING btree ("subject_id");
CREATE INDEX IF NOT EXISTS "student_course_reg_status_idx" ON "student_course_registrations" USING btree ("status");

CREATE TABLE IF NOT EXISTS "fee_invoices" (
	"id" uuid PRIMARY KEY NOT NULL,
	"student_id" uuid NOT NULL REFERENCES "public"."students"("id") ON DELETE restrict,
	"academic_year_id" uuid NOT NULL REFERENCES "public"."academic_years"("id") ON DELETE restrict,
	"semester_id" uuid REFERENCES "public"."semesters"("id") ON DELETE restrict,
	"invoice_number" varchar(64) NOT NULL,
	"gross_amount" numeric(12, 2) NOT NULL,
	"scholarship_waiver" numeric(12, 2) DEFAULT '0.00' NOT NULL,
	"net_amount" numeric(12, 2) NOT NULL,
	"due_date" date NOT NULL,
	"status" "invoice_status_enum" DEFAULT 'UNPAID' NOT NULL,
	"issued_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"remarks" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "fee_invoices_amounts_check" CHECK ("gross_amount" >= 0 AND "scholarship_waiver" >= 0 AND "net_amount" >= 0 AND "scholarship_waiver" <= "gross_amount")
);
CREATE UNIQUE INDEX IF NOT EXISTS "fee_invoices_number_uq_idx" ON "fee_invoices" USING btree ("invoice_number");
CREATE INDEX IF NOT EXISTS "fee_invoices_student_status_idx" ON "fee_invoices" USING btree ("student_id","status");
CREATE INDEX IF NOT EXISTS "fee_invoices_due_date_idx" ON "fee_invoices" USING btree ("due_date");

CREATE TABLE IF NOT EXISTS "exam_admit_cards" (
	"id" uuid PRIMARY KEY NOT NULL,
	"student_id" uuid NOT NULL REFERENCES "public"."students"("id") ON DELETE restrict,
	"academic_year_id" uuid NOT NULL REFERENCES "public"."academic_years"("id") ON DELETE restrict,
	"semester_id" uuid NOT NULL REFERENCES "public"."semesters"("id") ON DELETE restrict,
	"admit_number" varchar(64) NOT NULL,
	"finance_cleared" boolean DEFAULT false NOT NULL,
	"library_cleared" boolean DEFAULT true NOT NULL,
	"attendance_cleared" boolean DEFAULT true NOT NULL,
	"is_issued" boolean DEFAULT false NOT NULL,
	"issued_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"issued_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "exam_admit_cards_number_uq_idx" ON "exam_admit_cards" USING btree ("admit_number");
CREATE UNIQUE INDEX IF NOT EXISTS "exam_admit_cards_student_yr_sem_uq_idx" ON "exam_admit_cards" USING btree ("student_id","academic_year_id","semester_id");
CREATE INDEX IF NOT EXISTS "exam_admit_cards_issued_idx" ON "exam_admit_cards" USING btree ("is_issued");

CREATE TABLE IF NOT EXISTS "library_books" (
	"id" uuid PRIMARY KEY NOT NULL,
	"isbn" varchar(32) NOT NULL,
	"title" varchar(255) NOT NULL,
	"author" varchar(150) NOT NULL,
	"category" varchar(100),
	"total_copies" integer DEFAULT 1 NOT NULL,
	"available_copies" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "library_books_copies_check" CHECK ("total_copies" >= 0 AND "available_copies" >= 0 AND "available_copies" <= "total_copies")
);
CREATE UNIQUE INDEX IF NOT EXISTS "library_books_isbn_uq_idx" ON "library_books" USING btree ("isbn");
CREATE INDEX IF NOT EXISTS "library_books_title_idx" ON "library_books" USING btree ("title");

CREATE TABLE IF NOT EXISTS "library_borrowings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL REFERENCES "public"."library_books"("id") ON DELETE restrict,
	"borrower_user_id" uuid NOT NULL REFERENCES "public"."users"("id") ON DELETE restrict,
	"issued_by" uuid REFERENCES "public"."users"("id") ON DELETE set null,
	"borrowed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"due_at" timestamp with time zone NOT NULL,
	"returned_at" timestamp with time zone,
	"fine_amount" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "library_borrowings_fine_check" CHECK ("fine_amount" >= 0),
	CONSTRAINT "library_borrowings_due_check" CHECK ("due_at" > "borrowed_at")
);
CREATE INDEX IF NOT EXISTS "library_borrowings_book_id_idx" ON "library_borrowings" USING btree ("book_id");
CREATE INDEX IF NOT EXISTS "library_borrowings_borrower_idx" ON "library_borrowings" USING btree ("borrower_user_id");
CREATE INDEX IF NOT EXISTS "library_borrowings_due_at_idx" ON "library_borrowings" USING btree ("due_at");

-- 3. Update existing tables
ALTER TABLE "departments" ADD COLUMN IF NOT EXISTS "school_id" uuid REFERENCES "public"."schools"("id") ON DELETE set null;
CREATE INDEX IF NOT EXISTS "departments_school_id_idx" ON "departments" USING btree ("school_id");

ALTER TABLE "faculty_assignments" ADD COLUMN IF NOT EXISTS "assignment_role" "assignment_role_enum" DEFAULT 'PRIMARY_FACULTY' NOT NULL;

ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "room_id" uuid REFERENCES "public"."rooms"("id") ON DELETE set null;
ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "status" "routine_status_enum" DEFAULT 'DRAFT' NOT NULL;
ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "created_by" uuid REFERENCES "public"."users"("id") ON DELETE set null;
ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "approved_by" uuid REFERENCES "public"."users"("id") ON DELETE set null;
ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "approved_at" timestamp with time zone;
CREATE INDEX IF NOT EXISTS "timetables_room_id_idx" ON "timetables" USING btree ("room_id");
CREATE INDEX IF NOT EXISTS "timetables_status_idx" ON "timetables" USING btree ("status");

ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "status" "exam_status_enum" DEFAULT 'DRAFT' NOT NULL;
ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "published_by" uuid REFERENCES "public"."users"("id") ON DELETE set null;
ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "published_at" timestamp with time zone;
CREATE INDEX IF NOT EXISTS "exams_status_idx" ON "exams" USING btree ("status");

ALTER TABLE "fee_payments" ADD COLUMN IF NOT EXISTS "invoice_id" uuid REFERENCES "public"."fee_invoices"("id") ON DELETE set null;
