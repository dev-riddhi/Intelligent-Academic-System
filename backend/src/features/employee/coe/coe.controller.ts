import { Context } from "hono";
import { and, desc, eq, inArray, isNull, lt, sql } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import {
  examAdmitCards,
  examModerationCommittees,
  examQuestionPapers,
  examSchedules,
  exams,
  feeInvoices,
  libraryBorrowings,
  students,
} from "../../../db/schema/index";

export class CoeController {
  static async listExams(c: Context<AppEnv>) {
    const data = await db.query.exams.findMany({
      where: isNull(exams.deletedAt),
      orderBy: [desc(exams.date)],
      limit: 50,
      with: { subject: true, academicYear: true },
    });
    return c.json({ success: true, data });
  }

  static async createExam(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      subjectId: string;
      academicYearId: string;
      name: string;
      examType: "MIDTERM" | "FINAL" | "QUIZ" | "ASSIGNMENT" | "PRACTICAL";
      date: string;
      totalMarks: number;
      passingMarks: number;
    };

    const [created] = await db
      .insert(exams)
      .values({
        subjectId: data.subjectId,
        academicYearId: data.academicYearId,
        name: data.name,
        examType: data.examType,
        date: data.date,
        totalMarks: data.totalMarks.toFixed(2),
        passingMarks: data.passingMarks.toFixed(2),
        status: "DRAFT",
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async verifyExam(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const exam = await db.query.exams.findFirst({
      where: and(eq(exams.id, id), isNull(exams.deletedAt)),
    });
    if (!exam) throw new AppError(404, "Exam not found");
    if (exam.status !== "MARKS_SUBMITTED") {
      throw new AppError(
        400,
        `Exam must be in MARKS_SUBMITTED status to verify (current: '${exam.status}')`
      );
    }

    const [updated] = await db
      .update(exams)
      .set({ status: "COE_VERIFIED", updatedAt: new Date() })
      .where(eq(exams.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async publishExamResults(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;
    const exam = await db.query.exams.findFirst({
      where: and(eq(exams.id, id), isNull(exams.deletedAt)),
    });
    if (!exam) throw new AppError(404, "Exam not found");
    if (exam.status !== "COE_VERIFIED") {
      throw new AppError(
        400,
        `Exam must be COE_VERIFIED before publishing results (current: '${exam.status}')`
      );
    }

    const [updated] = await db
      .update(exams)
      .set({
        status: "PUBLISHED",
        publishedBy: user.id,
        publishedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(exams.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async listSchedules(c: Context<AppEnv>) {
    const data = await db.query.examSchedules.findMany({
      orderBy: [desc(examSchedules.examDate)],
      limit: 50,
      with: { exam: true, class: true, room: true, invigilator: true },
    });
    return c.json({ success: true, data });
  }

  static async createSchedule(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      examId: string;
      classId?: string;
      roomId?: string;
      invigilatorId?: string;
      examDate: string;
      startTime: string;
      endTime: string;
    };

    if (data.roomId) {
      const conflicts = await db.query.examSchedules.findMany({
        where: and(
          eq(examSchedules.roomId, data.roomId),
          eq(examSchedules.examDate, data.examDate)
        ),
      });
      const overlaps = conflicts.some(
        (s) => s.startTime < data.endTime && s.endTime > data.startTime
      );
      if (overlaps) {
        throw new AppError(
          409,
          "Room already has an overlapping exam schedule on that date and time"
        );
      }
    }

    const [created] = await db
      .insert(examSchedules)
      .values({
        examId: data.examId,
        classId: data.classId ?? null,
        roomId: data.roomId ?? null,
        invigilatorId: data.invigilatorId ?? null,
        createdBy: user.id,
        examDate: data.examDate,
        startTime: data.startTime,
        endTime: data.endTime,
        status: "DRAFT",
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async publishSchedule(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const existing = await db.query.examSchedules.findFirst({
      where: eq(examSchedules.id, id),
    });
    if (!existing) throw new AppError(404, "Exam schedule not found");

    const [updated] = await db
      .update(examSchedules)
      .set({ status: "PUBLISHED", updatedAt: new Date() })
      .where(eq(examSchedules.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async listModerationCommittee(c: Context<AppEnv>) {
    const data = await db.query.examModerationCommittees.findMany({
      orderBy: [desc(examModerationCommittees.createdAt)],
      limit: 50,
      with: { department: true, academicYear: true, exam: true, employee: true },
    });
    return c.json({ success: true, data });
  }

  static async assignModerationMember(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      departmentId: string;
      academicYearId: string;
      examId?: string;
      employeeId?: string;
      externalName?: string;
      externalEmail?: string;
      externalInstitution?: string;
      role: "INTERNAL_MODERATOR" | "EXTERNAL_EXAMINER";
    };

    const [created] = await db
      .insert(examModerationCommittees)
      .values({
        departmentId: data.departmentId,
        academicYearId: data.academicYearId,
        examId: data.examId ?? null,
        employeeId: data.employeeId ?? null,
        externalName: data.externalName ?? null,
        externalEmail: data.externalEmail ?? null,
        externalInstitution: data.externalInstitution ?? null,
        role: data.role,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async listQuestionPapers(c: Context<AppEnv>) {
    const data = await db.query.examQuestionPapers.findMany({
      orderBy: [desc(examQuestionPapers.createdAt)],
      limit: 50,
      with: { exam: true, subject: true, submittedByEmployee: true },
    });
    return c.json({ success: true, data });
  }

  static async approveQuestionPaper(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;
    const paper = await db.query.examQuestionPapers.findFirst({
      where: eq(examQuestionPapers.id, id),
    });
    if (!paper) throw new AppError(404, "Question paper not found");
    if (paper.status !== "MODERATED") {
      throw new AppError(
        400,
        `Question paper must be MODERATED before CoE approval (current: '${paper.status}')`
      );
    }

    const [updated] = await db
      .update(examQuestionPapers)
      .set({
        status: "COE_APPROVED",
        coeApprovedBy: user.id,
        coeApprovedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(examQuestionPapers.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async publishQuestionPaper(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const paper = await db.query.examQuestionPapers.findFirst({
      where: eq(examQuestionPapers.id, id),
    });
    if (!paper) throw new AppError(404, "Question paper not found");
    if (paper.status !== "COE_APPROVED") {
      throw new AppError(
        400,
        `Question paper must be COE_APPROVED before publishing (current: '${paper.status}')`
      );
    }

    const [updated] = await db
      .update(examQuestionPapers)
      .set({ status: "PUBLISHED", updatedAt: new Date() })
      .where(eq(examQuestionPapers.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async listAdmitCards(c: Context<AppEnv>) {
    const data = await db.query.examAdmitCards.findMany({
      orderBy: [desc(examAdmitCards.createdAt)],
      limit: 50,
      with: { student: true, academicYear: true, semester: true },
    });
    return c.json({ success: true, data });
  }

  static async issueAdmitCard(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      studentId: string;
      academicYearId: string;
      semesterId: string;
      attendanceCleared: boolean;
    };

    const student = await db.query.students.findFirst({
      where: and(eq(students.id, data.studentId), isNull(students.deletedAt)),
    });
    if (!student) throw new AppError(404, "Student not found");

    const [unpaidInvoices, overdueOrFinedBorrowings] = await Promise.all([
      db.query.feeInvoices.findMany({
        where: and(
          eq(feeInvoices.studentId, data.studentId),
          eq(feeInvoices.academicYearId, data.academicYearId),
          inArray(feeInvoices.status, ["UNPAID", "PARTIALLY_PAID"]),
          isNull(feeInvoices.deletedAt)
        ),
      }),
      db.query.libraryBorrowings.findMany({
        where: and(
          eq(libraryBorrowings.borrowerUserId, student.id),
          isNull(libraryBorrowings.returnedAt),
          lt(libraryBorrowings.dueAt, new Date())
        ),
      }),
    ]);

    const financeCleared = unpaidInvoices.length === 0;
    const libraryCleared = overdueOrFinedBorrowings.length === 0;
    const attendanceCleared = data.attendanceCleared;

    if (!financeCleared || !libraryCleared || !attendanceCleared) {
      return c.json(
        {
          success: false,
          error: "Admit card blocked due to pending clearances",
          data: {
            financeCleared,
            libraryCleared,
            attendanceCleared,
          },
        },
        400
      );
    }

    const admitNumber = `ADM-${Date.now()}-${student.studentCode.slice(0, 12)}`;
    const [created] = await db
      .insert(examAdmitCards)
      .values({
        studentId: data.studentId,
        academicYearId: data.academicYearId,
        semesterId: data.semesterId,
        admitNumber,
        financeCleared,
        libraryCleared,
        attendanceCleared,
        isIssued: true,
        issuedBy: user.id,
        issuedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [
          examAdmitCards.studentId,
          examAdmitCards.academicYearId,
          examAdmitCards.semesterId,
        ],
        set: {
          financeCleared,
          libraryCleared,
          attendanceCleared,
          isIssued: true,
          issuedBy: user.id,
          issuedAt: new Date(),
          updatedAt: new Date(),
        },
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }
}
