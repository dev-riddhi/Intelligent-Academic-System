-- 0010_split_refresh_tokens.sql
-- Splits users_refresh_tokens into employee_refresh_tokens and student_refresh_tokens.

DROP TABLE IF EXISTS "users_refresh_tokens" CASCADE;

CREATE TABLE IF NOT EXISTS "employee_refresh_tokens" (
  "id" uuid PRIMARY KEY NOT NULL,
  "employee_id" uuid NOT NULL REFERENCES "public"."employees"("id") ON DELETE cascade,
  "refresh_token" varchar(500) NOT NULL,
  "access_token" varchar(1000),
  "ip_address" varchar(45),
  "user_agent" varchar(512),
  "expires_at" timestamp with time zone NOT NULL,
  "access_expires_at" timestamp with time zone,
  "revoked_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "employee_refresh_tokens_refresh_token_idx" ON "employee_refresh_tokens" USING btree ("refresh_token");
CREATE UNIQUE INDEX IF NOT EXISTS "employee_refresh_tokens_access_token_idx" ON "employee_refresh_tokens" USING btree ("access_token");
CREATE INDEX IF NOT EXISTS "employee_refresh_tokens_employee_id_idx" ON "employee_refresh_tokens" USING btree ("employee_id");
CREATE INDEX IF NOT EXISTS "employee_refresh_tokens_expires_at_idx" ON "employee_refresh_tokens" USING btree ("expires_at");

CREATE TABLE IF NOT EXISTS "student_refresh_tokens" (
  "id" uuid PRIMARY KEY NOT NULL,
  "student_id" uuid NOT NULL REFERENCES "public"."students"("id") ON DELETE cascade,
  "refresh_token" varchar(500) NOT NULL,
  "access_token" varchar(1000),
  "ip_address" varchar(45),
  "user_agent" varchar(512),
  "expires_at" timestamp with time zone NOT NULL,
  "access_expires_at" timestamp with time zone,
  "revoked_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "student_refresh_tokens_refresh_token_idx" ON "student_refresh_tokens" USING btree ("refresh_token");
CREATE UNIQUE INDEX IF NOT EXISTS "student_refresh_tokens_access_token_idx" ON "student_refresh_tokens" USING btree ("access_token");
CREATE INDEX IF NOT EXISTS "student_refresh_tokens_student_id_idx" ON "student_refresh_tokens" USING btree ("student_id");
CREATE INDEX IF NOT EXISTS "student_refresh_tokens_expires_at_idx" ON "student_refresh_tokens" USING btree ("expires_at");
