import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentTuitionController } from "./tuition.controller";

export const studentTuitionRoutes = new Hono<AppEnv>();

const payTuitionSchema = z.object({
  amount: z.number().positive(),
  paymentMethod: z.enum([
    "CASH",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "BANK_TRANSFER",
    "UPI",
    "ONLINE",
  ]),
  semester: z.number().int().positive().optional(),
  academicYearId: z.string().uuid().optional(),
  semesterId: z.string().uuid().optional(),
  feeId: z.string().uuid().optional(),
  remarks: z.string().optional(),
});

studentTuitionRoutes.get("/", StudentTuitionController.getTuition);
studentTuitionRoutes.get(
  "/history",
  StudentTuitionController.getPaymentHistory
);
studentTuitionRoutes.post(
  "/pay",
  zValidator("json", payTuitionSchema),
  StudentTuitionController.payTuition
);
