import { sql } from "drizzle-orm";
import { pgTable, varchar, integer, boolean, uuid, uniqueIndex, index, check } from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { roomTypeEnum } from "../enums";
import { buildings } from "./building";

export const rooms = pgTable(
  "rooms",
  {
    id: primaryUuid(),
    buildingId: uuid("building_id").references(() => buildings.id, {
      onDelete: "restrict",
    }),
    building: varchar("building", { length: 100 }).notNull(),
    roomNumber: varchar("room_number", { length: 50 }).notNull(),
    floor: integer("floor"),
    capacity: integer("capacity").notNull(),
    roomType: roomTypeEnum("room_type").default("CLASSROOM").notNull(),
    isAvailable: boolean("is_available").default(true).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("rooms_building_number_uq_idx").on(
      table.building,
      table.roomNumber
    ),
    index("rooms_building_id_idx").on(table.buildingId),
    index("rooms_type_idx").on(table.roomType),
    check("rooms_capacity_positive_check", sql`${table.capacity} > 0`),
  ]
);
