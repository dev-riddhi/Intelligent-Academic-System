import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminAcademicYearsController } from "./academic-year.controller";
import { createAcademicYearSchema, updateAcademicYearSchema } from "./academic-year.validator";

export const adminAcademicYearsRoutes = new Hono<AppEnv>();

adminAcademicYearsRoutes.get("/", AdminAcademicYearsController.list);
adminAcademicYearsRoutes.post(
  "/",
  zValidator("json", createAcademicYearSchema),
  AdminAcademicYearsController.create
);
adminAcademicYearsRoutes.get("/:id", AdminAcademicYearsController.getById);
adminAcademicYearsRoutes.patch(
  "/:id",
  zValidator("json", updateAcademicYearSchema),
  AdminAcademicYearsController.update
);
adminAcademicYearsRoutes.delete("/:id", AdminAcademicYearsController.delete);
