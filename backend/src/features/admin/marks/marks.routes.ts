import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminMarksController } from "./marks.controller";
import * as schema from "./marks.validator";

export const adminMarksRoutes = new Hono<AppEnv>();
adminMarksRoutes.get("/", zValidator("query", schema.query), c => AdminMarksController.list(c, c.req.valid("query").examId));
adminMarksRoutes.get("/options", AdminMarksController.options);
adminMarksRoutes.post("/", zValidator("json", schema.mark), c => AdminMarksController.save(c, c.req.valid("json")));
adminMarksRoutes.delete("/:id", zValidator("param", schema.params), c => AdminMarksController.remove(c, c.req.valid("param").id));
