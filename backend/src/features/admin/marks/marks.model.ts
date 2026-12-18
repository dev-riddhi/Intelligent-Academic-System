import { db } from "../../../db";
import { and, asc, desc, eq } from "drizzle-orm";
import { exams, examResults, students, users, studentEnrollments } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Mark } from "./marks.validator";

export class AdminMarksModel {
  static list(examId?: string) {
    return db.query.examResults.findMany({
      where: examId ? eq(examResults.examId, examId) : undefined,
      orderBy: [desc(examResults.updatedAt)],
      with: {
        exam: { with: { subject: true, academicYear: true, batch: true, class: true, semester: true } },
        student: {
          columns: { id: true, studentCode: true, rollNumber: true },
          with: { user: { columns: { firstName: true, lastName: true } } },
        },
      },
    });
  }

  static async options() {
    const [examList, roster, placements] = await Promise.all([
      db.query.exams.findMany({ orderBy: [desc(exams.date)], with: { subject: true, academicYear: true, batch: true, class: true, semester: true } }),
      db.select({ id: students.id, studentCode: students.studentCode, firstName: users.firstName, lastName: users.lastName })
        .from(students).innerJoin(users, eq(students.userId, users.id)).orderBy(asc(users.firstName)),
      db.select({ studentId: studentEnrollments.studentId, classId: studentEnrollments.classId, batchId: studentEnrollments.batchId })
        .from(studentEnrollments).where(eq(studentEnrollments.status, "ACTIVE")),
    ]);
    return { exams: examList, students: roster, placements };
  }

  static async save(input: Mark) {
    const exam = await db.query.exams.findFirst({ where: eq(exams.id, input.examId) });
    if (!exam) throw new AppError(404, "Exam not found");
    if (exam.classId && exam.batchId) {
      const placement = await db.query.studentEnrollments.findFirst({
        where: and(eq(studentEnrollments.studentId, input.studentId), eq(studentEnrollments.classId, exam.classId),
          eq(studentEnrollments.batchId, exam.batchId), eq(studentEnrollments.status, "ACTIVE")),
        columns: { id: true },
      });
      if (!placement) throw new AppError(400, "Student is not enrolled in this exam's batch and section.");
    }
    if (input.marksObtained > Number(exam.totalMarks)) throw new AppError(400, "Score exceeds the exam total.");
    const score = {
      marksObtained: String(input.marksObtained), isAbsent: input.isAbsent,
      grade: input.isAbsent ? null : input.grade || null, remarks: input.remarks || null,
    };
    const [result] = await db.insert(examResults).values({ ...input, ...score })
      .onConflictDoUpdate({ target: [examResults.examId, examResults.studentId], set: { ...score, updatedAt: new Date() } })
      .returning();
    return result;
  }

  static async remove(id: string) {
    const [result] = await db.delete(examResults).where(eq(examResults.id, id)).returning({ id: examResults.id });
    if (!result) throw new AppError(404, "Mark not found");
    return result;
  }
}
