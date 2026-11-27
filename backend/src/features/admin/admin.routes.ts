import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireAdmin } from "../../middleware/admin.middleware";
import { adminDashboardRoutes } from "./dashboard/dashboard.routes";
import { adminUsersRoutes } from "./users/users.routes";
import { adminDepartmentsRoutes } from "./departments/departments.routes";
import { adminSystemRoutes } from "./system/system.routes";

export const adminRouter = new Hono<AppEnv>();

// Enforce administrator privileges for all admin routes
adminRouter.use("*", requireAuth, requireAdmin);

// Feature-grouped sub-routers
adminRouter.route("/dashboard", adminDashboardRoutes);
adminRouter.route("/users", adminUsersRoutes);
adminRouter.route("/departments", adminDepartmentsRoutes);
adminRouter.route("/system", adminSystemRoutes);
