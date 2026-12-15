import { Context } from "hono";
import { eq, desc, and, isNull } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import {
  AttendanceModel,
  ExamResultModel,
  EmployeeModel,
} from "../../../models/index";
import { ExamModel, FacultyAssignmentModel } from "./models/index";
import { db } from "../../../db/index";
import {
  studentAttendance,
  examQuestionPapers,
  examResults,
  exams,
} from "../../../db/schema/index";

export class TeacherController {
  static async getSections(c: Context<AppEnv>) {
    const user = c.get("user");
    const employee = await EmployeeModel.findByUserId(user.id);
    const assignments = employee
      ? await FacultyAssignmentModel.findByEmployeeId(employee.id)
      : [];

    return c.json({
      success: true,
      data: assignments,
    });
  }

  static async getAttendance(c: Context<AppEnv>) {
    const { courseId, date, studentId } = c.req.valid("query" as never) as {
      courseId?: string;
      date?: string;
      studentId?: string;
    };

    const conditions = [isNull(studentAttendance.deletedAt)];
    if (courseId) conditions.push(eq(studentAttendance.courseId, courseId));
    if (date) conditions.push(eq(studentAttendance.date, date));
    if (studentId) conditions.push(eq(studentAttendance.studentId, studentId));

    const records = await db.query.studentAttendance.findMany({
      where: and(...conditions),
      orderBy: [desc(studentAttendance.date)],
      limit: 50,
      with: {
        student: true,
        course: true,
      },
    });

    return c.json({
      success: true,
      data: records,
    });
  }

  static async recordAttendance(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      studentId: string;
      courseId: string;
      date: string;
      status: "PRESENT" | "ABSENT" | "LATE";
      remarks?: string;
    };
    const record = await AttendanceModel.create({
      ...data,
      markedByEmployeeId: user.id,
    });
    return c.json({ success: true, data: record }, 201);
  }

  static async getGradebook(c: Context<AppEnv>) {
    const examId = c.req.query("examId");

    if (examId) {
      const results = await ExamResultModel.findByExamId(examId);
      return c.json({ success: true, data: results });
    }

    const results = await db.query.examResults.findMany({
      where: isNull(examResults.deletedAt),
      with: {
        student: true,
        exam: true,
      },
      limit: 50,
    });

    return c.json({
      success: true,
      data: results,
    });
  }

  static async submitGrade(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      examId: string;
      studentId: string;
      marksObtained: number;
      grade?: string;
      remarks?: string;
      isAbsent?: boolean;
    };

    const exam = await ExamModel.findById(data.examId);
    if (!exam) {
      throw new AppError(404, "Exam not found");
    }

    if (
      user.employeeType === "ta_lab_instructor" &&
      (exam.examType === "FINAL" || exam.examType === "MIDTERM")
    ) {
      throw new AppError(
        403,
        "TA/Lab Instructors cannot submit midterm or final exam grades"
      );
    }

    if (exam.status === "COE_VERIFIED" || exam.status === "PUBLISHED") {
      throw new AppError(
        400,
        "Cannot submit marks after CoE verification or publication"
      );
    }

    const result = await ExamResultModel.create({
      examId: data.examId,
      studentId: data.studentId,
      marksObtained: data.marksObtained.toString(),
      grade: data.grade,
      remarks: data.remarks,
      isAbsent: data.isAbsent ?? false,
      gradedBy: user.id,
    });

    if (exam.status === "DRAFT" || exam.status === "SCHEDULED") {
      await db
        .update(exams)
        .set({ status: "MARKS_SUBMITTED", updatedAt: new Date() })
        .where(eq(exams.id, exam.id));
    }

    return c.json({ success: true, data: result }, 201);
  }

  static async getQuestionPapers(c: Context<AppEnv>) {
    const user = c.get("user");
    if (user.employeeType === "ta_lab_instructor") {
      throw new AppError(
        403,
        "TA/Lab Instructors are not permitted to access exam question papers"
      );
    }

    const employee = await EmployeeModel.findByUserId(user.id);
    if (!employee && user.role !== "admin") {
      return c.json({ success: true, data: [] });
    }

    const papers = await db.query.examQuestionPapers.findMany({
      where: employee ? eq(examQuestionPapers.submittedBy, employee.id) : undefined,
      orderBy: [desc(examQuestionPapers.createdAt)],
      with: { exam: true, subject: true },
    });

    return c.json({ success: true, data: papers });
  }

  static async createQuestionPaper(c: Context<AppEnv>) {
    const user = c.get("user");
    if (user.employeeType === "ta_lab_instructor") {
      throw new AppError(
        403,
        "TA/Lab Instructors cannot draft exam question papers"
      );
    }

    const employee = await EmployeeModel.findByUserId(user.id);
    if (!employee) {
      throw new AppError(404, "Employee profile not found");
    }

    const data = c.req.valid("json" as never) as {
      examId: string;
      subjectId: string;
      filePath: string;
      contentHash?: string;
      version?: number;
    };

    const existing = await db.query.examQuestionPapers.findMany({
      where: eq(examQuestionPapers.examId, data.examId),
    });
    const nextVersion =
      data.version ??
      existing.reduce((max, p) => Math.max(max, p.version), 0) + 1;

    const [created] = await db
      .insert(examQuestionPapers)
      .values({
        examId: data.examId,
        subjectId: data.subjectId,
        submittedBy: employee.id,
        filePath: data.filePath,
        contentHash: data.contentHash ?? null,
        version: nextVersion,
        status: "DRAFT",
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async updateQuestionPaper(c: Context<AppEnv>) {
    const user = c.get("user");
    if (user.employeeType === "ta_lab_instructor") {
      throw new AppError(403, "TA/Lab Instructors cannot edit question papers");
    }

    const id = c.req.param("id")!;
    const data = c.req.valid("json" as never) as {
      filePath?: string;
      contentHash?: string;
    };

    const paper = await db.query.examQuestionPapers.findFirst({
      where: eq(examQuestionPapers.id, id),
    });
    if (!paper) throw new AppError(404, "Question paper not found");

    if (paper.status !== "DRAFT" && paper.status !== "REVISION_REQUESTED") {
      throw new AppError(
        400,
        `Cannot edit question paper in status '${paper.status}'`
      );
    }

    const [updated] = await db
      .update(examQuestionPapers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(examQuestionPapers.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }

  static async submitQuestionPaper(c: Context<AppEnv>) {
    const user = c.get("user");
    if (user.employeeType === "ta_lab_instructor") {
      throw new AppError(
        403,
        "TA/Lab Instructors cannot submit exam question papers"
      );
    }

    const id = c.req.param("id")!;
    const paper = await db.query.examQuestionPapers.findFirst({
      where: eq(examQuestionPapers.id, id),
    });
    if (!paper) throw new AppError(404, "Question paper not found");

    if (paper.status !== "DRAFT" && paper.status !== "REVISION_REQUESTED") {
      throw new AppError(
        400,
        `Only DRAFT or REVISION_REQUESTED papers can be submitted (current: '${paper.status}')`
      );
    }

    const [updated] = await db
      .update(examQuestionPapers)
      .set({ status: "SUBMITTED_FOR_MODERATION", updatedAt: new Date() })
      .where(eq(examQuestionPapers.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }
}
