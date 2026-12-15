import { TimetableModel } from "./timetable.model";

export const DAYS_OF_WEEK = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export interface WeeklyCalendarSlot {
  subject: string;
  subjectCode: string;
  teacherName: string | null;
  time: {
    start: string;
    end: string;
  };
}

export type WeeklyCalendar = Record<DayOfWeek, WeeklyCalendarSlot[]>;

function formatTeacherName(
  faculty?: {
    name?: string | null;
    employeeCode?: string | null;
  } | null
): string | null {
  if (!faculty) return null;
  if (faculty.name && faculty.name.trim().length > 0) {
    return faculty.name.trim();
  }
  return faculty.employeeCode ?? null;
}

export function createEmptyWeeklyCalendar(): WeeklyCalendar {
  return {
    MONDAY: [],
    TUESDAY: [],
    WEDNESDAY: [],
    THURSDAY: [],
    FRIDAY: [],
    SATURDAY: [],
    SUNDAY: [],
  };
}

export async function buildWeeklyCalendarForClass(
  classId?: string | null
): Promise<WeeklyCalendar> {
  const calendar = createEmptyWeeklyCalendar();
  if (!classId) {
    return calendar;
  }

  const slots = await TimetableModel.findByClassId(classId);

  for (const slot of slots) {
    const day = slot.dayOfWeek as DayOfWeek;
    if (!calendar[day]) {
      continue;
    }
    calendar[day].push({
      subject: slot.subject?.name ?? "Unknown Subject",
      subjectCode: slot.subject?.code ?? "",
      teacherName: formatTeacherName(slot.faculty),
      time: {
        start: String(slot.startTime),
        end: String(slot.endTime),
      },
    });
  }

  return calendar;
}
