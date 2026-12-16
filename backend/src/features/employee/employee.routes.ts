import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireEmployee } from "../../middleware/employee.middleware";
import { employeeDashboardRoutes } from "./dashboard/dashboard.routes";
import { teacherRoutes } from "./teacher/teacher.routes";
import { requireTeacherAccess } from "./teacher/teacher.middleware";
import { itRoutes } from "./it/it.routes";
import { requireITAccess } from "./it/it.middleware";
import { accountsRoutes } from "./accounts/accounts.routes";
import { requireAccountsAccess } from "./accounts/accounts.middleware";

export const employeeRouter = new Hono<AppEnv>();

// Restrict all employee domain routes using employee guard (admins also permitted)
employeeRouter.use("*", requireAuth, requireEmployee);

// Feature-grouped sub-routers with role-permission middlewares
employeeRouter.route("/dashboard", employeeDashboardRoutes);
employeeRouter.use("/teacher/*", requireTeacherAccess);
employeeRouter.route("/teacher", teacherRoutes);
employeeRouter.use("/it/*", requireITAccess);
employeeRouter.route("/it", itRoutes);
employeeRouter.use("/accounts/*", requireAccountsAccess);
employeeRouter.route("/accounts", accountsRoutes);
