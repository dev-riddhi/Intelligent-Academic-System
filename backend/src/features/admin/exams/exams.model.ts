import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "../../../db";
import { academicYears, exams, subjects, batches, classes, semesters } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
import type { Exam } from "./exams.validator";

export class AdminExamsModel {
  static list() {
    return db.query.exams.findMany({
      orderBy: [desc(exams.date), asc(exams.name)],
      with: { subject: true, academicYear: true, batch: true, class: true, semester: true },
    });
  }

  static async options() {
    const [years, subjectList, batchList, classList, terms] = await Promise.all([
      db.select({ id: academicYears.id, name: academicYears.name }).from(academicYears).orderBy(desc(academicYears.startDate)),
      db.select({ id: subjects.id, name: subjects.name, code: subjects.code }).from(subjects).orderBy(asc(subjects.name)),
      db.select({ id: batches.id, name: batches.name, academicYearId: batches.academicYearId }).from(batches).orderBy(asc(batches.name)),
      db.select({ id: classes.id, name: classes.name, section: classes.section, batchId: classes.batchId }).from(classes).orderBy(asc(classes.name)),
      db.select({ id: semesters.id, name: semesters.name, batchId: semesters.batchId }).from(semesters).orderBy(asc(semesters.number)),
    ]);
    return { years, subjects: subjectList, batches: batchList, classes: classList, semesters: terms };
  }

  static async createExam(input: Exam) {
    if (input.batchId && input.classId && input.semesterId) {
      const [target] = await db.select({ id: batches.id }).from(batches)
        .innerJoin(classes, eq(classes.batchId, batches.id))
        .innerJoin(semesters, eq(semesters.batchId, batches.id))
        .where(and(eq(batches.id, input.batchId), eq(classes.id, input.classId),
          eq(semesters.id, input.semesterId), eq(batches.academicYearId, input.academicYearId)));
      if (!target) throw new AppError(400, "The class, semester and academic year must match the selected batch.");
    }
    const [exam] = await db.insert(exams).values({
      ...input, totalMarks: String(input.totalMarks), passingMarks: String(input.passingMarks),
    }).returning();
    return exam;
  }
}
