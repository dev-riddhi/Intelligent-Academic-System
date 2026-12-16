import { count, eq } from "drizzle-orm";
import { db } from "../../../db";
import { academicYears, attendance, courses, employees, students, users } from "../../../db/schema";

export class AdminSystemModel {
  static async getAccreditationCounts() {
    const [[faculty], [course], [student], [totalUsers], [verifiedUsers], [attendanceCount]] = await Promise.all([
      db.select({ total: count() }).from(employees).where(eq(employees.isFaculty, true)),
      db.select({ total: count() }).from(courses),
      db.select({ total: count() }).from(students),
      db.select({ total: count() }).from(users),
      db.select({ total: count() }).from(users).where(eq(users.isVerified, true)),
      db.select({ total: count() }).from(attendance),
    ]);
    return { totalFaculty: faculty.total, totalCourses: course.total, totalStudents: student.total, totalUsers: totalUsers.total, verifiedUsers: verifiedUsers.total, attendanceCount: attendanceCount.total };
  }

  static async getCurrentTerm() {
    const year = await db.query.academicYears.findFirst({ where: eq(academicYears.isCurrent, true) });
    return year?.name ?? null;
  }
}
