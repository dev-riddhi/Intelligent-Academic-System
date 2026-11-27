import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentAttendanceController } from "./attendance.controller";

export const studentAttendanceRoutes = new Hono<AppEnv>();

// GET /student/attendance
studentAttendanceRoutes.get("/", StudentAttendanceController.getAttendance);
