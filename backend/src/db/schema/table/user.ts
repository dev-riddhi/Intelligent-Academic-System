import {
  pgTable,
  varchar,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { roleEnum } from "../enums";

export const users = pgTable(
  "users",
  {
    id: primaryUuid(),
    userName: varchar("user_name", { length: 50 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    userType: roleEnum("user_type").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    isVerified: boolean("is_verified").default(false).notNull(),
    firstName: varchar("first_name", { length: 100 }).notNull(),
    lastName: varchar("last_name", { length: 100 }).notNull(),
    phoneNumber: varchar("phone_number", { length: 20 }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("users_user_name_idx").on(table.userName),
    uniqueIndex("users_email_idx").on(table.email),
    index("users_user_type_idx").on(table.userType),
    index("users_is_active_idx").on(table.isActive),
  ]
);
