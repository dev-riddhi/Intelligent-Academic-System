import { asc, eq } from "drizzle-orm";
import { db } from "../../../db";
import { buildings, rooms } from "../../../db/schema";

export class RoomsModel {
  static listBuildings() { return db.query.buildings.findMany({ orderBy: [asc(buildings.name)], with: { rooms: true } }); }
  static createBuilding(data: typeof buildings.$inferInsert) { return db.insert(buildings).values(data).returning().then(([row]) => row); }
  static updateBuilding(id: string, data: Partial<typeof buildings.$inferInsert>) { return db.update(buildings).set({ ...data, updatedAt: new Date() }).where(eq(buildings.id, id)).returning().then(([row]) => row); }
  static deleteBuilding(id: string) { return db.delete(buildings).where(eq(buildings.id, id)).returning({ id: buildings.id }).then(([row]) => row); }
  static listRooms(buildingId?: string) { return db.query.rooms.findMany({ where: buildingId ? eq(rooms.buildingId, buildingId) : undefined, orderBy: [asc(rooms.roomNumber)], with: { building: true } }); }
  static async createRoom(data: typeof rooms.$inferInsert) { const [row] = await db.insert(rooms).values(data).returning(); return (await db.query.rooms.findFirst({ where: eq(rooms.id, row.id), with: { building: true } })) ?? row; }
  static async updateRoom(id: string, data: Partial<typeof rooms.$inferInsert>) { const [row] = await db.update(rooms).set({ ...data, updatedAt: new Date() }).where(eq(rooms.id, id)).returning(); if (!row) return undefined; return (await db.query.rooms.findFirst({ where: eq(rooms.id, row.id), with: { building: true } })) ?? row; }
  static deleteRoom(id: string) { return db.delete(rooms).where(eq(rooms.id, id)).returning({ id: rooms.id }).then(([row]) => row); }
}
