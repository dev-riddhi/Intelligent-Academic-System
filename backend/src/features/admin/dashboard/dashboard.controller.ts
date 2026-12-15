import { Context } from "hono";
import { count, eq, sql, sum, and, isNull } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { db } from "../../../db/index";
import {
  studentEnrollments,
  classes,
  feePayments,
} from "../../../db/schema/index";
import {
  StudentModel,
  EmployeeModel,
  AttendanceModel,
} from "../../../models/index";
import {
  CourseModel,
  DepartmentModel,
  AcademicYearModel,
} from "../departments/models/index";

export class AdminDashboardController {
  static async getStats(c: Context<AppEnv>) {
    let systemHealth = "Operational";
    try {
      await db.execute(sql`SELECT 1`);
    } catch {
      systemHealth = "Degraded";
    }

    const [
      totalStudents,
      totalFaculty,
      totalCourses,
      totalDepartments,
      attendanceRate,
      currentYear,
    ] = await Promise.all([
      StudentModel.countAll(),
      EmployeeModel.countAll({ isFaculty: true }),
      CourseModel.countAll(),
      DepartmentModel.countAll(),
      AttendanceModel.getRate(),
      AcademicYearModel.findCurrent(),
    ]);

    return c.json({
      success: true,
      data: {
        totalStudents,
        totalFaculty,
        totalCourses,
        totalDepartments,
        dailyAttendanceRate: `${attendanceRate}%`,
        systemHealth,
        activeTerm: currentYear?.name ?? null,
      },
    });
  }

  static async getMetrics(c: Context<AppEnv>) {
    const [
      totalStudents,
      totalFaculty,
      totalEnrollmentsRes,
      retainedEnrollmentsRes,
      completedEnrollmentsRes,
      totalClassesRes,
      feeSumRes,
    ] = await Promise.all([
      StudentModel.countAll(),
      EmployeeModel.countAll({ isFaculty: true }),
      db.select({ total: count() }).from(studentEnrollments),
      db
        .select({ total: count() })
        .from(studentEnrollments)
        .where(eq(studentEnrollments.status, "ACTIVE")),
      db
        .select({ total: count() })
        .from(studentEnrollments)
        .where(eq(studentEnrollments.status, "COMPLETED")),
      db.select({ total: count() }).from(classes),
      db
        .select({ total: sum(feePayments.amount) })
        .from(feePayments)
        .where(
          and(
            eq(feePayments.status, "COMPLETED"),
            isNull(feePayments.deletedAt)
          )
        ),
    ]);

    const totalEnrollments = totalEnrollmentsRes[0]?.total ?? 0;
    const activeEnrollments = retainedEnrollmentsRes[0]?.total ?? 0;
    const completedEnrollments = completedEnrollmentsRes[0]?.total ?? 0;
    const totalClasses = totalClassesRes[0]?.total ?? 0;
    const revenueTotal = feeSumRes[0]?.total ? Number(feeSumRes[0].total) : 0;

    const retentionRate =
      totalEnrollments > 0
        ? `${(((activeEnrollments + completedEnrollments) / totalEnrollments) * 100).toFixed(1)}%`
        : "0.0%";

    const graduationRate4Yr =
      totalEnrollments > 0
        ? `${((completedEnrollments / totalEnrollments) * 100).toFixed(1)}%`
        : "0.0%";

    const studentFacultyRatio =
      totalFaculty > 0
        ? `${Math.max(1, Math.round(totalStudents / totalFaculty))}:1`
        : "0:1";

    const seatCapacity = totalClasses * 40;
    const campusCapacity =
      seatCapacity > 0
        ? `${Math.min(100, (activeEnrollments / seatCapacity) * 100).toFixed(1)}%`
        : "0.0%";

    const researchFundingYTD = `$${revenueTotal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    return c.json({
      success: true,
      data: {
        retentionRate,
        graduationRate4Yr,
        studentFacultyRatio,
        campusCapacity,
        researchFundingYTD,
      },
    });
  }
}
