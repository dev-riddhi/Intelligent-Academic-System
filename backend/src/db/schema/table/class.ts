import { pgTable, varchar, integer, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { batches } from "./batch";
import { semesters } from "./semester";
import { rooms } from "./room";

export const classes = pgTable(
  "classes",
  {
    id: primaryUuid(),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    semesterId: uuid("semester_id").references(() => semesters.id, {
      onDelete: "set null",
    }),
    roomId: uuid("room_id").references(() => rooms.id, {
      onDelete: "set null",
    }),
    name: varchar("name", { length: 100 }).notNull(),
    section: varchar("section", { length: 20 }).default("A").notNull(),
    capacity: integer("capacity").default(60).notNull(),
    ...timestamps,
  },
  (table) => [
    index("classes_batch_id_idx").on(table.batchId),
    index("classes_semester_id_idx").on(table.semesterId),
  ]
);
