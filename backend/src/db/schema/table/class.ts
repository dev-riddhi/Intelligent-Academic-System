import { pgTable, varchar, integer, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { batches } from "./batch";
import { programs } from "./program";

export const classes = pgTable(
  "classes",
  {
    id: primaryUuid(),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    section: varchar("section", { length: 20 }).default("A").notNull(),
    capacity: integer("capacity").default(60).notNull(),
    ...timestamps,
  },
  (table) => [
    index("classes_batch_id_idx").on(table.batchId),
  ]
);
