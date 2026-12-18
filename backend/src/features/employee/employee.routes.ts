import type { EmployeeFeature } from "../../db/permissions";
import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireEmployee, requireModule } from "../../middleware/employee.middleware";
import { employeeDashboardRoutes } from "./dashboard/dashboard.routes";
import { feesRoutes } from "./fees/fees.routes";
import { ledgersRoutes } from "./ledgers/ledgers.routes";
import { payrollRoutes } from "./payroll/payroll.routes";
import { securityRoutes } from "./security/security.routes";
import { infrastructureRoutes } from "./infrastructure/infrastructure.routes";
import { ticketsRoutes } from "./tickets/tickets.routes";
import { sectionsRoutes } from "./sections/sections.routes";
import { timetableRoutes } from "./timetable/timetable.routes";
import { attendanceRoutes } from "./attendance/attendance.routes";
import { examsRoutes } from "./exams/exams.routes";
import { marksRoutes } from "./marks/marks.routes";
import { notesRoutes } from "./notes/notes.routes";

export const employeeRouter = new Hono<AppEnv>();
employeeRouter.use("*", requireAuth, requireEmployee);
employeeRouter.route("/dashboard", employeeDashboardRoutes);

function feature(path: string, module: EmployeeFeature, router: Hono<AppEnv>) {
  employeeRouter.use(path + "/*", requireModule(module));
  employeeRouter.route(path, router);
}
feature("/fees", "fees", feesRoutes);
feature("/ledgers", "ledgers", ledgersRoutes);
feature("/payroll", "payroll", payrollRoutes);
feature("/security", "security", securityRoutes);
feature("/infrastructure", "infrastructure", infrastructureRoutes);
feature("/tickets", "tickets", ticketsRoutes);
feature("/sections", "sections", sectionsRoutes);
feature("/timetable", "timetable", timetableRoutes);
feature("/attendance", "attendance", attendanceRoutes);
feature("/exams", "exams", examsRoutes);
feature("/marks", "marks", marksRoutes);
feature("/notes", "notes", notesRoutes);

// Older clients keep the same permission checks while switching to feature URLs.
feature("/accounts/fees", "fees", feesRoutes);
feature("/accounts/ledgers", "ledgers", ledgersRoutes);
feature("/accounts/payroll", "payroll", payrollRoutes);
feature("/it/security", "security", securityRoutes);
feature("/it/infrastructure", "infrastructure", infrastructureRoutes);
feature("/it/tickets", "tickets", ticketsRoutes);
feature("/teacher/sections", "sections", sectionsRoutes);
feature("/teacher/timetable", "timetable", timetableRoutes);
feature("/teacher/attendance", "attendance", attendanceRoutes);
feature("/teacher/gradebook", "marks", marksRoutes);
