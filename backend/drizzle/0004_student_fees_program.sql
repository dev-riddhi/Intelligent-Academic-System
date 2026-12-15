ALTER TABLE "programs" ADD COLUMN IF NOT EXISTS "total_fee" numeric(12, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "programs" ADD COLUMN IF NOT EXISTS "semester_fee" numeric(10, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "fee_payments" ADD COLUMN IF NOT EXISTS "semester" integer;--> statement-breakpoint
ALTER TABLE "fee_payments" ADD COLUMN IF NOT EXISTS "due_date" date;
