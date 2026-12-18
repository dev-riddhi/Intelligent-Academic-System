import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminRolesController } from "./roles.controller";
import {
  assignUserRolesSchema,
  createRoleSchema,
  updateRoleSchema,
  updateRoleSalarySchema,
} from "./roles.validator";

export const adminRolesRoutes = new Hono<AppEnv>();

adminRolesRoutes.get("/", AdminRolesController.listRoles);
adminRolesRoutes.get("/permissions", AdminRolesController.listPermissions);
adminRolesRoutes.post(
  "/",
  zValidator("json", createRoleSchema),
  AdminRolesController.createRole
);
adminRolesRoutes.patch(
  "/:id",
  zValidator("json", updateRoleSchema),
  AdminRolesController.updateRole
);
adminRolesRoutes.patch(
  "/:id/salary",
  zValidator("json", updateRoleSalarySchema),
  AdminRolesController.updateRoleSalary
);
adminRolesRoutes.delete("/:id", AdminRolesController.deleteRole);
adminRolesRoutes.put(
  "/users/:userId",
  zValidator("json", assignUserRolesSchema),
  AdminRolesController.assignUserRoles
);
