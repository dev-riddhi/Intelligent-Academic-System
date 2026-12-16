import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminBackupsController } from "./backups.controller";
import { listBackupsQuerySchema } from "./backups.validator";

export const adminBackupsRoutes = new Hono<AppEnv>();

adminBackupsRoutes.get(
  "/",
  zValidator("query", listBackupsQuerySchema),
  AdminBackupsController.list
);
adminBackupsRoutes.post("/", AdminBackupsController.create);
