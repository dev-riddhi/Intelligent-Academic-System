import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminDepartmentsController } from "./departments.controller";
import { createDepartmentSchema, updateDepartmentSchema } from "./departments.validator";

export const adminDepartmentsRoutes = new Hono<AppEnv>();

adminDepartmentsRoutes.get("/", AdminDepartmentsController.list);
adminDepartmentsRoutes.post(
  "/",
  zValidator("json", createDepartmentSchema),
  AdminDepartmentsController.create
);
adminDepartmentsRoutes.get("/:id", AdminDepartmentsController.getById);
adminDepartmentsRoutes.patch(
  "/:id",
  zValidator("json", updateDepartmentSchema),
  AdminDepartmentsController.update
);
adminDepartmentsRoutes.delete("/:id", AdminDepartmentsController.delete);
