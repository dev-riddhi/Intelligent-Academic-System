import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminUsersController } from "./users.controller";
import { createFacultySchema, updateFacultySchema } from "./faculty.validator";
import { queryUsersSchema } from "./users.validator";

export const adminUsersRoutes = new Hono<AppEnv>();

adminUsersRoutes.get("/options", AdminUsersController.options);

// GET /admin/users
adminUsersRoutes.get(
  "/",
  zValidator("query", queryUsersSchema),
  AdminUsersController.listUsers
);

// POST /admin/users/employee
adminUsersRoutes.post(
  "/employee",
  zValidator("json", createFacultySchema),
  AdminUsersController.createEmployee
);

// GET /admin/users/employee/:id
adminUsersRoutes.get("/employee/:id", AdminUsersController.getEmployeeById);

// PATCH /admin/users/employee/:id
adminUsersRoutes.patch(
  "/employee/:id",
  zValidator("json", updateFacultySchema),
  AdminUsersController.updateEmployee
);

// DELETE /admin/users/employee/:id
adminUsersRoutes.delete("/employee/:id", AdminUsersController.deleteEmployee);
