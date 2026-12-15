-- 0007_faculties_and_role_assignments.sql
-- Adds university faculties hierarchy and department/faculty/program-scoped role_assignments table.

CREATE TYPE "public"."rbac_role_enum" AS ENUM(
  'SUPER_ADMIN',
  'REGISTRAR',
  'EXAM_CONTROLLER',
  'ACCOUNTS',
  'DEAN',
  'HOD',
  'COORDINATOR',
  'FACULTY',
  'STUDENT'
);

CREATE TABLE IF NOT EXISTS "faculties" (
  "id" uuid PRIMARY KEY NOT NULL,
  "name" varchar(150) NOT NULL,
  "code" varchar(20) NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "faculties_name_uq_idx" ON "faculties" USING btree ("name");
CREATE UNIQUE INDEX IF NOT EXISTS "faculties_code_uq_idx" ON "faculties" USING btree ("code");

ALTER TABLE "departments" ADD COLUMN IF NOT EXISTS "faculty_id" uuid REFERENCES "public"."faculties"("id") ON DELETE set null;
CREATE INDEX IF NOT EXISTS "departments_faculty_id_idx" ON "departments" USING btree ("faculty_id");

CREATE TABLE IF NOT EXISTS "role_assignments" (
  "id" uuid PRIMARY KEY NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
  "role" "rbac_role_enum" NOT NULL,
  "faculty_id" uuid REFERENCES "public"."faculties"("id") ON DELETE cascade,
  "department_id" uuid REFERENCES "public"."departments"("id") ON DELETE cascade,
  "program_id" uuid REFERENCES "public"."programs"("id") ON DELETE cascade,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "role_assignments_user_role_idx" ON "role_assignments" USING btree ("user_id", "role");
CREATE INDEX IF NOT EXISTS "role_assignments_department_id_idx" ON "role_assignments" USING btree ("department_id");
CREATE INDEX IF NOT EXISTS "role_assignments_faculty_id_idx" ON "role_assignments" USING btree ("faculty_id");
CREATE INDEX IF NOT EXISTS "role_assignments_program_id_idx" ON "role_assignments" USING btree ("program_id");
CREATE UNIQUE INDEX IF NOT EXISTS "role_assignments_scope_uq_idx" ON "role_assignments" USING btree (
  "user_id",
  "role",
  COALESCE("faculty_id", '00000000-0000-0000-0000-000000000000'::uuid),
  COALESCE("department_id", '00000000-0000-0000-0000-000000000000'::uuid),
  COALESCE("program_id", '00000000-0000-0000-0000-000000000000'::uuid)
);
