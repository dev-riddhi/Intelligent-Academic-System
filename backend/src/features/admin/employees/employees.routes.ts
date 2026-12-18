import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminEmployeesController } from "./employees.controller";
import { createFacultySchema, updateFacultySchema } from "./employees.validator";

export const adminEmployeesRoutes = new Hono<AppEnv>();

// POST /admin/employees
adminEmployeesRoutes.post(
  "/",
  zValidator("json", createFacultySchema),
  AdminEmployeesController.createEmployee
);

// GET /admin/employees/:id
adminEmployeesRoutes.get("/:id", AdminEmployeesController.getEmployeeById);

// PATCH /admin/employees/:id
adminEmployeesRoutes.patch(
  "/:id",
  zValidator("json", updateFacultySchema),
  AdminEmployeesController.updateEmployee
);

// DELETE /admin/employees/:id
adminEmployeesRoutes.delete("/:id", AdminEmployeesController.deleteEmployee);
