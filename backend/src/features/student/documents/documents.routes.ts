import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentDocumentsController } from "./documents.controller";

export const studentDocumentsRoutes = new Hono<AppEnv>();

// GET /student/documents
studentDocumentsRoutes.get("/", StudentDocumentsController.getDocuments);

// POST /student/documents
const uploadDocSchema = z.object({
  documentName: z.string().min(2).max(150),
  documentType: z.string().min(2).max(50),
  filePath: z.string().min(2).max(512),
});

studentDocumentsRoutes.post(
  "/",
  zValidator("json", uploadDocSchema),
  StudentDocumentsController.uploadDocument
);

// DELETE /student/documents/:id
studentDocumentsRoutes.delete("/:id", StudentDocumentsController.deleteDocument);
