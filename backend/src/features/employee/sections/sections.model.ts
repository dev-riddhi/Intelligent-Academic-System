import { db } from "../../../db";
import { asc, eq } from "drizzle-orm";
import { employees, facultyAssignments, timetables } from "../../../db/schema";
export class SectionsModel {
  static async list(userId: string, admin: boolean) {
    const employee = await db.query.employees.findFirst({ where: eq(employees.userId, userId), columns: { id: true } });
    if (!admin && !employee) return [];
    return db.query.facultyAssignments.findMany({
      where: admin ? undefined : eq(facultyAssignments.employeeId, employee!.id),
      with: { subject: true, batch: true, semester: true, academicYear: true },
    });
  }
}
