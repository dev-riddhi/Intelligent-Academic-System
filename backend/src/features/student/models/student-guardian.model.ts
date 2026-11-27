import { eq } from "drizzle-orm";
import { db } from "../../../db/index";
import { studentGuardians } from "../../../db/schema/index";

export type StudentGuardian = typeof studentGuardians.$inferSelect;
export type NewStudentGuardian = typeof studentGuardians.$inferInsert;

export class StudentGuardianModel {
  static async findById(id: string) {
    return db.query.studentGuardians.findFirst({
      where: eq(studentGuardians.id, id),
      with: {
        student: true,
      },
    });
  }

  static async findByStudentId(studentId: string) {
    return db.query.studentGuardians.findMany({
      where: eq(studentGuardians.studentId, studentId),
    });
  }

  static async create(data: NewStudentGuardian) {
    const [created] = await db.insert(studentGuardians).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewStudentGuardian>) {
    const [updated] = await db
      .update(studentGuardians)
      .set(data)
      .where(eq(studentGuardians.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(studentGuardians)
      .where(eq(studentGuardians.id, id))
      .returning({ id: studentGuardians.id });
    return deleted;
  }
}
