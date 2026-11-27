import { pgTable, varchar, timestamp, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { users } from "./user";

export const userRefreshTokens = pgTable(
  "users_refresh_tokens",
  {
    id: primaryUuid(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    refreshToken: varchar("refresh_token", { length: 500 }).notNull(),
    accessToken: varchar("access_token", { length: 1000 }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    accessExpiresAt: timestamp("access_expires_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("users_refresh_tokens_refresh_token_idx").on(table.refreshToken),
    uniqueIndex("users_refresh_tokens_access_token_idx").on(table.accessToken),
    index("users_refresh_tokens_user_id_idx").on(table.userId),
  ]
);
