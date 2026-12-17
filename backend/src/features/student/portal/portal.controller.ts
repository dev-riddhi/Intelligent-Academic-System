import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { StudentModel } from "./student.model";
import { ExamResultModel } from "./exam-result.model";

function scoreToGradePoints(marks: number, totalMarks: number): number {
  if (totalMarks <= 0) return 0;
  const pct = (marks / totalMarks) * 100;
  if (pct >= 93) return 4.0;
  if (pct >= 90) return 3.7;
  if (pct >= 87) return 3.3;
  if (pct >= 83) return 3.0;
  if (pct >= 80) return 2.7;
  if (pct >= 77) return 2.3;
  if (pct >= 73) return 2.0;
  if (pct >= 70) return 1.7;
  if (pct >= 60) return 1.0;
  return 0.0;
}

export class StudentPortalController {
  static async getPortal(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    if (!student) {
      throw new AppError(404, "Student profile not found for current user");
    }

    const examResults = await ExamResultModel.findByStudentId(student.id);
    const activeEnrollment =
      student.enrollments?.find((e) => e.status === "ACTIVE") ||
      student.enrollments?.[0];

    let totalCreditsCompleted = 0;
    let totalWeightedPoints = 0;

    for (const r of examResults) {
      const credits = r.exam?.subject?.credits ?? 0;
      const totalMarks = Number(r.exam?.totalMarks ?? 100);
      const obtained = Number(r.marksObtained);
      const pts = scoreToGradePoints(obtained, totalMarks);
      if (credits > 0) {
        totalCreditsCompleted += credits;
        totalWeightedPoints += pts * credits;
      }
    }

    const cumulativeGpa =
      totalCreditsCompleted > 0
        ? Number((totalWeightedPoints / totalCreditsCompleted).toFixed(2))
        : 0;

    return c.json({
      success: true,
      data: {
        id: student.id,
        userId: student.userId,
        name: student.user
          ? `${student.user.firstName} ${student.user.lastName}`.trim()
          : user.name || "",
        email: student.user?.email || user.email,
        rollNumber: student.rollNumber,
        studentCode: student.studentCode,
        status: activeEnrollment?.status || "UNENROLLED",
        degreeTrack: activeEnrollment?.program?.name ?? null,
        academicYear: activeEnrollment?.academicYear?.name ?? null,
        batchName: activeEnrollment?.batch?.name ?? null,
        className: activeEnrollment?.class
          ? `${activeEnrollment.class.name} · Sec ${activeEnrollment.class.section}`
          : null,
        cumulativeGpa,
        totalCreditsCompleted,
        academicAdvisor: null,
      },
    });
  }
}
