import { adminSemestersRoutes } from "./semesters/semesters.routes";
import { adminBuildingsRoutes } from "./buildings/buildings.routes";
import { adminEmployeesRoutes } from "./employees/employees.routes";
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
import { adminSettingsRoutes } from "./settings/settings.routes";
import { adminAccreditationRoutes } from "./accreditation/accreditation.routes";
import { adminRolesRoutes } from "./roles/roles.routes";
import { adminRoomsRoutes } from "./rooms/rooms.routes";
import { adminTimetableRoutes } from "./timetable/timetable.routes";
import { adminClassesRoutes } from "./classes/classes.routes";
import { adminAttendanceRoutes } from "./attendance/attendance.routes";
import { adminStudentsRoutes } from "./students/students.routes";
import { enrollmentRoutes } from "./enrollments/enrollments.routes";

import { requireAdmin } from "../../middleware/admin.middleware";
import { adminExamsRoutes } from "./exams/exams.routes";
import { adminMarksRoutes } from "./marks/marks.routes";
import { adminNotesRoutes } from "./notes/notes.routes";
import { adminFeesRoutes } from "./fees/fees.routes";
import { adminPayrollRoutes } from "./payroll/payroll.routes";
import { adminInfrastructureRoutes } from "./infrastructure/infrastructure.routes";
import { adminSecurityRoutes } from "./security/security.routes";
import { adminTicketsRoutes } from "./tickets/tickets.routes";

export const adminRouter = new Hono<AppEnv>();

// Register each management API together with its permission boundary.
adminRouter.use("*", requireAuth, requireEmployee);
function feature(path: string, module: string, router: Hono<AppEnv>, fallbackModule?: string) {
  adminRouter.use(path + "/*", requireModule(module, fallbackModule));
  adminRouter.route(path, router);
}

feature("/dashboard", "dashboard", adminDashboardRoutes);
feature("/users", "users", adminUsersRoutes);
feature("/students", "students", adminStudentsRoutes, "users");
feature("/enrollments", "enrollments", enrollmentRoutes, "users");
feature("/roles", "roles", adminRolesRoutes);
feature("/departments", "departments", adminDepartmentsRoutes, "academics");
feature("/programs", "programs", adminProgramsRoutes, "academics");
feature("/courses", "courses", adminCoursesRoutes, "academics");
feature("/academic-years", "academic_years", adminAcademicYearsRoutes, "academics");
feature("/batches", "batches", adminBatchesRoutes, "academics");
feature("/classes", "classes", adminClassesRoutes, "academics");
feature("/rooms", "rooms", adminRoomsRoutes, "academics");
feature("/timetable", "timetable", adminTimetableRoutes, "academics");
feature("/attendance", "attendance", adminAttendanceRoutes);
feature("/backups", "backups", adminBackupsRoutes);
feature("/settings", "settings", adminSettingsRoutes);
feature("/accreditation", "accreditation", adminAccreditationRoutes);
feature("/employees", "employees", adminEmployeesRoutes, "users");
feature("/buildings", "buildings", adminBuildingsRoutes, "academics");
feature("/semesters", "semesters", adminSemestersRoutes, "academics");

// These resources have separate employee APIs with their own permission checks.
function adminFeature(path: string, router: Hono<AppEnv>) {
  adminRouter.use(path + "/*", requireAdmin);
  adminRouter.route(path, router);
}

adminFeature("/exams", adminExamsRoutes);
adminFeature("/marks", adminMarksRoutes);
adminFeature("/notes", adminNotesRoutes);
adminFeature("/fees", adminFeesRoutes);
adminFeature("/payroll", adminPayrollRoutes);
adminFeature("/infrastructure", adminInfrastructureRoutes);
adminFeature("/security", adminSecurityRoutes);
adminFeature("/tickets", adminTicketsRoutes);
