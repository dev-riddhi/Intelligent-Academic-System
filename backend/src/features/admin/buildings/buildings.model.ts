import { asc, eq } from "drizzle-orm";
import { db } from "../../../db";
import { buildings } from "../../../db/schema";

export class BuildingsModel {
  static listBuildings() { return db.query.buildings.findMany({ orderBy: [asc(buildings.name)], with: { rooms: true } }); }
  static createBuilding(data: typeof buildings.$inferInsert) { return db.insert(buildings).values(data).returning().then(([row]) => row); }
  static updateBuilding(id: string, data: Partial<typeof buildings.$inferInsert>) { return db.update(buildings).set({ ...data, updatedAt: new Date() }).where(eq(buildings.id, id)).returning().then(([row]) => row); }
  static deleteBuilding(id: string) { return db.delete(buildings).where(eq(buildings.id, id)).returning({ id: buildings.id }).then(([row]) => row); }
}
