CREATE TABLE "classes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"batch_id" uuid NOT NULL,
	"semester_id" uuid,
	"room_id" uuid,
	"name" varchar(100) NOT NULL,
	"section" varchar(20) DEFAULT 'A' NOT NULL,
	"capacity" integer DEFAULT 60 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "employee_attendance" (
	"id" uuid PRIMARY KEY NOT NULL,
	"employee_id" uuid NOT NULL,
	"date" date NOT NULL,
	"status" "attendance_status_enum" NOT NULL,
	"remarks" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "batches" DROP CONSTRAINT "batches_program_id_programs_id_fk";
--> statement-breakpoint
ALTER TABLE "timetables" DROP CONSTRAINT "timetables_batch_id_batches_id_fk";
--> statement-breakpoint
ALTER TABLE "timetables" DROP CONSTRAINT "timetables_semester_id_semesters_id_fk";
--> statement-breakpoint
DROP INDEX "timetables_batch_semester_day_idx";--> statement-breakpoint
DROP INDEX "timetables_semester_id_idx";--> statement-breakpoint
INSERT INTO "classes" ("id", "batch_id", "semester_id", "name", "section", "capacity")
SELECT gen_random_uuid(), t."batch_id", t."semester_id",
       b."name" || ' · ' || s."name", 'A', 60
FROM (SELECT DISTINCT "batch_id", "semester_id" FROM "timetables") t
JOIN "batches" b ON b."id" = t."batch_id"
JOIN "semesters" s ON s."id" = t."semester_id"
WHERE NOT EXISTS (
  SELECT 1 FROM "classes" c
  WHERE c."batch_id" = t."batch_id" AND c."semester_id" = t."semester_id"
);
--> statement-breakpoint
ALTER TABLE "timetables" ADD COLUMN "class_id" uuid;--> statement-breakpoint
UPDATE "timetables" t
SET "class_id" = c."id"
FROM "classes" c
WHERE t."class_id" IS NULL
  AND c."batch_id" = t."batch_id"
  AND c."semester_id" = t."semester_id";--> statement-breakpoint
ALTER TABLE "timetables" ALTER COLUMN "class_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employee_attendance" ADD CONSTRAINT "employee_attendance_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "classes_batch_id_idx" ON "classes" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "classes_semester_id_idx" ON "classes" USING btree ("semester_id");--> statement-breakpoint
CREATE UNIQUE INDEX "employee_attendance_emp_date_idx" ON "employee_attendance" USING btree ("employee_id","date");--> statement-breakpoint
CREATE INDEX "employee_attendance_date_status_idx" ON "employee_attendance" USING btree ("date","status");--> statement-breakpoint
ALTER TABLE "batches" ADD CONSTRAINT "batches_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "timetables_class_day_idx" ON "timetables" USING btree ("class_id","day_of_week");--> statement-breakpoint
ALTER TABLE "timetables" DROP COLUMN "batch_id";--> statement-breakpoint
ALTER TABLE "timetables" DROP COLUMN "semester_id";
