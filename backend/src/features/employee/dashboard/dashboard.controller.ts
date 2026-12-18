import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { EmployeeModel } from "./employee.model";
import { NotificationModel } from "./notification.model";

export class EmployeeDashboardController {
  static access(c: Context<AppEnv>) {
    const { permissions = [], roles = [], role } = c.get("user");
    return c.json({ success: true, data: { role, permissions, roles } });
  }

  static async getDashboard(c: Context<AppEnv>) {
    const user = c.get("user");
    const employee = await EmployeeModel.findByUserId(user.id);

    const dbNotifications = employee
      ? await NotificationModel.findByEmployeeId(employee.id, 10)
      : [];

    const announcements = dbNotifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      date: n.createdAt.toISOString().split("T")[0],
      priority: n.type === "ALERT" || n.type === "WARNING" ? "HIGH" : "MEDIUM",
    }));

    const canRead = (feature: string) => user.role === "admin" || user.permissions?.includes(feature + ":read");
    const stats = await EmployeeModel.getDashboardStats(employee?.id);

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
            dbNotifications.filter((n) => !n.isRead).length || (canRead("sections") ? stats.assignmentsCount : 0),
          upcomingSessions: canRead("timetable") ? stats.upcomingSessions : 0,
          pendingApprovals: canRead("fees") ? stats.pendingApprovals : 0,
        },
      },
    });
  }
}
