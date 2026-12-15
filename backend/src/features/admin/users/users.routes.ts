import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminUsersController } from "./users.controller";
import { createFacultySchema, updateFacultySchema } from "./faculty.validator";
import { createStudentSchema, updateStudentSchema } from "./student.validator";
import { queryUsersSchema } from "./users.validator";

export const adminUsersRoutes = new Hono<AppEnv>();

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

// POST /admin/users/student
adminUsersRoutes.post(
  "/student",
  zValidator("json", createStudentSchema),
  AdminUsersController.createStudent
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

// GET /admin/users/student/:id
adminUsersRoutes.get("/student/:id", AdminUsersController.getStudentById);

// PATCH /admin/users/student/:id
adminUsersRoutes.patch(
  "/student/:id",
  zValidator("json", updateStudentSchema),
  AdminUsersController.updateStudent
);

// DELETE /admin/users/student/:id
adminUsersRoutes.delete("/student/:id", AdminUsersController.deleteStudent);
