import { pgTable, varchar, uuid, uniqueIndex, index } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { batches } from "./batch";

export const sections = pgTable(
  "sections",
  {
    id: primaryUuid(),
    name: varchar("name", { length: 50 }).notNull(),
    batchId: uuid("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("sections_batch_name_uq_idx").on(table.batchId, table.name),
    index("sections_name_idx").on(table.name),
    index("sections_batch_id_idx").on(table.batchId),
  ]
);
