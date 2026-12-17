import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { TimetableController } from "./timetable.controller";
import { query } from "./timetable.validator";

export const timetableRoutes = new Hono<AppEnv>();
timetableRoutes.get("/", zValidator("query", query), TimetableController.getTimetable);
