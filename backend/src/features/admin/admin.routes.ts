import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireEmployee, requireModule } from "../../middleware/employee.middleware";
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
import { adminStudentsRoutes } from "./students/students.routes";
import { enrollmentRoutes } from "./enrollments/enrollments.routes";

export const adminRouter = new Hono<AppEnv>();

// Register each management API together with its permission boundary.
adminRouter.use("*", requireAuth, requireEmployee);
function feature(path: string, module: string, router: Hono<AppEnv>) {
  adminRouter.use(path + "/*", requireModule(module));
  adminRouter.route(path, router);
}

feature("/dashboard", "dashboard", adminDashboardRoutes);
feature("/users", "users", adminUsersRoutes);
feature("/students", "users", adminStudentsRoutes);
feature("/enrollments", "users", enrollmentRoutes);
feature("/roles", "roles", adminRolesRoutes);
feature("/departments", "academics", adminDepartmentsRoutes);
feature("/programs", "academics", adminProgramsRoutes);
feature("/courses", "academics", adminCoursesRoutes);
feature("/academic-years", "academics", adminAcademicYearsRoutes);
feature("/batches", "academics", adminBatchesRoutes);
feature("/classes", "academics", adminClassesRoutes);
feature("/rooms", "academics", adminRoomsRoutes);
feature("/timetable", "academics", adminTimetableRoutes);
feature("/attendance", "attendance", adminAttendanceRoutes);
feature("/backups", "backups", adminBackupsRoutes);
adminRouter.use("/system/settings", requireModule("settings"));
adminRouter.use("/system/accreditation", requireModule("accreditation"));
adminRouter.route("/system", adminSystemRoutes);
