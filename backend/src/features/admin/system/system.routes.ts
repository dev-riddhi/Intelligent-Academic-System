import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSystemController } from "./system.controller";

export const adminSystemRoutes = new Hono<AppEnv>();

const updateSettingsSchema = z.object({
  institutionName: z.string().optional(),
  institutionCode: z.string().optional(),
  currentTerm: z.string().optional(),
  gradingScale: z.string().optional(),
  attendanceMandatePercent: z.number().min(50).max(100).optional(),
  ferpaStrictPolicy: z.boolean().optional(),
  allowSelfRegistration: z.boolean().optional(),
});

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
