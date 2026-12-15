ALTER TABLE "courses" DROP CONSTRAINT IF EXISTS "courses_program_id_programs_id_fk";
--> statement-breakpoint
DROP INDEX IF EXISTS "courses_program_id_idx";
--> statement-breakpoint
ALTER TABLE "courses" DROP COLUMN IF EXISTS "program_id";
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "batch_id" uuid;
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "semester_id" uuid;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "courses" ADD CONSTRAINT "courses_batch_id_batches_id_fk"
    FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "courses" ADD CONSTRAINT "courses_semester_id_semesters_id_fk"
    FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "courses_batch_id_idx" ON "courses" USING btree ("batch_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "courses_semester_id_idx" ON "courses" USING btree ("semester_id");
