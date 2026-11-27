import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentTuitionController } from "./tuition.controller";

export const studentTuitionRoutes = new Hono<AppEnv>();

// GET /student/tuition
studentTuitionRoutes.get("/", StudentTuitionController.getTuition);

// POST /student/tuition/pay
const makePaymentSchema = z.object({
  amount: z.number().positive(),
  paymentMethod: z.enum([
    "CREDIT_CARD",
    "DEBIT_CARD",
    "UPI",
    "ONLINE",
    "BANK_TRANSFER",
  ]),
  remarks: z.string().optional(),
});

studentTuitionRoutes.post(
  "/pay",
  zValidator("json", makePaymentSchema),
  StudentTuitionController.payTuition
);
