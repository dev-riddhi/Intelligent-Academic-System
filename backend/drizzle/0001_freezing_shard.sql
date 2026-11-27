CREATE TYPE "public"."role_enum" AS ENUM('ADMIN', 'EMPLOYEE', 'STUDENT');--> statement-breakpoint
CREATE TYPE "public"."role_type_enum" AS ENUM('TEACHER', 'IT', 'ACCOUNTS', 'STAFF');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_name" varchar(50) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"role" "role_enum" NOT NULL,
	"role_type" "role_type_enum",
	"is_active" boolean DEFAULT true NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"first_name" varchar(100) NOT NULL,
	"last_name" varchar(100) NOT NULL,
	"phone_number" varchar(20),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users_refresh_tokens" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"token" varchar(500) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "employee_refresh_tokens" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "student_refresh_tokens" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "employee_refresh_tokens" CASCADE;--> statement-breakpoint
DROP TABLE "student_refresh_tokens" CASCADE;--> statement-breakpoint
DROP INDEX "employees_user_name_idx";--> statement-breakpoint
DROP INDEX "employees_email_idx";--> statement-breakpoint
DROP INDEX "employees_is_active_idx";--> statement-breakpoint
DROP INDEX "students_user_name_idx";--> statement-breakpoint
DROP INDEX "students_email_idx";--> statement-breakpoint
DROP INDEX "students_is_active_idx";--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "user_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "user_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "users_refresh_tokens" ADD CONSTRAINT "users_refresh_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "users_user_name_idx" ON "users" USING btree ("user_name");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");--> statement-breakpoint
CREATE INDEX "users_role_type_idx" ON "users" USING btree ("role_type");--> statement-breakpoint
CREATE INDEX "users_is_active_idx" ON "users" USING btree ("is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "users_refresh_tokens_token_idx" ON "users_refresh_tokens" USING btree ("token");--> statement-breakpoint
CREATE INDEX "users_refresh_tokens_user_id_idx" ON "users_refresh_tokens" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "employees" ADD CONSTRAINT "employees_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "employees_user_id_idx" ON "employees" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "students_user_id_idx" ON "students" USING btree ("user_id");--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "user_name";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "email";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "password_hash";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "is_active";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "is_verified";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "first_name";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "last_name";--> statement-breakpoint
ALTER TABLE "employees" DROP COLUMN "phone_number";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "user_name";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "email";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "password_hash";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "is_active";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "is_verified";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "first_name";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "last_name";--> statement-breakpoint
ALTER TABLE "students" DROP COLUMN "phone_number";