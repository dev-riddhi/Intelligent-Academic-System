import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminDashboardModel } from "./dashboard.model";

export class AdminDashboardController {
  static async getStats(c: Context<AppEnv>) {
    const [stats, isHealthy] = await Promise.all([AdminDashboardModel.getStats(), AdminDashboardModel.isHealthy()]);
    return c.json({ success: true, data: { totalStudents: stats.totalStudents, totalFaculty: stats.totalFaculty, totalCourses: stats.totalCourses, totalDepartments: stats.totalDepartments, dailyAttendanceRate: `${stats.attendanceRate}%`, systemHealth: isHealthy ? "Operational" : "Degraded", activeTerm: stats.activeTerm } });
  }

  static async getMetrics(c: Context<AppEnv>) {
    const metrics = await AdminDashboardModel.getMetrics();
    const retentionRate = metrics.totalEnrollments ? `${(((metrics.activeEnrollments + metrics.completedEnrollments) / metrics.totalEnrollments) * 100).toFixed(1)}%` : "0.0%";
    const graduationRate4Yr = metrics.totalEnrollments ? `${((metrics.completedEnrollments / metrics.totalEnrollments) * 100).toFixed(1)}%` : "0.0%";
    const studentFacultyRatio = metrics.totalFaculty ? `${Math.max(1, Math.round(metrics.totalStudents / metrics.totalFaculty))}:1` : "0:1";
    const seatCapacity = metrics.totalBatches * 40;
    const campusCapacity = seatCapacity ? `${Math.min(100, (metrics.activeEnrollments / seatCapacity) * 100).toFixed(1)}%` : "0.0%";
    const researchFundingYTD = `$${metrics.revenueTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return c.json({ success: true, data: { retentionRate, graduationRate4Yr, studentFacultyRatio, campusCapacity, researchFundingYTD } });
  }
}
