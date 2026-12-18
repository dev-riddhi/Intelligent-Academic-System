import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminBatchesController } from "./batches.controller";
import {
  createBatchSchema,
  updateBatchSchema,
} from "./batches.validator";

export const adminBatchesRoutes = new Hono<AppEnv>();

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
