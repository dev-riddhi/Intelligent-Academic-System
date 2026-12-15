ALTER TABLE "student_enrollments" ADD COLUMN IF NOT EXISTS "batch_id" uuid;
--> statement-breakpoint
UPDATE "student_enrollments" e SET "batch_id" = b."id" FROM "classes" c JOIN "batches" b ON b."program_id" = c."program_id" AND b."academic_year_id" = c."academic_year_id" WHERE e."class_id" = c."id" AND e."batch_id" IS NULL;
--> statement-breakpoint
ALTER TABLE "faculty_assignments" ADD COLUMN IF NOT EXISTS "batch_id" uuid;
--> statement-breakpoint
ALTER TABLE "faculty_assignments" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
--> statement-breakpoint
UPDATE "faculty_assignments" f SET "batch_id" = b."id", "semester_id" = s."id" FROM "classes" c JOIN "batches" b ON b."program_id" = c."program_id" AND b."academic_year_id" = c."academic_year_id" JOIN "semesters" s ON s."batch_id" = b."id" AND s."number" = c."semester" WHERE f."class_id" = c."id";
--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "batch_id" uuid;
--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
--> statement-breakpoint
UPDATE "attendance" a SET "batch_id" = b."id", "semester_id" = s."id" FROM "classes" c JOIN "batches" b ON b."program_id" = c."program_id" AND b."academic_year_id" = c."academic_year_id" JOIN "semesters" s ON s."batch_id" = b."id" AND s."number" = c."semester" WHERE a."class_id" = c."id";
--> statement-breakpoint
ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "batch_id" uuid;
--> statement-breakpoint
ALTER TABLE "timetables" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
--> statement-breakpoint
UPDATE "timetables" t SET "batch_id" = b."id", "semester_id" = s."id" FROM "classes" c JOIN "batches" b ON b."program_id" = c."program_id" AND b."academic_year_id" = c."academic_year_id" JOIN "semesters" s ON s."batch_id" = b."id" AND s."number" = c."semester" WHERE t."class_id" = c."id";
--> statement-breakpoint
ALTER TABLE "timetables" DROP CONSTRAINT IF EXISTS "timetables_class_id_classes_id_fk";
--> statement-breakpoint
ALTER TABLE "timetables" DROP CONSTRAINT IF EXISTS "timetables_academic_year_id_academic_years_id_fk";
--> statement-breakpoint
ALTER TABLE "faculty_assignments" DROP CONSTRAINT IF EXISTS "faculty_assignments_class_id_classes_id_fk";
--> statement-breakpoint
ALTER TABLE "attendance" DROP CONSTRAINT IF EXISTS "attendance_class_id_classes_id_fk";
--> statement-breakpoint
ALTER TABLE "student_enrollments" DROP CONSTRAINT IF EXISTS "student_enrollments_class_id_classes_id_fk";
--> statement-breakpoint
DROP INDEX IF EXISTS "timetables_class_day_idx";
--> statement-breakpoint
DROP INDEX IF EXISTS "faculty_assignments_class_id_idx";
--> statement-breakpoint
DROP INDEX IF EXISTS "attendance_class_id_idx";
--> statement-breakpoint
DROP INDEX IF EXISTS "faculty_assignments_uq_idx";
--> statement-breakpoint
ALTER TABLE "timetables" DROP COLUMN IF EXISTS "class_id";
--> statement-breakpoint
ALTER TABLE "timetables" DROP COLUMN IF EXISTS "academic_year_id";
--> statement-breakpoint
ALTER TABLE "faculty_assignments" DROP COLUMN IF EXISTS "class_id";
--> statement-breakpoint
ALTER TABLE "attendance" DROP COLUMN IF EXISTS "class_id";
--> statement-breakpoint
ALTER TABLE "student_enrollments" DROP COLUMN IF EXISTS "class_id";
--> statement-breakpoint
DROP TABLE IF EXISTS "classes" CASCADE;
--> statement-breakpoint
ALTER TABLE "timetables" ALTER COLUMN "batch_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "timetables" ALTER COLUMN "semester_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "faculty_assignments" ALTER COLUMN "batch_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "faculty_assignments" ALTER COLUMN "semester_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "attendance" ALTER COLUMN "batch_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "attendance" ALTER COLUMN "semester_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade;
--> statement-breakpoint
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE cascade;
--> statement-breakpoint
ALTER TABLE "faculty_assignments" ADD CONSTRAINT "faculty_assignments_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade;
--> statement-breakpoint
ALTER TABLE "faculty_assignments" ADD CONSTRAINT "faculty_assignments_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE cascade;
--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade;
--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE cascade;
--> statement-breakpoint
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null;
--> statement-breakpoint
CREATE INDEX "timetables_batch_semester_day_idx" ON "timetables" USING btree ("batch_id", "semester_id", "day_of_week");
--> statement-breakpoint
CREATE INDEX "timetables_semester_id_idx" ON "timetables" USING btree ("semester_id");
--> statement-breakpoint
CREATE INDEX "faculty_assignments_batch_id_idx" ON "faculty_assignments" USING btree ("batch_id");
--> statement-breakpoint
CREATE INDEX "faculty_assignments_semester_id_idx" ON "faculty_assignments" USING btree ("semester_id");
--> statement-breakpoint
CREATE INDEX "attendance_batch_semester_idx" ON "attendance" USING btree ("batch_id", "semester_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "faculty_assignments_uq_idx" ON "faculty_assignments" USING btree ("employee_id", "subject_id", "batch_id", "semester_id", "academic_year_id");
