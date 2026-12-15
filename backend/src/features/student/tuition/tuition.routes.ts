import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentTuitionController } from "./tuition.controller";
import { makePaymentSchema } from "./tuition.validator";

export const studentTuitionRoutes = new Hono<AppEnv>();

// GET /student/tuition
studentTuitionRoutes.get("/", StudentTuitionController.getTuition);

// POST /student/tuition/pay
studentTuitionRoutes.post(
  "/pay",
  zValidator("json", makePaymentSchema),
  StudentTuitionController.payTuition
);
