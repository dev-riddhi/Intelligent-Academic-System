CREATE TABLE "student_fees" (
	"id" uuid PRIMARY KEY NOT NULL,
	"student_id" uuid NOT NULL,
	"batch_id" uuid NOT NULL,
	"semester_id" uuid NOT NULL,
	"semester_number" integer NOT NULL,
	"semester_fee" numeric(12, 2) DEFAULT '0' NOT NULL,
	"total_fee" numeric(12, 2) DEFAULT '0' NOT NULL,
	"paid_amount" numeric(12, 2) DEFAULT '0' NOT NULL,
	"status" "payment_status_enum" DEFAULT 'PENDING' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "batches" ADD COLUMN "total_fee" numeric(12, 2) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "base_salary" numeric(12, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "extra_salary" numeric(12, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "timetables" ADD COLUMN "batch_id" uuid;--> statement-breakpoint
ALTER TABLE "timetables" ADD COLUMN "semester_id" uuid;--> statement-breakpoint
ALTER TABLE "roles" ADD COLUMN "salary" numeric(12, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "student_fees" ADD CONSTRAINT "student_fees_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_fees" ADD CONSTRAINT "student_fees_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_fees" ADD CONSTRAINT "student_fees_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "student_fees_student_semester_idx" ON "student_fees" USING btree ("student_id","semester_id");--> statement-breakpoint
CREATE INDEX "student_fees_student_id_idx" ON "student_fees" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "student_fees_batch_id_idx" ON "student_fees" USING btree ("batch_id");--> statement-breakpoint
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_batch_id_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timetables" ADD CONSTRAINT "timetables_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "timetables_batch_semester_idx" ON "timetables" USING btree ("batch_id","semester_id");