-- 0005_schema_improvements.sql
-- Applies critical data integrity, structural, security, and indexing improvements.

-- 1. Drop and recreate FK constraints with ON DELETE RESTRICT for academic/financial history
ALTER TABLE "attendance" DROP CONSTRAINT IF EXISTS "attendance_student_id_students_id_fk";
ALTER TABLE "exam_results" DROP CONSTRAINT IF EXISTS "exam_results_exam_id_exams_id_fk";
ALTER TABLE "exam_results" DROP CONSTRAINT IF EXISTS "exam_results_student_id_students_id_fk";
ALTER TABLE "fee_payments" DROP CONSTRAINT IF EXISTS "fee_payments_student_id_students_id_fk";
ALTER TABLE "student_enrollments" DROP CONSTRAINT IF EXISTS "student_enrollments_student_id_students_id_fk";

-- 2. Drop old indexes that are replaced by partial or composite indexes
DROP INDEX IF EXISTS "notifications_employee_read_idx";
DROP INDEX IF EXISTS "notifications_student_read_idx";
DROP INDEX IF EXISTS "student_enrollments_uq_idx";
DROP INDEX IF EXISTS "attendance_student_subject_date_idx";

-- 3. Add new columns (soft deletes, audit columns, structural FKs, session metadata, normalized guardian fields)
ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "classes" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
ALTER TABLE "classes" ADD COLUMN IF NOT EXISTS "section_id" uuid;
ALTER TABLE "programs" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "marked_by" uuid;
ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "subjects" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "exam_results" ADD COLUMN IF NOT EXISTS "graded_by" uuid;
ALTER TABLE "exam_results" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "user_id" uuid;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "users_refresh_tokens" ADD COLUMN IF NOT EXISTS "ip_address" varchar(45);
ALTER TABLE "users_refresh_tokens" ADD COLUMN IF NOT EXISTS "user_agent" varchar(512);
ALTER TABLE "fee_payments" ADD COLUMN IF NOT EXISTS "academic_year_id" uuid;
ALTER TABLE "fee_payments" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
ALTER TABLE "fee_payments" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp with time zone;
ALTER TABLE "student_enrollments" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
ALTER TABLE "student_guardians" ADD COLUMN IF NOT EXISTS "full_name" varchar(100);
ALTER TABLE "student_guardians" ADD COLUMN IF NOT EXISTS "relationship" varchar(50);
ALTER TABLE "student_guardians" ADD COLUMN IF NOT EXISTS "phone" varchar(20);
ALTER TABLE "student_guardians" ADD COLUMN IF NOT EXISTS "email" varchar(255);
ALTER TABLE "student_guardians" ADD COLUMN IF NOT EXISTS "is_primary" boolean DEFAULT false NOT NULL;

-- 4. Add foreign keys
ALTER TABLE "classes" ADD CONSTRAINT "classes_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "classes" ADD CONSTRAINT "classes_section_id_sections_id_fk" FOREIGN KEY ("section_id") REFERENCES "public"."sections"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_marked_by_users_id_fk" FOREIGN KEY ("marked_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_graded_by_users_id_fk" FOREIGN KEY ("graded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_exam_id_exams_id_fk" FOREIGN KEY ("exam_id") REFERENCES "public"."exams"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "fee_payments" ADD CONSTRAINT "fee_payments_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "fee_payments" ADD CONSTRAINT "fee_payments_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "fee_payments" ADD CONSTRAINT "fee_payments_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE restrict ON UPDATE no action;

-- 5. Create new unique, partial, and composite indexes
CREATE UNIQUE INDEX IF NOT EXISTS "curriculums_prog_yr_name_uq_idx" ON "curriculums" USING btree ("program_id","academic_year_id","name");
CREATE INDEX IF NOT EXISTS "exams_year_subject_idx" ON "exams" USING btree ("academic_year_id","subject_id");
CREATE UNIQUE INDEX IF NOT EXISTS "academic_years_single_current_idx" ON "academic_years" USING btree ("is_current") WHERE "academic_years"."is_current" = true;
CREATE INDEX IF NOT EXISTS "classes_semester_id_idx" ON "classes" USING btree ("semester_id");
CREATE INDEX IF NOT EXISTS "classes_section_id_idx" ON "classes" USING btree ("section_id");
CREATE UNIQUE INDEX IF NOT EXISTS "attendance_student_subject_date_idx" ON "attendance" USING btree ("student_id","subject_id","date","timetable_id") WHERE "attendance"."timetable_id" IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "attendance_student_subject_date_null_idx" ON "attendance" USING btree ("student_id","subject_id","date") WHERE "attendance"."timetable_id" IS NULL;
CREATE INDEX IF NOT EXISTS "attendance_subject_date_idx" ON "attendance" USING btree ("subject_id","date");
CREATE INDEX IF NOT EXISTS "attendance_timetable_id_idx" ON "attendance" USING btree ("timetable_id");
CREATE UNIQUE INDEX IF NOT EXISTS "sections_batch_name_uq_idx" ON "sections" USING btree ("batch_id","name");
CREATE UNIQUE INDEX IF NOT EXISTS "batches_prog_yr_name_uq_idx" ON "batches" USING btree ("program_id","academic_year_id","name");
CREATE INDEX IF NOT EXISTS "notifications_user_read_created_idx" ON "notifications" USING btree ("user_id","is_read","created_at");
CREATE INDEX IF NOT EXISTS "notifications_employee_read_idx" ON "notifications" USING btree ("employee_id","is_read","created_at");
CREATE INDEX IF NOT EXISTS "notifications_student_read_idx" ON "notifications" USING btree ("student_id","is_read","created_at");
CREATE UNIQUE INDEX IF NOT EXISTS "users_user_name_lower_idx" ON "users" USING btree (lower("user_name"));
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_lower_idx" ON "users" USING btree (lower("email"));
CREATE INDEX IF NOT EXISTS "users_refresh_tokens_expires_at_idx" ON "users_refresh_tokens" USING btree ("expires_at");
CREATE INDEX IF NOT EXISTS "fee_payments_due_date_idx" ON "fee_payments" USING btree ("due_date");
CREATE UNIQUE INDEX IF NOT EXISTS "student_enrollments_uq_idx" ON "student_enrollments" USING btree ("student_id","program_id","academic_year_id","semester_id") WHERE "student_enrollments"."semester_id" IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "student_enrollments_no_sem_uq_idx" ON "student_enrollments" USING btree ("student_id","program_id","academic_year_id") WHERE "student_enrollments"."semester_id" IS NULL;
CREATE INDEX IF NOT EXISTS "student_enrollments_semester_id_idx" ON "student_enrollments" USING btree ("semester_id");
CREATE INDEX IF NOT EXISTS "student_enrollments_class_id_idx" ON "student_enrollments" USING btree ("class_id");
CREATE INDEX IF NOT EXISTS "timetables_year_faculty_day_idx" ON "timetables" USING btree ("academic_year_id","faculty_id","day_of_week");

-- 6. Add CHECK constraints
ALTER TABLE "exams" ADD CONSTRAINT "exams_marks_check" CHECK ("exams"."total_marks" > 0 AND "exams"."passing_marks" >= 0 AND "exams"."passing_marks" <= "exams"."total_marks");
ALTER TABLE "academic_years" ADD CONSTRAINT "academic_years_date_order_check" CHECK ("academic_years"."end_date" > "academic_years"."start_date");
ALTER TABLE "courses" ADD CONSTRAINT "courses_credits_positive_check" CHECK ("courses"."credits" > 0);
ALTER TABLE "programs" ADD CONSTRAINT "programs_positive_values_check" CHECK ("programs"."duration_years" > 0 AND "programs"."total_fee" >= 0 AND "programs"."semester_fee" >= 0);
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_credits_positive_check" CHECK ("subjects"."credits" > 0);
ALTER TABLE "exam_results" ADD CONSTRAINT "exam_results_marks_non_negative_check" CHECK ("exam_results"."marks_obtained" >= 0);
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_check" CHECK ("notifications"."user_id" IS NOT NULL OR "notifications"."student_id" IS NOT NULL OR "notifications"."employee_id" IS NOT NULL);
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_read_at_check" CHECK ("notifications"."is_read" = false OR "notifications"."read_at" IS NOT NULL);
ALTER TABLE "users" ADD CONSTRAINT "users_role_type_consistency" CHECK ("users"."role" = 'EMPLOYEE' OR "users"."role_type" IS NULL);
ALTER TABLE "fee_payments" ADD CONSTRAINT "fee_payments_amount_positive_check" CHECK ("fee_payments"."amount" > 0);
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_time_order_check" CHECK ("timetables"."end_time" > "timetables"."start_time");
ALTER TABLE "subject_prerequisites" ADD CONSTRAINT "subject_prerequisites_no_self_ref_check" CHECK ("subject_prerequisites"."subject_id" <> "subject_prerequisites"."prerequisite_id");

-- 7. Hash any existing unhashed session tokens in users_refresh_tokens
UPDATE "users_refresh_tokens"
SET
  "refresh_token" = encode(sha256("refresh_token"::bytea), 'hex'),
  "access_token" = CASE
    WHEN "access_token" IS NOT NULL AND length("access_token") <> 64
      THEN encode(sha256("access_token"::bytea), 'hex')
    ELSE "access_token"
  END
WHERE length("refresh_token") <> 64;
