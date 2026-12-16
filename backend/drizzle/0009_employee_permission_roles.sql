CREATE TABLE "employee_roles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"employee_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "users_role_idx";--> statement-breakpoint
DROP INDEX "users_role_type_idx";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "role" TO "user_type";--> statement-breakpoint
ALTER TABLE "employee_roles" ADD CONSTRAINT "employee_roles_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employee_roles" ADD CONSTRAINT "employee_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "employee_roles_employee_role_idx" ON "employee_roles" USING btree ("employee_id","role_id");--> statement-breakpoint
CREATE INDEX "employee_roles_employee_id_idx" ON "employee_roles" USING btree ("employee_id");--> statement-breakpoint
CREATE INDEX "employee_roles_role_id_idx" ON "employee_roles" USING btree ("role_id");--> statement-breakpoint
CREATE INDEX "users_user_type_idx" ON "users" USING btree ("user_type");--> statement-breakpoint
INSERT INTO "employee_roles" ("id", "employee_id", "role_id")
SELECT gen_random_uuid(), "employees"."id", "user_roles"."role_id"
FROM "user_roles"
INNER JOIN "employees" ON "employees"."user_id" = "user_roles"."user_id"
ON CONFLICT ("employee_id", "role_id") DO NOTHING;--> statement-breakpoint
DELETE FROM "user_roles"
USING "employees"
WHERE "user_roles"."user_id" = "employees"."user_id";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "role_type";--> statement-breakpoint
DROP TYPE "public"."role_type_enum";