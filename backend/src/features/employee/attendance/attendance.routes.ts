import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AttendanceController } from "./attendance.controller";
import { queryAttendanceSchema, recordAttendanceSchema } from "./attendance.validator";

export const attendanceRoutes = new Hono<AppEnv>();
attendanceRoutes.get("/", zValidator("query", queryAttendanceSchema), AttendanceController.getAttendance);
attendanceRoutes.post("/", zValidator("json", recordAttendanceSchema), AttendanceController.recordAttendance);
