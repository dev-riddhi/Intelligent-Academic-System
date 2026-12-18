ALTER TYPE "public"."exam_type_enum" ADD VALUE 'CLASS_TEST';--> statement-breakpoint
ALTER TYPE "public"."exam_type_enum" ADD VALUE 'SEMESTER';--> statement-breakpoint
ALTER TABLE "exams" ADD COLUMN "batch_id" uuid;--> statement-breakpoint
ALTER TABLE "exams" ADD COLUMN "class_id" uuid;--> statement-breakpoint
ALTER TABLE "exams" ADD COLUMN "semester_id" uuid;--> statement-breakpoint
ALTER TABLE "student_notes" ADD COLUMN "semester_id" uuid;--> statement-breakpoint
ALTER TABLE "student_notes" ADD COLUMN "course_id" uuid;--> statement-breakpoint
ALTER TABLE "student_notes" ADD COLUMN "file_name" varchar(200);--> statement-breakpoint
ALTER TABLE "student_notes" ADD COLUMN "file_key" text;--> statement-breakpoint
ALTER TABLE "exams" ADD CONSTRAINT "exams_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exams" ADD CONSTRAINT "exams_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exams" ADD CONSTRAINT "exams_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_notes" ADD CONSTRAINT "student_notes_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_notes" ADD CONSTRAINT "student_notes_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "exams_class_idx" ON "exams" USING btree ("class_id");