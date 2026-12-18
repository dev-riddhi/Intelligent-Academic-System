import { asc, eq } from "drizzle-orm";
import { db } from "../../../db";
import { rooms } from "../../../db/schema";

export class RoomsModel {
  static listRooms(buildingId?: string) { return db.query.rooms.findMany({ where: buildingId ? eq(rooms.buildingId, buildingId) : undefined, orderBy: [asc(rooms.roomNumber)], with: { building: true } }); }
  static async createRoom(data: typeof rooms.$inferInsert) { const [row] = await db.insert(rooms).values(data).returning(); return (await db.query.rooms.findFirst({ where: eq(rooms.id, row.id), with: { building: true } })) ?? row; }
  static async updateRoom(id: string, data: Partial<typeof rooms.$inferInsert>) { const [row] = await db.update(rooms).set({ ...data, updatedAt: new Date() }).where(eq(rooms.id, id)).returning(); if (!row) return undefined; return (await db.query.rooms.findFirst({ where: eq(rooms.id, row.id), with: { building: true } })) ?? row; }
  static deleteRoom(id: string) { return db.delete(rooms).where(eq(rooms.id, id)).returning({ id: rooms.id }).then(([row]) => row); }
}
