import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSystemController } from "./system.controller";
import { updateSettingsSchema } from "./system.validator";

export const adminSystemRoutes = new Hono<AppEnv>();

// GET /admin/system/backups
adminSystemRoutes.get("/backups", AdminSystemController.getBackups);

// POST /admin/system/backups
adminSystemRoutes.post("/backups", AdminSystemController.createBackup);

// GET /admin/system/accreditation
adminSystemRoutes.get("/accreditation", AdminSystemController.getAccreditation);

// GET /admin/system/settings
adminSystemRoutes.get("/settings", AdminSystemController.getSettings);

// PATCH /admin/system/settings
adminSystemRoutes.patch(
  "/settings",
  zValidator("json", updateSettingsSchema),
  AdminSystemController.updateSettings
);
