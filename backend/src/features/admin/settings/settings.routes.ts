import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSettingsController } from "./settings.controller";
import { updateSettingsSchema } from "./settings.validator";

export const adminSettingsRoutes = new Hono<AppEnv>();

adminSettingsRoutes.get("/", AdminSettingsController.getSettings);
adminSettingsRoutes.patch("/", zValidator("json", updateSettingsSchema), c =>
  AdminSettingsController.updateSettings(c, c.req.valid("json"))
);
