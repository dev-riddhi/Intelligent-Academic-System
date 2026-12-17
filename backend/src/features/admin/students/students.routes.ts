import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminStudentsController } from "./students.controller";
import {
  createStudentSchema,
  queryStudentSchema,
  updateStudentSchema,
} from "./students.validator";

export const adminStudentsRoutes = new Hono<AppEnv>();

adminStudentsRoutes.get("/options", AdminStudentsController.options);

adminStudentsRoutes.get(
  "/",
  zValidator("query", queryStudentSchema),
  AdminStudentsController.listStudents
);
adminStudentsRoutes.get("/:id", AdminStudentsController.getStudentById);
adminStudentsRoutes.post(
  "/",
  zValidator("json", createStudentSchema),
  AdminStudentsController.createStudent
);
adminStudentsRoutes.patch(
  "/:id",
  zValidator("json", updateStudentSchema),
  AdminStudentsController.updateStudent
);
adminStudentsRoutes.delete("/:id", AdminStudentsController.deleteStudent);
