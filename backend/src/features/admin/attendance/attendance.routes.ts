import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminAttendanceController } from "./attendance.controller";
import {
  markEmployeeAttendanceSchema,
  markStudentAttendanceSchema,
} from "./attendance.validator";

export const adminAttendanceRoutes = new Hono<AppEnv>();

adminAttendanceRoutes.get("/options", AdminAttendanceController.options);

adminAttendanceRoutes.get("/students/directory", AdminAttendanceController.listStudents);
adminAttendanceRoutes.get("/students", AdminAttendanceController.listStudentAttendance);
adminAttendanceRoutes.post(
  "/students",
  zValidator("json", markStudentAttendanceSchema),
  AdminAttendanceController.markStudentAttendance
);

adminAttendanceRoutes.get("/employees/directory", AdminAttendanceController.listEmployees);
adminAttendanceRoutes.get("/employees", AdminAttendanceController.listEmployeeAttendance);
adminAttendanceRoutes.post(
  "/employees",
  zValidator("json", markEmployeeAttendanceSchema),
  AdminAttendanceController.markEmployeeAttendance
);
