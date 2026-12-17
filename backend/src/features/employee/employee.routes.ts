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
import { marksRoutes } from "./marks/marks.routes";
import { notesRoutes } from "./notes/notes.routes";

export const employeeRouter = new Hono<AppEnv>();
employeeRouter.use("*", requireAuth, requireEmployee);
employeeRouter.route("/dashboard", employeeDashboardRoutes);

function feature(path: string, module: string, router: Hono<AppEnv>) {
  employeeRouter.use(path + "/*", requireModule(module));
  employeeRouter.route(path, router);
}
feature("/fees", "finance", feesRoutes);
feature("/ledgers", "finance", ledgersRoutes);
feature("/payroll", "finance", payrollRoutes);
feature("/security", "it", securityRoutes);
feature("/infrastructure", "it", infrastructureRoutes);
feature("/tickets", "it", ticketsRoutes);
feature("/sections", "academics", sectionsRoutes);
feature("/timetable", "academics", timetableRoutes);
feature("/attendance", "attendance", attendanceRoutes);
feature("/marks", "grades", marksRoutes);
feature("/notes", "notes", notesRoutes);

// Older clients keep the same permission checks while switching to feature URLs.
feature("/accounts/fees", "finance", feesRoutes);
feature("/accounts/ledgers", "finance", ledgersRoutes);
feature("/accounts/payroll", "finance", payrollRoutes);
feature("/it/security", "it", securityRoutes);
feature("/it/infrastructure", "it", infrastructureRoutes);
feature("/it/tickets", "it", ticketsRoutes);
feature("/teacher/sections", "academics", sectionsRoutes);
feature("/teacher/timetable", "academics", timetableRoutes);
feature("/teacher/attendance", "attendance", attendanceRoutes);
feature("/teacher/gradebook", "grades", marksRoutes);
