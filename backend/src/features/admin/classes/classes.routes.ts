import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminClassesController } from "./classes.controller";
import { createClassSchema, updateClassSchema } from "./classes.validator";

export const adminClassesRoutes = new Hono<AppEnv>();

adminClassesRoutes.get("/", AdminClassesController.list);
adminClassesRoutes.get("/:id", AdminClassesController.getById);
adminClassesRoutes.post(
  "/",
  zValidator("json", createClassSchema),
  AdminClassesController.create
);
adminClassesRoutes.patch(
  "/:id",
  zValidator("json", updateClassSchema),
  AdminClassesController.update
);
adminClassesRoutes.delete("/:id", AdminClassesController.delete);
