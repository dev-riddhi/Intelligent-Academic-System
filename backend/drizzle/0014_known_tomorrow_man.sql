ALTER TABLE "classes" DROP CONSTRAINT IF EXISTS "classes_program_id_programs_id_fk";
--> statement-breakpoint
ALTER TABLE "classes" DROP COLUMN IF EXISTS "program_id";
