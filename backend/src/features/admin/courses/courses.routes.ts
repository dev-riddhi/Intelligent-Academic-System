import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminCoursesController } from "./courses.controller";
import { createCourseSchema, updateCourseSchema } from "./courses.validator";

export const adminCoursesRoutes = new Hono<AppEnv>();

adminCoursesRoutes.get("/", AdminCoursesController.list);
adminCoursesRoutes.get("/options", AdminCoursesController.options);
adminCoursesRoutes.post("/", zValidator("json", createCourseSchema), AdminCoursesController.create);
adminCoursesRoutes.get("/:id", AdminCoursesController.getById);
adminCoursesRoutes.patch("/:id", zValidator("json", updateCourseSchema), AdminCoursesController.update);
adminCoursesRoutes.delete("/:id", AdminCoursesController.delete);
