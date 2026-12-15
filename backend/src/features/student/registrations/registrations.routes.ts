import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentRegistrationsController } from "./registrations.controller";

export const studentRegistrationsRoutes = new Hono<AppEnv>();

const requestRegistrationSchema = z.object({
  enrollmentId: z.string().uuid(),
  subjectId: z.string().uuid(),
  remarks: z.string().max(255).optional(),
});

studentRegistrationsRoutes.get(
  "/",
  StudentRegistrationsController.listRegistrations
);
studentRegistrationsRoutes.post(
  "/",
  zValidator("json", requestRegistrationSchema),
  StudentRegistrationsController.requestRegistration
);
