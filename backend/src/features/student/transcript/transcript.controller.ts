import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { ExamResultModel, StudentModel } from "../../../models/index";

function scoreToGrade(marks: number, totalMarks: number): { grade: string; points: number } {
  if (totalMarks <= 0) return { grade: "F", points: 0.0 };
  const pct = (marks / totalMarks) * 100;
  if (pct >= 93) return { grade: "A", points: 4.0 };
  if (pct >= 90) return { grade: "A-", points: 3.7 };
  if (pct >= 87) return { grade: "B+", points: 3.3 };
  if (pct >= 83) return { grade: "B", points: 3.0 };
  if (pct >= 80) return { grade: "B-", points: 2.7 };
  if (pct >= 77) return { grade: "C+", points: 2.3 };
  if (pct >= 73) return { grade: "C", points: 2.0 };
  if (pct >= 70) return { grade: "C-", points: 1.7 };
  if (pct >= 60) return { grade: "D", points: 1.0 };
  return { grade: "F", points: 0.0 };
}

export class StudentTranscriptController {
  static async getTranscript(c: Context<AppEnv>) {
    const user = c.get("user");
    const student =
      (await StudentModel.findByUserId(user.id)) ||
      (await StudentModel.findById(user.id));

    const results = student ? await ExamResultModel.findByStudentId(student.id) : [];

    let totalCreditsEarned = 0;
    let totalWeightedPoints = 0;

    const termMap = new Map<
      string,
      Array<{
        code: string;
        name: string;
        credits: number;
        grade: string;
        points: number;
      }>
    >();

    for (const r of results) {
      const term = r.exam?.academicYearId || "Current Term";
      const credits = r.exam?.subject?.credits ?? 0;
      const totalMarks = Number(r.exam?.totalMarks ?? 100);
      const obtained = Number(r.marksObtained);
      const { grade, points } = scoreToGrade(obtained, totalMarks);

      if (!termMap.has(term)) termMap.set(term, []);
      termMap.get(term)!.push({
        code: r.exam?.subject?.code || "SUBJ",
        name: r.exam?.subject?.name || r.exam?.name || "Examination",
        credits,
        grade: r.grade || grade,
        points,
      });

      if (credits > 0) {
        totalCreditsEarned += credits;
        totalWeightedPoints += points * credits;
      }
    }

    const semesters = Array.from(termMap.entries()).map(([term, courses]) => {
      const termCredits = courses.reduce((s, x) => s + x.credits, 0);
      const termPoints = courses.reduce((s, x) => s + x.points * x.credits, 0);
      return {
        term,
        termGpa: termCredits > 0 ? Number((termPoints / termCredits).toFixed(2)) : 0,
        creditsCompleted: termCredits,
        courses,
      };
    });

    const cumulativeGpa =
      totalCreditsEarned > 0
        ? Number((totalWeightedPoints / totalCreditsEarned).toFixed(2))
        : 0;

    const academicStanding =
      results.length === 0
        ? "NO_RECORDS"
        : cumulativeGpa >= 3.5
        ? "DEANS_HONORS_LIST"
        : cumulativeGpa >= 2.0
        ? "GOOD_STANDING"
        : "ACADEMIC_PROBATION";

    return c.json({
      success: true,
      data: {
        cumulativeGpa,
        totalCreditsEarned,
        academicStanding,
        semesters,
        examRecords: results,
      },
    });
  }
}
