import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AttendanceModel, StudentModel } from "../../../models/index";

interface SubjectAttendanceItem {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectType: string;
  credits: number;
  totalCount: number;
  attended: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
  records: Array<{
    id: string;
    date: string;
    status: string;
    remarks: string | null;
  }>;
}

interface SemesterAttendanceSummary {
  semester: number;
  isUpcoming: boolean;
  totalClasses: number | null;
  attended: number | null;
  present: number | null;
  absent: number | null;
  late: number | null;
  excused: number | null;
  percentage: number | null;
}

interface SemesterAttendanceDetail extends SemesterAttendanceSummary {
  subjects: SubjectAttendanceItem[];
}

function buildAttendanceSummaryAndDetails(
  currentSemester: number,
  totalSemesters: number,
  records: Awaited<ReturnType<typeof AttendanceModel.findByStudentId>>
): {
  overall: {
    totalClasses: number;
    attended: number;
    present: number;
    absent: number;
    late: number;
    excused: number;
    percentage: number;
  };
  semesters: SemesterAttendanceSummary[];
  semesterDetails: SemesterAttendanceDetail[];
} {
  const recordsBySemester = new Map<
    number,
    typeof records
  >();

  for (const r of records) {
    const sem = currentSemester;
    const list = recordsBySemester.get(sem) ?? [];
    list.push(r);
    recordsBySemester.set(sem, list);
  }

  const maxRecordedSemester =
    recordsBySemester.size > 0
      ? Math.max(...Array.from(recordsBySemester.keys()))
      : 0;
  const maxSemester = Math.max(totalSemesters, currentSemester, maxRecordedSemester);

  let overallTotal = 0;
  let overallAttended = 0;
  let overallPresent = 0;
  let overallAbsent = 0;
  let overallLate = 0;
  let overallExcused = 0;

  const semesters: SemesterAttendanceSummary[] = [];
  const semesterDetails: SemesterAttendanceDetail[] = [];

  for (let sem = 1; sem <= maxSemester; sem++) {
    const semRecords = recordsBySemester.get(sem) ?? [];
    const isUpcoming = sem > currentSemester && semRecords.length === 0;

    if (isUpcoming) {
      const blankSummary: SemesterAttendanceSummary = {
        semester: sem,
        isUpcoming: true,
        totalClasses: null,
        attended: null,
        present: null,
        absent: null,
        late: null,
        excused: null,
        percentage: null,
      };
      semesters.push(blankSummary);
      semesterDetails.push({
        ...blankSummary,
        subjects: [],
      });
      continue;
    }

    const totalClasses = semRecords.length;
    const present = semRecords.filter((r) => r.status === "PRESENT").length;
    const late = semRecords.filter((r) => r.status === "LATE").length;
    const absent = semRecords.filter((r) => r.status === "ABSENT").length;
    const excused = 0;
    const attended = present + late;
    const percentage =
      totalClasses > 0
        ? Number(((attended / totalClasses) * 100).toFixed(1))
        : 0;

    overallTotal += totalClasses;
    overallAttended += attended;
    overallPresent += present;
    overallAbsent += absent;
    overallLate += late;
    overallExcused += excused;

    const subjectMap = new Map<string, SubjectAttendanceItem>();
    for (const r of semRecords) {
      const subId = r.courseId;
      const existing = subjectMap.get(subId) ?? {
        subjectId: subId,
        subjectCode: r.course?.code ?? "",
        subjectName: r.course?.name ?? "Unknown Course",
        subjectType: "THEORY",
        credits: r.course?.credits ?? 0,
        totalCount: 0,
        attended: 0,
        present: 0,
        absent: 0,
        late: 0,
        excused: 0,
        percentage: 0,
        records: [],
      };

      existing.totalCount += 1;
      if (r.status === "PRESENT") {
        existing.present += 1;
        existing.attended += 1;
      } else if (r.status === "LATE") {
        existing.late += 1;
        existing.attended += 1;
      } else if (r.status === "ABSENT") {
        existing.absent += 1;
      }

      existing.percentage =
        existing.totalCount > 0
          ? Number(((existing.attended / existing.totalCount) * 100).toFixed(1))
          : 0;

      existing.records.push({
        id: r.id,
        date: r.date,
        status: r.status,
        remarks: r.remarks ?? null,
      });

      subjectMap.set(subId, existing);
    }

    const summary: SemesterAttendanceSummary = {
      semester: sem,
      isUpcoming: false,
      totalClasses,
      attended,
      present,
      absent,
      late,
      excused,
      percentage,
    };

    semesters.push(summary);
    semesterDetails.push({
      ...summary,
      subjects: Array.from(subjectMap.values()).sort((a, b) =>
        a.subjectCode.localeCompare(b.subjectCode)
      ),
    });
  }

  return {
    overall: {
      totalClasses: overallTotal,
      attended: overallAttended,
      present: overallPresent,
      absent: overallAbsent,
      late: overallLate,
      excused: overallExcused,
      percentage:
        overallTotal > 0
          ? Number(((overallAttended / overallTotal) * 100).toFixed(1))
          : 0,
    },
    semesters,
    semesterDetails,
  };
}

function resolveSemesterContext(
  student: NonNullable<Awaited<ReturnType<typeof StudentModel.findByUserId>>>
) {
  const activeEnrollment =
    student.enrollments?.find((e) => e.status === "ACTIVE") ||
    student.enrollments?.[0] ||
    null;
  const currentSemester = activeEnrollment?.class?.semester ?? 1;
  const durationYears = Number(activeEnrollment?.program?.durationYears ?? 0);
  const totalSemesters =
    durationYears > 0 ? durationYears * 2 : currentSemester;

  return { currentSemester, totalSemesters };
}

export class StudentAttendanceController {
  static async getAttendance(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const { currentSemester, totalSemesters } = resolveSemesterContext(student);
    const records = await AttendanceModel.findByStudentId(student.id);
    const { overall, semesters } = buildAttendanceSummaryAndDetails(
      currentSemester,
      totalSemesters,
      records
    );

    return c.json({
      success: true,
      data: {
        currentSemester,
        overall,
        semesters,
      },
    });
  }

  static async getAllSemestersDetail(c: Context<AppEnv>) {
    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const { currentSemester, totalSemesters } = resolveSemesterContext(student);
    const records = await AttendanceModel.findByStudentId(student.id);
    const { semesterDetails } = buildAttendanceSummaryAndDetails(
      currentSemester,
      totalSemesters,
      records
    );

    return c.json({
      success: true,
      data: {
        currentSemester,
        semesters: semesterDetails,
      },
    });
  }

  static async getSemesterDetail(c: Context<AppEnv>) {
    const semesterParam = Number(c.req.param("semester"));
    if (!Number.isInteger(semesterParam) || semesterParam < 1) {
      return c.json(
        { success: false, message: "Invalid semester number" },
        400
      );
    }

    const user = c.get("user");
    const student = await StudentModel.findByUserId(user.id);
    if (!student) {
      return c.json(
        { success: false, message: "Student profile not found" },
        404
      );
    }

    const { currentSemester, totalSemesters } = resolveSemesterContext(student);
    const records = await AttendanceModel.findByStudentId(student.id);
    const { semesterDetails } = buildAttendanceSummaryAndDetails(
      currentSemester,
      totalSemesters,
      records
    );

    const detail = semesterDetails.find((s) => s.semester === semesterParam);
    if (!detail) {
      return c.json(
        { success: false, message: "Semester not found for student program" },
        404
      );
    }

    return c.json({
      success: true,
      data: detail,
    });
  }
}
