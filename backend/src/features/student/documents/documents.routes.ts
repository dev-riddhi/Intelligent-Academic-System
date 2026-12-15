import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentDocumentsController } from "./documents.controller";
import { uploadDocumentSchema } from "./documents.validator";

export const studentDocumentsRoutes = new Hono<AppEnv>();

// GET /student/documents
studentDocumentsRoutes.get("/", StudentDocumentsController.getDocuments);

// POST /student/documents
studentDocumentsRoutes.post(
  "/",
  zValidator("json", uploadDocumentSchema),
  StudentDocumentsController.uploadDocument
);

// DELETE /student/documents/:id
studentDocumentsRoutes.delete("/:id", StudentDocumentsController.deleteDocument);
