DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'classes' AND column_name = 'program_id'
  ) THEN
    ALTER TABLE "classes" ADD COLUMN "program_id" uuid;
  END IF;
END $$;
--> statement-breakpoint
UPDATE "classes" c
SET "program_id" = b."program_id"
FROM "batches" b
WHERE c."batch_id" = b."id" AND c."program_id" IS NULL;
--> statement-breakpoint
ALTER TABLE "classes" ALTER COLUMN "program_id" SET NOT NULL;
--> statement-breakpoint
DO $$ BEGIN
  ALTER TABLE "classes" ADD CONSTRAINT "classes_program_id_programs_id_fk"
    FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
