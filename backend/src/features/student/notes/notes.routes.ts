import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { NotesController } from "./notes.controller";
import * as schema from "./notes.validator";

export const notesRoutes = new Hono<AppEnv>();
notesRoutes.get("/", zValidator("query", schema.query), NotesController.list);
notesRoutes.get("/:id/file", zValidator("param", schema.params), c => NotesController.download(c, c.req.valid("param").id));
notesRoutes.post("/", zValidator("json", schema.note), c => NotesController.save(c, c.req.valid("json")));
notesRoutes.patch("/:id", zValidator("param", schema.params), zValidator("json", schema.note),
  c => NotesController.save(c, c.req.valid("json"), c.req.valid("param").id));
notesRoutes.delete("/:id", zValidator("param", schema.params), c => NotesController.remove(c, c.req.valid("param").id));
