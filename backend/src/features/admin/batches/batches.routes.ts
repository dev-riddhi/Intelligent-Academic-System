import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminBatchesController } from "./batches.controller";
import {
  createBatchSchema,
  updateBatchSchema,
  createSemesterSchema,
  updateSemesterSchema,
} from "./batches.validator";

export const adminBatchesRoutes = new Hono<AppEnv>();

// Static sub-resource routes MUST be registered before /:id

// Semesters
adminBatchesRoutes.get("/semesters", AdminBatchesController.listSemesters);
adminBatchesRoutes.post(
  "/semesters",
  zValidator("json", createSemesterSchema),
  AdminBatchesController.createSemester
);
adminBatchesRoutes.patch(
  "/semesters/:id",
  zValidator("json", updateSemesterSchema),
  AdminBatchesController.updateSemester
);
adminBatchesRoutes.delete("/semesters/:id", AdminBatchesController.deleteSemester);

// Batches
adminBatchesRoutes.get("/", AdminBatchesController.listBatches);
adminBatchesRoutes.post(
  "/",
  zValidator("json", createBatchSchema),
  AdminBatchesController.createBatch
);
adminBatchesRoutes.get("/:id", AdminBatchesController.getBatchById);
adminBatchesRoutes.patch(
  "/:id",
  zValidator("json", updateBatchSchema),
  AdminBatchesController.updateBatch
);
adminBatchesRoutes.delete("/:id", AdminBatchesController.deleteBatch);
