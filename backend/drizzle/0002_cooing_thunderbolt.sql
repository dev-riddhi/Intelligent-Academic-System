ALTER TABLE "users_refresh_tokens" ADD COLUMN "access_token" varchar(1000);--> statement-breakpoint
ALTER TABLE "users_refresh_tokens" ADD COLUMN "access_expires_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "users_refresh_tokens_access_token_idx" ON "users_refresh_tokens" USING btree ("access_token");