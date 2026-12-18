import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { ExamsController } from "./exams.controller";
import { exam } from "./exams.validator";

export const examsRoutes = new Hono<AppEnv>();
examsRoutes.get("/", ExamsController.list);
examsRoutes.get("/options", ExamsController.options);
examsRoutes.post("/", zValidator("json", exam), c => ExamsController.create(c, c.req.valid("json")));
