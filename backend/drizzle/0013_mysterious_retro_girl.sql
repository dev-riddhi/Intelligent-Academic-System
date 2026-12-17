ALTER TABLE "classes" DROP CONSTRAINT "classes_semester_id_semesters_id_fk";
--> statement-breakpoint
DROP INDEX "classes_semester_id_idx";--> statement-breakpoint
ALTER TABLE "classes" DROP COLUMN "semester_id";