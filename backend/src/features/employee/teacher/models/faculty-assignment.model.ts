import { eq, desc, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { facultyAssignments } from "../../../../db/schema/index";

export type FacultyAssignment = typeof facultyAssignments.$inferSelect;
export type NewFacultyAssignment = typeof facultyAssignments.$inferInsert;

export class FacultyAssignmentModel {
  static async findById(id: string) {
    return db.query.facultyAssignments.findFirst({
      where: eq(facultyAssignments.id, id),
      with: {
        employee: true,
        subject: true,
        batch: true,
        semester: true,
        academicYear: true,
      },
    });
  }

  static async findByEmployeeId(employeeId: string) {
    return db.query.facultyAssignments.findMany({
      where: eq(facultyAssignments.employeeId, employeeId),
      orderBy: [desc(facultyAssignments.createdAt)],
      with: {
        subject: true,
        batch: true,
        semester: true,
        academicYear: true,
      },
    });
  }

  static async findByBatchId(batchId: string) {
    return db.query.facultyAssignments.findMany({
      where: eq(facultyAssignments.batchId, batchId),
      with: {
        employee: true,
        subject: true,
      },
    });
  }

  static async create(data: NewFacultyAssignment) {
    const [created] = await db.insert(facultyAssignments).values(data).returning();
    return created;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(facultyAssignments)
      .where(eq(facultyAssignments.id, id))
      .returning({ id: facultyAssignments.id });
    return deleted;
  }
}
