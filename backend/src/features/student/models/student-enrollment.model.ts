import { eq, desc, and } from "drizzle-orm";
import { db } from "../../../db/index";
import { studentEnrollments } from "../../../db/schema/index";

export type StudentEnrollment = typeof studentEnrollments.$inferSelect;
export type NewStudentEnrollment = typeof studentEnrollments.$inferInsert;

export class StudentEnrollmentModel {
  static async findById(id: string) {
    return db.query.studentEnrollments.findFirst({
      where: eq(studentEnrollments.id, id),
      with: {
        student: true,
        program: true,
        academicYear: true,
        semester: true,
        class: true,
      },
    });
  }

  static async findByStudentId(studentId: string) {
    return db.query.studentEnrollments.findMany({
      where: eq(studentEnrollments.studentId, studentId),
      orderBy: [desc(studentEnrollments.enrollmentDate)],
      with: {
        program: true,
        academicYear: true,
        semester: true,
        class: true,
      },
    });
  }

  static async findByClassId(classId: string) {
    return db.query.studentEnrollments.findMany({
      where: eq(studentEnrollments.classId, classId),
      with: {
        student: true,
      },
    });
  }

  static async create(data: NewStudentEnrollment) {
    const [created] = await db.insert(studentEnrollments).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewStudentEnrollment>) {
    const [updated] = await db
      .update(studentEnrollments)
      .set(data)
      .where(eq(studentEnrollments.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(studentEnrollments)
      .where(eq(studentEnrollments.id, id))
      .returning({ id: studentEnrollments.id });
    return deleted;
  }
}
