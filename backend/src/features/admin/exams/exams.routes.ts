import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminExamsController } from "./exams.controller";
import { exam } from "./exams.validator";

export const adminExamsRoutes = new Hono<AppEnv>();
adminExamsRoutes.get("/", AdminExamsController.list);
adminExamsRoutes.get("/options", AdminExamsController.options);
adminExamsRoutes.post("/", zValidator("json", exam), c => AdminExamsController.create(c, c.req.valid("json")));
