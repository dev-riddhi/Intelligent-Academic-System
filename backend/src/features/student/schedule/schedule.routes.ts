import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentScheduleController } from "./schedule.controller";

export const studentScheduleRoutes = new Hono<AppEnv>();

// GET /student/schedule
studentScheduleRoutes.get("/", StudentScheduleController.getSchedule);
