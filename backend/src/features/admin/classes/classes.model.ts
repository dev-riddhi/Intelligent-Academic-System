import { eq, asc } from "drizzle-orm";
import { db } from "../../../db/index";
import { batches, classes, studentEnrollments } from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";
import type { CreateClassInput, UpdateClassInput } from "./classes.validator";

const withDetails = {
  program: true,
  batch: { with: { program: true, academicYear: true } },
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
    const batch = await db.query.batches.findFirst({ where: eq(batches.id, data.batchId) });
    if (!batch) throw new AppError(400, "Choose an existing batch.");
    if (!batch.programId) throw new AppError(400, "The selected batch has no program assigned.");
    const [created] = await db.insert(classes).values({
      batchId: data.batchId,
      programId: batch.programId,
      name: data.name,
      section: data.section,
      capacity: data.capacity,
    }).returning();
    return this.findById(created.id);
  }

  static async update(id: string, data: UpdateClassInput) {
    return db.transaction(async (tx) => {
      const [existing] = await tx.select().from(classes).where(eq(classes.id, id)).for("update");
      if (!existing) return null;
      const batchId = data.batchId?.toLowerCase() ?? existing.batchId;
      if (batchId !== existing.batchId) {
        const enrollment = await tx.query.studentEnrollments.findFirst({
          columns: { id: true },
          where: eq(studentEnrollments.classId, id),
        });
        if (enrollment) {
          throw new AppError(409, "Reassign this class's enrollments before moving it to another batch.");
        }
      }
      const batch = await tx.query.batches.findFirst({ where: eq(batches.id, batchId) });
      if (!batch) throw new AppError(400, "Choose an existing batch.");
      if (!batch.programId) throw new AppError(400, "The selected batch has no program assigned.");
      await tx.update(classes)
        .set({ ...data, programId: batch.programId, updatedAt: new Date() })
        .where(eq(classes.id, id));
      return tx.query.classes.findFirst({ where: eq(classes.id, id), with: withDetails });
    });
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(classes)
      .where(eq(classes.id, id))
      .returning({ id: classes.id });
    return deleted;
  }
}
