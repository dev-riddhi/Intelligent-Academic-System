import { uuid, timestamp } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

export const primaryUuid = (name: string = "id") =>
  uuid(name)
    .primaryKey()
    .$defaultFn(() => uuidv7());

export const uuidColumn = (name: string) =>
  uuid(name).$defaultFn(() => uuidv7());

export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

export const softDelete = {
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
};
