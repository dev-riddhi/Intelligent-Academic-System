ALTER TABLE "users_refresh_tokens" RENAME COLUMN "token" TO "refresh_token";--> statement-breakpoint
DROP INDEX "users_refresh_tokens_token_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "users_refresh_tokens_refresh_token_idx" ON "users_refresh_tokens" USING btree ("refresh_token");