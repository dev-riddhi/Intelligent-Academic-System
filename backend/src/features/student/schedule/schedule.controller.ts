import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentModel } from "../../../models/index";
import { TimetableModel } from "./timetable.model";
import { AcademicYearModel } from "../../admin/departments/models/index";

export class StudentScheduleController {
  static async getSchedule(c: Context<AppEnv>) {
    const user = c.get("user");
    const [student, currentYear] = await Promise.all([
      StudentModel.findByUserId(user.id),
      AcademicYearModel.findCurrent(),
    ]);

    const activeEnrollment = student?.enrollments?.find(
      (e) => e.status === "ACTIVE" && e.classId
    );

    let weeklySchedule: Array<{
      day: string;
      slots: Array<{
        time: string;
        course: string;
        instructor: string;
        room: string;
        type: string;
      }>;
    }> = [];

    if (activeEnrollment?.classId) {
      const slots = await TimetableModel.findByClassId(activeEnrollment.classId);
      const grouped = new Map<
        string,
        Array<{
          time: string;
          course: string;
          instructor: string;
          room: string;
          type: string;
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
          instructor: s.faculty?.designation || "Assigned Faculty",
          room: s.roomNumber || "TBA",
          type: s.subject?.subjectType || "LECTURE",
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
        term: currentYear?.name ?? null,
        weeklySchedule,
      },
    });
  }
}
