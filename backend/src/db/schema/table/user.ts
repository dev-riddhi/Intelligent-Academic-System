import {
  pgTable,
  varchar,
  boolean,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { roleEnum, roleTypeEnum } from "../enums";

export const users = pgTable(
  "users",
  {
    id: primaryUuid(),
    userName: varchar("user_name", { length: 50 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: roleEnum("role").notNull(),
    roleType: roleTypeEnum("role_type"),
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
    index("users_role_idx").on(table.role),
    index("users_role_type_idx").on(table.roleType),
    index("users_is_active_idx").on(table.isActive),
  ]
);
