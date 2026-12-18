import { eq, desc, count, inArray } from "drizzle-orm";
import { db } from "../../../../db/index";
import {
  attendance,
  batches,
  courses,
  curriculumSubjects,
  facultyAssignments,
  programs,
  semesters,
  studentEnrollments,
  studentFees,
  timetables,
} from "../../../../db/schema/index";
import { AppError } from "../../../../middleware/error.middleware";

export type Batch = typeof batches.$inferSelect;
export type NewBatch = typeof batches.$inferInsert;

export class BatchModel {
  static async findById(id: string) {
    return db.query.batches.findFirst({
      where: eq(batches.id, id),
      with: {
        program: true,
        academicYear: true,
        semesters: true,
        sections: true,
      },
    });
  }

  static async findByProgramId(programId: string) {
    return db.query.batches.findMany({
      where: eq(batches.programId, programId),
      orderBy: [desc(batches.createdAt)],
      with: {
        academicYear: true,
        semesters: true,
        sections: true,
      },
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.batches.findMany({
      orderBy: [desc(batches.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        program: true,
        academicYear: true,
        semesters: true,
      },
    });
  }

  static async create(data: NewBatch) {
    const [created] = await db.insert(batches).values(data).returning();
    return created;
  }

  static async createWithSemesters(data: NewBatch) {
    const program = await db.query.programs.findFirst({
      where: eq(programs.id, data.programId),
      columns: { durationYears: true },
    });

    if (!program) {
      throw new AppError(404, "Program not found");
    }

    return db.transaction(async (tx) => {
      const [created] = await tx.insert(batches).values(data).returning();
      const totalSemesters = program.durationYears * 2;

      await tx.insert(semesters).values(
        Array.from({ length: totalSemesters }, (_, index) => ({
          batchId: created.id,
          name: `Semester ${index + 1}`,
          number: index + 1,
        }))
      );

      return created;
    });
  }

  static async update(id: string, data: Partial<NewBatch>) {
    return db.transaction(async (tx) => {
      const [current] = await tx.select().from(batches)
        .where(eq(batches.id, id)).for("update");
      if (!current) return undefined;

      const programId = data.programId ?? current.programId;
      const yearId = data.academicYearId ?? current.academicYearId;
      if (programId.toLowerCase() !== current.programId || yearId.toLowerCase() !== current.academicYearId) {
        const enrollment = await tx.query.studentEnrollments.findFirst({
          columns: { id: true },
          where: eq(studentEnrollments.batchId, id),
        });
        if (enrollment) {
          throw new AppError(409, "Cannot change the program or year of a batch with enrollments");
        }
      }
      const program = await tx.query.programs.findFirst({
        where: eq(programs.id, programId),
        columns: { durationYears: true },
      });
      if (!program) {
        throw new AppError(404, "Program not found");
      }

      let updated = current;
      if (Object.keys(data).length > 0) {
        const [row] = await tx
          .update(batches)
          .set(data)
          .where(eq(batches.id, id))
          .returning();
        if (!row) return undefined;
        updated = row;
      }

      const totalSemesters = program.durationYears * 2;
      const existingSemesters = await tx.query.semesters.findMany({
        where: eq(semesters.batchId, id),
        orderBy: [desc(semesters.number)],
      });
      const seenNumbers = new Set<number>();
      const semestersToRemove = existingSemesters.filter((semester) => {
        if (
          semester.number < 1 ||
          semester.number > totalSemesters ||
          seenNumbers.has(semester.number)
        ) {
          return true;
        }
        seenNumbers.add(semester.number);
        return false;
      });

      if (semestersToRemove.length > 0) {
        const semesterIds = semestersToRemove.map((semester) => semester.id);
        const courseRef = await tx.query.courses.findFirst({
          where: inArray(courses.semesterId, semesterIds),
          columns: { id: true },
        });
        const curriculumRef = await tx.query.curriculumSubjects.findFirst({
          where: inArray(curriculumSubjects.semesterId, semesterIds),
          columns: { semesterId: true },
        });
        const assignmentRef = await tx.query.facultyAssignments.findFirst({
          where: inArray(facultyAssignments.semesterId, semesterIds),
          columns: { id: true },
        });
        const attendanceRef = await tx.query.attendance.findFirst({
          where: inArray(attendance.semesterId, semesterIds),
          columns: { id: true },
        });

        if (courseRef || curriculumRef || assignmentRef || attendanceRef) {
          throw new AppError(
            409,
            "Cannot reduce the semester count because one or more semesters are in use"
          );
        }

        await tx
          .delete(semesters)
          .where(inArray(semesters.id, semesterIds));
      }

      const missingNumbers = Array.from(
        { length: totalSemesters },
        (_, index) => index + 1
      ).filter((number) => !seenNumbers.has(number));
      if (missingNumbers.length > 0) {
        await tx.insert(semesters).values(
          missingNumbers.map((number) => ({
            batchId: id,
            name: `Semester ${number}`,
            number,
          }))
        );
      }

      if (data.totalFee !== undefined || missingNumbers.length > 0 || semestersToRemove.length > 0) {
        const finalSemesters = await tx.query.semesters.findMany({
          where: eq(semesters.batchId, id),
        });
        if (finalSemesters.length > 0) {
          const totalFeeNum = Number(updated.totalFee || 0);
          const totalFeeStr = totalFeeNum.toFixed(2);
          const semesterFeeStr = (totalFeeNum / finalSemesters.length).toFixed(2);
          await tx
            .update(studentFees)
            .set({ totalFee: totalFeeStr, semesterFee: semesterFeeStr, updatedAt: new Date() })
            .where(eq(studentFees.batchId, id));
        }
      }

      return updated;
    });
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(batches)
      .where(eq(batches.id, id))
      .returning({ id: batches.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(batches);
    return result.total;
  }
}
