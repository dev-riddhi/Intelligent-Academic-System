import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminUsersController } from "./users.controller";
import { requireAdmin } from "../../../middleware/admin.middleware";
import { createAdminSchema, queryUsersSchema, resetPasswordParams } from "./users.validator";

export const adminUsersRoutes = new Hono<AppEnv>();

adminUsersRoutes.get("/options", AdminUsersController.options);

// GET /admin/users
adminUsersRoutes.get(
  "/",
  zValidator("query", queryUsersSchema),
  AdminUsersController.listUsers
);

adminUsersRoutes.post(
  "/admin",
  requireAdmin,
  zValidator("json", createAdminSchema),
  c => AdminUsersController.createAdmin(c, c.req.valid("json"))
);

adminUsersRoutes.post(
  "/:id/reset-password",
  requireAdmin,
  zValidator("param", resetPasswordParams),
  c => AdminUsersController.resetPassword(c, c.req.valid("param").id)
);
