import { db } from "../../../db";
import { desc, eq } from "drizzle-orm";
import { examResults, students } from "../../../db/schema";

export class MarksModel {
  static async list(userId: string) {
    const student = await db.query.students.findFirst({ columns: { id: true }, where: eq(students.userId, userId) });
    if (!student) return [];
    return db.query.examResults.findMany({
      where: eq(examResults.studentId, student.id),
      orderBy: [desc(examResults.updatedAt)],
      with: { exam: { with: { subject: true, academicYear: true } } },
    });
  }
}
