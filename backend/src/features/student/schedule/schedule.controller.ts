import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentModel } from "./student.model";
import { TimetableModel } from "./timetable.model";

export class StudentScheduleController {
  static async getSchedule(c: Context<AppEnv>) {
    const user = c.get("user");
    const [student, currentYear] = await Promise.all([
      StudentModel.findByUserId(user.id),
      TimetableModel.findCurrentAcademicYear(),
    ]);

    const activeEnrollment = student?.enrollments?.find(
      (e) => e.status === "ACTIVE" && e.batchId
    );

    let weeklySchedule: Array<{
      day: string;
      slots: Array<{
        time: string;
        course: string;
        instructor: string;
        room: string;
        type: string;
        className: string;
      }>;
    }> = [];

    if (activeEnrollment?.batchId) {
      const slots = await TimetableModel.findMany({
        batchId: activeEnrollment.batchId,
        classId: activeEnrollment.classId,
      });
      const grouped = new Map<
        string,
        Array<{
          time: string;
          course: string;
          instructor: string;
          room: string;
          type: string;
          className: string;
        }>
      >();

      for (const s of slots) {
        const day = s.dayOfWeek;
        if (!grouped.has(day)) grouped.set(day, []);
        grouped.get(day)!.push({
          time: `${s.startTime} - ${s.endTime}`,
          course: s.subject
            ? `${s.subject.code} ${s.subject.name}`
            : "Scheduled Session",
          instructor: s.faculty?.user
            ? `${s.faculty.user.firstName} ${s.faculty.user.lastName}`.trim()
            : s.faculty?.designation || "Assigned Faculty",
          room: s.roomNumber || "TBA",
          type: s.subject?.subjectType || "LECTURE",
          className: `${s.class?.name || "Class"} · Sec ${s.class?.section || "A"}`,
        });
      }

      weeklySchedule = Array.from(grouped.entries()).map(([day, daySlots]) => ({
        day,
        slots: daySlots,
      }));
    }

    return c.json({
      success: true,
      data: {
        term: activeEnrollment?.academicYear?.name ?? currentYear?.name ?? null,
        weeklySchedule,
      },
    });
  }
}
