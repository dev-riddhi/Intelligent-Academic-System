import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireEmployee } from "../../middleware/employee.middleware";
import { employeeDashboardRoutes } from "./dashboard/dashboard.routes";
import { teacherRoutes } from "./teacher/teacher.routes";
import { itRoutes } from "./it/it.routes";
import { accountsRoutes } from "./accounts/accounts.routes";
import { registrarRoutes } from "./registrar/registrar.routes";
import { coeRoutes } from "./coe/coe.routes";
import { deanRoutes } from "./dean/dean.routes";
import { hodRoutes } from "./hod/hod.routes";
import { coordinatorRoutes } from "./coordinator/coordinator.routes";
import { moderationRoutes } from "./moderation/moderation.routes";
import { libraryRoutes } from "./library/library.routes";

export const employeeRouter = new Hono<AppEnv>();

// Restrict all employee domain routes using employee guard (admins also permitted)
employeeRouter.use("*", requireAuth, requireEmployee);

// Feature-grouped sub-routers
employeeRouter.route("/dashboard", employeeDashboardRoutes);
employeeRouter.route("/teacher", teacherRoutes);
employeeRouter.route("/it", itRoutes);
employeeRouter.route("/accounts", accountsRoutes);
employeeRouter.route("/registrar", registrarRoutes);
employeeRouter.route("/coe", coeRoutes);
employeeRouter.route("/dean", deanRoutes);
employeeRouter.route("/hod", hodRoutes);
employeeRouter.route("/coordinator", coordinatorRoutes);
employeeRouter.route("/moderation", moderationRoutes);
employeeRouter.route("/library", libraryRoutes);
