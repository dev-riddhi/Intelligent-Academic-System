import { db } from "../../../db";
import { asc, desc, eq } from "drizzle-orm";
import { academicYears, exams, examResults, students, subjects, users } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Exam, Mark } from "./marks.validator";

export class MarksModel {
  static list(examId?: string) {
    return db.query.examResults.findMany({
      where: examId ? eq(examResults.examId, examId) : undefined,
      orderBy: [desc(examResults.updatedAt)],
      with: {
        exam: { with: { subject: true, academicYear: true } },
        student: {
          columns: { id: true, studentCode: true, rollNumber: true },
          with: { user: { columns: { firstName: true, lastName: true } } },
        },
      },
    });
  }

  static async options() {
    const [examList, years, subjectList, roster] = await Promise.all([
      db.query.exams.findMany({ orderBy: [desc(exams.date)], with: { subject: true, academicYear: true } }),
      db.select().from(academicYears).orderBy(desc(academicYears.startDate)),
      db.select().from(subjects).orderBy(asc(subjects.name)),
      db.select({ id: students.id, studentCode: students.studentCode, firstName: users.firstName, lastName: users.lastName })
        .from(students).innerJoin(users, eq(students.userId, users.id)).orderBy(asc(users.firstName)),
    ]);
    return { exams: examList, years, subjects: subjectList, students: roster };
  }

  static async createExam(input: Exam) {
    const [exam] = await db.insert(exams).values({
      ...input, totalMarks: String(input.totalMarks), passingMarks: String(input.passingMarks),
    }).returning();
    return exam;
  }

  static async save(input: Mark) {
    const exam = await db.query.exams.findFirst({ where: eq(exams.id, input.examId) });
    if (!exam) throw new AppError(404, "Exam not found");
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
