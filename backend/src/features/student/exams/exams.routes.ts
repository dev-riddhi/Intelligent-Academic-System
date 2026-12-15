import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentExamsController } from "./exams.controller";

export const studentExamsRoutes = new Hono<AppEnv>();

studentExamsRoutes.get("/schedule", StudentExamsController.getPublishedSchedules);
studentExamsRoutes.get("/admit-card", StudentExamsController.getAdmitCards);
studentExamsRoutes.get("/results", StudentExamsController.getPublishedResults);
