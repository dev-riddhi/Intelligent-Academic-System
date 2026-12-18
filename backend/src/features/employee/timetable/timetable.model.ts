import { db } from "../../../db";
import { asc, eq } from "drizzle-orm";
import { employees, facultyAssignments, timetables } from "../../../db/schema";
export class TimetableModel {
  static async list(userId: string, admin: boolean) {
    const employee = await db.query.employees.findFirst({ where: eq(employees.userId, userId), columns: { id: true } });
    if (!admin && !employee) return [];
    return db.query.timetables.findMany({
      where: admin ? undefined : eq(timetables.facultyId, employee!.id),
      orderBy: [asc(timetables.dayOfWeek), asc(timetables.startTime)],
      with: {
        class: { with: { batch: true } },
        batch: true,
        semester: true,
        subject: true,
        faculty: { with: { user: { columns: { firstName: true, lastName: true } } } },
      },
    });
  }
}
