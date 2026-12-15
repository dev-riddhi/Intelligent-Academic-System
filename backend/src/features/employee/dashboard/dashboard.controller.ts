import { Context } from "hono";
import { count, eq, and, isNull } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { EmployeeModel, NotificationModel } from "../../../models/index";
import { db } from "../../../db/index";
import {
  facultyAssignments,
  timetables,
  feePayments,
} from "../../../db/schema/index";

export class EmployeeDashboardController {
  static async getDashboard(c: Context<AppEnv>) {
    const user = c.get("user");
    const employee = await EmployeeModel.findByUserId(user.id);

    const dbNotifications = await NotificationModel.findForEmployee(
      user.id,
      employee?.id,
      10
    );

    const announcements = dbNotifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      date: n.createdAt.toISOString().split("T")[0],
      priority: n.type === "ALERT" || n.type === "WARNING" ? "HIGH" : "MEDIUM",
    }));

    const [sessionsRes, pendingPaymentsRes] = await Promise.all([
      employee
        ? db
            .select({ total: count() })
            .from(timetables)
            .where(eq(timetables.facultyId, employee.id))
        : Promise.resolve([{ total: 0 }]),
      db
        .select({ total: count() })
        .from(feePayments)
        .where(
          and(eq(feePayments.status, "PENDING"), isNull(feePayments.deletedAt))
        ),
    ]);

    const assignmentsCount = employee
      ? (
          await db
            .select({ total: count() })
            .from(facultyAssignments)
            .where(eq(facultyAssignments.employeeId, employee.id))
        )[0]?.total ?? 0
      : 0;

    return c.json({
      success: true,
      data: {
        profile: {
          ...user,
          employeeCode: employee?.employeeCode ?? null,
          designation: employee?.designation ?? null,
          department: employee?.department?.name ?? null,
        },
        announcements,
        quickStats: {
          activeTasks:
            dbNotifications.filter((n) => !n.isRead).length || assignmentsCount,
          upcomingSessions: sessionsRes[0]?.total ?? 0,
          pendingApprovals: pendingPaymentsRes[0]?.total ?? 0,
        },
      },
    });
  }
}
