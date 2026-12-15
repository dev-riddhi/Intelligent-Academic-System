import {
  pgTable,
  varchar,
  integer,
  boolean,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { buildings } from "./building";

export const rooms = pgTable(
  "rooms",
  {
    id: primaryUuid(),
    buildingId: uuid("building_id")
      .notNull()
      .references(() => buildings.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    roomNumber: varchar("room_number", { length: 30 }).notNull(),
    floor: integer("floor").default(1).notNull(),
    capacity: integer("capacity").default(30).notNull(),
    roomType: varchar("room_type", { length: 50 }).default("CLASSROOM").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("rooms_building_number_idx").on(
      table.buildingId,
      table.roomNumber
    ),
    index("rooms_building_id_idx").on(table.buildingId),
  ]
);
