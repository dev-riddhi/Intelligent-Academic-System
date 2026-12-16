import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminProgramsController } from "./programs.controller";
import { createProgramSchema, updateProgramSchema } from "./programs.validator";

export const adminProgramsRoutes = new Hono<AppEnv>();

adminProgramsRoutes.get("/", AdminProgramsController.list);
adminProgramsRoutes.post("/", zValidator("json", createProgramSchema), AdminProgramsController.create);
adminProgramsRoutes.get("/:id", AdminProgramsController.getById);
adminProgramsRoutes.patch("/:id", zValidator("json", updateProgramSchema), AdminProgramsController.update);
adminProgramsRoutes.delete("/:id", AdminProgramsController.delete);
