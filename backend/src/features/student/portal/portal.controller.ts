import { Context } from "hono";
import { eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { db } from "../../../db/index";
import {
  curriculums,
  curriculumSubjects,
  semesters,
} from "../../../db/schema/index";
import {
  StudentModel,
  ExamResultModel,
  FeePaymentModel,
} from "../../../models/index";
import { buildWeeklyCalendarForClass } from "../schedule/schedule.helper";
import { computeStudentTuitionSummary } from "../tuition/tuition.helper";

function scoreToGradePoints(scorePercent: number): number {
  if (scorePercent >= 90) return 4.0;
  if (scorePercent >= 80) return 3.5;
  if (scorePercent >= 70) return 3.0;
  if (scorePercent >= 60) return 2.5;
  if (scorePercent >= 50) return 2.0;
  return 0.0;
}

export class StudentPortalController {
  static async getPortal(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const activeEnrollment =
      student.enrollments?.find((e) => e.status === "ACTIVE") ||
      student.enrollments?.[0] ||
      null;
    const currentSemester = activeEnrollment?.class?.semester ?? 1;
    const programId = activeEnrollment?.program?.id;

    const [examResults, payments, weeklyCalendar, curriculumRows] =
      await Promise.all([
        ExamResultModel.findByStudentId(student.id),
        FeePaymentModel.findByStudentId(student.id),
        buildWeeklyCalendarForClass(activeEnrollment?.class?.id),
        programId
          ? db
              .select({
                academicYearId: curriculums.academicYearId,
                subjectId: curriculumSubjects.subjectId,
                semesterNumber: semesters.number,
              })
              .from(curriculums)
              .innerJoin(
                curriculumSubjects,
                eq(curriculumSubjects.curriculumId, curriculums.id)
              )
              .innerJoin(
                semesters,
                eq(semesters.id, curriculumSubjects.semesterId)
              )
              .where(eq(curriculums.programId, programId))
          : Promise.resolve([]),
      ]);

    const enrollmentSemesterByYear = new Map<string, number>();
    for (const enrollment of student.enrollments ?? []) {
      if (enrollment.academicYearId && enrollment.class?.semester) {
        enrollmentSemesterByYear.set(
          enrollment.academicYearId,
          enrollment.class.semester
        );
      }
    }

    const curriculumSemByYearSubject = new Map<string, number>();
    const curriculumSemBySubject = new Map<string, number>();
    for (const row of curriculumRows) {
      curriculumSemByYearSubject.set(
        `${row.academicYearId}:${row.subjectId}`,
        row.semesterNumber
      );
      if (!curriculumSemBySubject.has(row.subjectId)) {
        curriculumSemBySubject.set(row.subjectId, row.semesterNumber);
      }
    }

    // Aggregate exam results by semester and calculate CGPA, last-semester SGPA, and earned credits.
    let totalWeightedPoints = 0;
    let totalAttemptedCredits = 0;
    const passedSubjectIds = new Set<string>();
    let totalEarnedCredits = 0;

    const semesterStats = new Map<
      number,
      { weightedPoints: number; attemptedCredits: number }
    >();

    for (const r of examResults) {
      const subjectId = r.exam?.subjectId;
      const credits = r.exam?.subject?.credits || 3;
      const totalMarks = Number(r.exam?.totalMarks || 100);
      const obtained = Number(r.marksObtained || 0);
      const scorePercent = totalMarks > 0 ? (obtained / totalMarks) * 100 : 0;
      const points = r.isAbsent ? 0 : scoreToGradePoints(scorePercent);

      totalWeightedPoints += points * credits;
      totalAttemptedCredits += credits;

      if (points > 0 && subjectId && !passedSubjectIds.has(subjectId)) {
        passedSubjectIds.add(subjectId);
        totalEarnedCredits += credits;
      }

      const acadYearId = r.exam?.academicYearId;
      const resolvedSemester =
        (acadYearId && subjectId
          ? curriculumSemByYearSubject.get(`${acadYearId}:${subjectId}`)
          : undefined) ??
        (subjectId ? curriculumSemBySubject.get(subjectId) : undefined) ??
        (acadYearId ? enrollmentSemesterByYear.get(acadYearId) : undefined) ??
        currentSemester;

      const bucket = semesterStats.get(resolvedSemester) ?? {
        weightedPoints: 0,
        attemptedCredits: 0,
      };
      bucket.weightedPoints += points * credits;
      bucket.attemptedCredits += credits;
      semesterStats.set(resolvedSemester, bucket);
    }

    const cumulativeGpa =
      totalAttemptedCredits > 0
        ? Number((totalWeightedPoints / totalAttemptedCredits).toFixed(2))
        : 0;

    const recordedSemesters = Array.from(semesterStats.keys()).sort(
      (a, b) => a - b
    );
    const priorSemesters = recordedSemesters.filter(
      (sem) => sem < currentSemester
    );
    const lastSemesterNumber =
      priorSemesters.length > 0
        ? priorSemesters[priorSemesters.length - 1]
        : recordedSemesters.length > 0
          ? recordedSemesters[recordedSemesters.length - 1]
          : null;

    let lastSemesterSgpa = 0;
    if (lastSemesterNumber !== null) {
      const stat = semesterStats.get(lastSemesterNumber);
      if (stat && stat.attemptedCredits > 0) {
        lastSemesterSgpa = Number(
          (stat.weightedPoints / stat.attemptedCredits).toFixed(2)
        );
      }
    }

    const tuitionSummary = computeStudentTuitionSummary(
      student.enrollments,
      payments
    );

    return c.json({
      success: true,
      data: {
        cumulativeGpa,
        lastSemesterSgpa,
        credit: totalEarnedCredits,
        upcomingSemesterPayment: tuitionSummary.upcomingSemesterPayment,
        weeklyCalendar,
      },
    });
  }
}
