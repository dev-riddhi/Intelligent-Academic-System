import { count, eq, sum, sql } from "drizzle-orm";
import { db } from "../../../db";
import { attendance, batches, courses, departments, employees, feePayments, studentEnrollments, students, users, academicYears } from "../../../db/schema";

export class AdminDashboardModel {
  static async isHealthy() { try { await db.execute(sql`SELECT 1`); return true; } catch { return false; } }
  static async getStats() {
    const [[studentCount], [facultyCount], [courseCount], [departmentCount], [attendanceTotal], [attendancePresent], currentYear] = await Promise.all([
      db.select({ total: count() }).from(students),
      db.select({ total: count() }).from(employees).where(eq(employees.isFaculty, true)),
      db.select({ total: count() }).from(courses),
      db.select({ total: count() }).from(departments),
      db.select({ total: count() }).from(attendance),
      db.select({ total: count() }).from(attendance).where(eq(attendance.status, "PRESENT")),
      db.query.academicYears.findFirst({ where: eq(academicYears.isCurrent, true) }),
    ]);
    const rate = attendanceTotal.total ? (attendancePresent.total / attendanceTotal.total) * 100 : 0;
    return { totalStudents: studentCount.total, totalFaculty: facultyCount.total, totalCourses: courseCount.total, totalDepartments: departmentCount.total, attendanceRate: rate.toFixed(1), activeTerm: currentYear?.name ?? null };
  }

  static async getMetrics() {
    const [[totalEnrollments], [activeEnrollments], [completedEnrollments], [totalBatches], [feeTotal], [totalStudents], [totalFaculty]] = await Promise.all([
      db.select({ total: count() }).from(studentEnrollments),
      db.select({ total: count() }).from(studentEnrollments).where(eq(studentEnrollments.status, "ACTIVE")),
      db.select({ total: count() }).from(studentEnrollments).where(eq(studentEnrollments.status, "COMPLETED")),
      db.select({ total: count() }).from(batches),
      db.select({ total: sum(feePayments.amount) }).from(feePayments).where(eq(feePayments.status, "COMPLETED")),
      db.select({ total: count() }).from(students),
      db.select({ total: count() }).from(employees).where(eq(employees.isFaculty, true)),
    ]);
    return { totalEnrollments: totalEnrollments.total, activeEnrollments: activeEnrollments.total, completedEnrollments: completedEnrollments.total, totalBatches: totalBatches.total, revenueTotal: feeTotal.total ? Number(feeTotal.total) : 0, totalStudents: totalStudents.total, totalFaculty: totalFaculty.total };
  }
}
