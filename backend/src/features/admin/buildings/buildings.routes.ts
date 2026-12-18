import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminBuildingsController } from "./buildings.controller";
import {
  createBuildingSchema,
  updateBuildingSchema,
} from "./buildings.validator";

export const adminBuildingsRoutes = new Hono<AppEnv>();

// Buildings
adminBuildingsRoutes.get("/", AdminBuildingsController.listBuildings);
adminBuildingsRoutes.post(
  "/",
  zValidator("json", createBuildingSchema),
  AdminBuildingsController.createBuilding
);
adminBuildingsRoutes.patch(
  "/:id",
  zValidator("json", updateBuildingSchema),
  AdminBuildingsController.updateBuilding
);
adminBuildingsRoutes.delete("/:id", AdminBuildingsController.deleteBuilding);
