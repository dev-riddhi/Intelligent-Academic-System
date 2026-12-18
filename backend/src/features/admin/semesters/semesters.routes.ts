import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSemestersController } from "./semesters.controller";
import {
  createSemesterSchema,
  updateSemesterSchema,
} from "./semesters.validator";

export const adminSemestersRoutes = new Hono<AppEnv>();

// Semesters
adminSemestersRoutes.get("/", AdminSemestersController.listSemesters);
adminSemestersRoutes.post(
  "/",
  zValidator("json", createSemesterSchema),
  AdminSemestersController.createSemester
);
adminSemestersRoutes.patch(
  "/:id",
  zValidator("json", updateSemesterSchema),
  AdminSemestersController.updateSemester
);
adminSemestersRoutes.delete("/:id", AdminSemestersController.deleteSemester);
