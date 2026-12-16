import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireAdmin } from "../../middleware/admin.middleware";
import { adminDashboardRoutes } from "./dashboard/dashboard.routes";
import { adminUsersRoutes } from "./users/users.routes";
import { adminDepartmentsRoutes } from "./departments/departments.routes";
import { adminBackupsRoutes } from "./backups/backups.routes";
import { adminProgramsRoutes } from "./programs/programs.routes";
import { adminCoursesRoutes } from "./courses/courses.routes";
import { adminAcademicYearsRoutes } from "./academic-years/academic-year.routes";
import { adminBatchesRoutes } from "./batches/batches.routes";
import { adminSystemRoutes } from "./system/system.routes";
import { adminRolesRoutes } from "./roles/roles.routes";
import { adminRoomsRoutes } from "./rooms/rooms.routes";
import { adminTimetableRoutes } from "./timetable/timetable.routes";
import { adminClassesRoutes } from "./classes/classes.routes";
import { adminAttendanceRoutes } from "./attendance/attendance.routes";

export const adminRouter = new Hono<AppEnv>();

// Enforce administrator privileges for all admin routes
adminRouter.use("*", requireAuth, requireAdmin);

// Feature-grouped sub-routers
adminRouter.route("/dashboard", adminDashboardRoutes);
adminRouter.route("/users", adminUsersRoutes);
adminRouter.route("/departments", adminDepartmentsRoutes);
adminRouter.route("/backups", adminBackupsRoutes);
adminRouter.route("/programs", adminProgramsRoutes);
adminRouter.route("/courses", adminCoursesRoutes);
adminRouter.route("/academic-years", adminAcademicYearsRoutes);
adminRouter.route("/batches", adminBatchesRoutes);
adminRouter.route("/system", adminSystemRoutes);
adminRouter.route("/timetable", adminTimetableRoutes);
adminRouter.route("/classes", adminClassesRoutes);
adminRouter.route("/attendance", adminAttendanceRoutes);
adminRouter.route("/roles", adminRolesRoutes);
adminRouter.route("/rooms", adminRoomsRoutes);
