import { bodyLimit } from "hono/body-limit";
import { maxNoteBytes } from "../../../services/class-notes.service";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { NotesController } from "./notes.controller";
import * as schema from "./notes.validator";

export const notesRoutes = new Hono<AppEnv>();
notesRoutes.get("/", zValidator("query", schema.query), NotesController.list);
notesRoutes.get("/options", NotesController.options);
notesRoutes.post("/upload", bodyLimit({ maxSize: maxNoteBytes + 128 * 1024,
  onError: c => c.json({ success: false, error: "Maximum file size is 10 MB." }, 413) }),
  zValidator("form", schema.attachment), c => NotesController.upload(c, c.req.valid("form")));
notesRoutes.get("/classes", NotesController.classes);
notesRoutes.get("/:id/file", zValidator("param", schema.params), c => NotesController.download(c, c.req.valid("param").id));
notesRoutes.post("/", zValidator("json", schema.note), c => NotesController.save(c, c.req.valid("json")));
notesRoutes.patch("/:id", zValidator("param", schema.params), zValidator("json", schema.edit),
  c => NotesController.save(c, c.req.valid("json"), c.req.valid("param").id));
notesRoutes.delete("/:id", zValidator("param", schema.params), c => NotesController.remove(c, c.req.valid("param").id));
