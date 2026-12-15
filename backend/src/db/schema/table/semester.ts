import { pgTable, varchar, integer, uuid, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { batches } from "./batch";

export const semesters = pgTable(
  "semesters",
  {
    id: primaryUuid(),
    batchId: uuid("batch_id").references(() => batches.id, {
      onDelete: "cascade",
    }),
    name: varchar("name", { length: 50 }).notNull(),
    number: integer("number").notNull(),
    ...timestamps,
  },
  (table) => [
    index("semesters_batch_id_idx").on(table.batchId),
    index("semesters_name_idx").on(table.name),
    index("semesters_number_idx").on(table.number),
  ]
);
