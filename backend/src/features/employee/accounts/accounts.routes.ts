import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireAccounts } from "./accounts.middleware";
import { AccountsController } from "./accounts.controller";

export const accountsRoutes = new Hono<AppEnv>();

// Restrict to Accounts staff or Admin
accountsRoutes.use("*", requireAccounts);

// GET /employee/accounts/fees
accountsRoutes.get("/fees", AccountsController.getFees);

// POST /employee/accounts/fees
const recordFeeSchema = z.object({
  studentId: z.string().uuid(),
  transactionId: z.string().min(5),
  amount: z.number().positive(),
  paymentMethod: z.enum([
    "CASH",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "BANK_TRANSFER",
    "UPI",
    "ONLINE",
  ]),
  remarks: z.string().optional(),
});

accountsRoutes.post(
  "/fees",
  zValidator("json", recordFeeSchema),
  AccountsController.recordFee
);

// GET /employee/accounts/payroll
accountsRoutes.get("/payroll", AccountsController.getPayroll);

// GET /employee/accounts/ledgers
accountsRoutes.get("/ledgers", AccountsController.getLedgers);
