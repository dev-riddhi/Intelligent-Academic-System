import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentAttendanceController } from "./attendance.controller";

export const studentAttendanceRoutes = new Hono<AppEnv>();

studentAttendanceRoutes.get("/", StudentAttendanceController.getAttendance);
studentAttendanceRoutes.get(
  "/semesters",
  StudentAttendanceController.getAllSemestersDetail
);
studentAttendanceRoutes.get(
  "/semesters/:semester",
  StudentAttendanceController.getSemesterDetail
);
