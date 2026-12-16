import { eq, asc } from "drizzle-orm";
import { db } from "../../../db/index";
import { classes } from "../../../db/schema/index";
import type { CreateClassInput, UpdateClassInput } from "./classes.validator";

const withDetails = {
  batch: { with: { program: true, academicYear: true } },
  semester: true,
  room: { with: { building: true } },
} as const;

export class AdminClassModel {
  static list(batchId?: string) {
    return db.query.classes.findMany({
      where: batchId ? eq(classes.batchId, batchId) : undefined,
      orderBy: [asc(classes.name)],
      with: withDetails,
    });
  }

  static findById(id: string) {
    return db.query.classes.findFirst({
      where: eq(classes.id, id),
      with: withDetails,
    });
  }

  static async create(data: CreateClassInput) {
    const [created] = await db.insert(classes).values(data).returning();
    return this.findById(created.id);
  }

  static async update(id: string, data: UpdateClassInput) {
    const [updated] = await db
      .update(classes)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(classes.id, id))
      .returning();
    if (!updated) return null;
    return this.findById(updated.id);
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(classes)
      .where(eq(classes.id, id))
      .returning({ id: classes.id });
    return deleted;
  }
}
