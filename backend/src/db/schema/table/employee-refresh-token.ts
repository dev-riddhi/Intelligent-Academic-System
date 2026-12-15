import {
  pgTable,
  varchar,
  timestamp,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { employees } from "./employee";

export const employeeRefreshTokens = pgTable(
  "employee_refresh_tokens",
  {
    id: primaryUuid(),
    employeeId: uuid("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    refreshToken: varchar("refresh_token", { length: 500 }).notNull(),
    accessToken: varchar("access_token", { length: 1000 }),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: varchar("user_agent", { length: 512 }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    accessExpiresAt: timestamp("access_expires_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("employee_refresh_tokens_refresh_token_idx").on(
      table.refreshToken
    ),
    uniqueIndex("employee_refresh_tokens_access_token_idx").on(
      table.accessToken
    ),
    index("employee_refresh_tokens_employee_id_idx").on(table.employeeId),
    index("employee_refresh_tokens_expires_at_idx").on(table.expiresAt),
  ]
);
