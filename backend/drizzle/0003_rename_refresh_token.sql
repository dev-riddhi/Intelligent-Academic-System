ALTER TABLE "users_refresh_tokens" RENAME COLUMN "token" TO "refresh_token";--> statement-breakpoint
ALTER INDEX IF EXISTS "users_refresh_tokens_token_idx" RENAME TO "users_refresh_tokens_refresh_token_idx";
