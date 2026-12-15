import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireAccounts } from "./accounts.middleware";
import { AccountsController } from "./accounts.controller";
import { recordFeeSchema } from "./accounts.validator";

export const accountsRoutes = new Hono<AppEnv>();

// Restrict to Accounts staff or Admin
accountsRoutes.use("*", requireAccounts);

// GET /employee/accounts/fees
accountsRoutes.get("/fees", AccountsController.getFees);

// POST /employee/accounts/fees
accountsRoutes.post(
  "/fees",
  zValidator("json", recordFeeSchema),
  AccountsController.recordFee
);

// GET /employee/accounts/payroll
accountsRoutes.get("/payroll", AccountsController.getPayroll);

// GET /employee/accounts/ledgers
accountsRoutes.get("/ledgers", AccountsController.getLedgers);
