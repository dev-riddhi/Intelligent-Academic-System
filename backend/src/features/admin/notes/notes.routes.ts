import { bodyLimit } from "hono/body-limit";
import { maxNoteBytes } from "../../../services/class-notes.service";
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminNotesController } from "./notes.controller";
import * as schema from "./notes.validator";

export const adminNotesRoutes = new Hono<AppEnv>();
adminNotesRoutes.get("/", zValidator("query", schema.query), AdminNotesController.list);
adminNotesRoutes.get("/options", AdminNotesController.options);
adminNotesRoutes.post("/upload", bodyLimit({ maxSize: maxNoteBytes + 128 * 1024,
  onError: c => c.json({ success: false, error: "Maximum file size is 10 MB." }, 413) }),
  zValidator("form", schema.attachment), c => AdminNotesController.upload(c, c.req.valid("form")));
adminNotesRoutes.get("/classes", AdminNotesController.classes);
adminNotesRoutes.get("/:id/file", zValidator("param", schema.params), c => AdminNotesController.download(c, c.req.valid("param").id));
adminNotesRoutes.post("/", zValidator("json", schema.note), c => AdminNotesController.save(c, c.req.valid("json")));
adminNotesRoutes.patch("/:id", zValidator("param", schema.params), zValidator("json", schema.edit),
  c => AdminNotesController.save(c, c.req.valid("json"), c.req.valid("param").id));
adminNotesRoutes.delete("/:id", zValidator("param", schema.params), c => AdminNotesController.remove(c, c.req.valid("param").id));
