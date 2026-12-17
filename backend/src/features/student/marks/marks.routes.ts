import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { MarksController } from "./marks.controller";
import * as schema from "./marks.validator";

export const marksRoutes = new Hono<AppEnv>();
marksRoutes.get("/", zValidator("query", schema.query), MarksController.list);
