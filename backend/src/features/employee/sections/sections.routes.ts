import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { SectionsController } from "./sections.controller";
import { query } from "./sections.validator";

export const sectionsRoutes = new Hono<AppEnv>();
sectionsRoutes.get("/", zValidator("query", query), SectionsController.getSections);
