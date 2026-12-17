import { pgTable, varchar } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";

export const tickets = pgTable("support_tickets", {
  id: primaryUuid(),
  title: varchar("title", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  reportedBy: varchar("reported_by", { length: 150 }).notNull(),
  priority: varchar("priority", { length: 20, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] }).notNull(),
  status: varchar("status", { length: 20, enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] }).default("OPEN").notNull(),
  ...timestamps,
});
