import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { MarksController } from "./marks.controller";
import * as schema from "./marks.validator";

export const marksRoutes = new Hono<AppEnv>();
marksRoutes.get("/", zValidator("query", schema.query), c => MarksController.list(c, c.req.valid("query").examId));
marksRoutes.get("/options", MarksController.options);
marksRoutes.post("/exams", zValidator("json", schema.exam), c => MarksController.exam(c, c.req.valid("json")));
marksRoutes.post("/", zValidator("json", schema.mark), c => MarksController.save(c, c.req.valid("json")));
marksRoutes.delete("/:id", zValidator("param", schema.params), c => MarksController.remove(c, c.req.valid("param").id));
