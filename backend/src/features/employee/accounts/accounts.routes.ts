import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeePermission } from "../../../middleware/employee.middleware";
import { AccountsController } from "./accounts.controller";
import { recordFeeSchema } from "./accounts.validator";

export const accountsRoutes = new Hono<AppEnv>();

// GET /employee/accounts/fees
accountsRoutes.get(
  "/fees",
  requireEmployeePermission("finance:read"),
  AccountsController.getFees
);

// POST /employee/accounts/fees
accountsRoutes.post(
  "/fees",
  requireEmployeePermission("finance:write"),
  zValidator("json", recordFeeSchema),
  AccountsController.recordFee
);

// GET /employee/accounts/payroll
accountsRoutes.get(
  "/payroll",
  requireEmployeePermission("finance:read"),
  AccountsController.getPayroll
);

// GET /employee/accounts/ledgers
accountsRoutes.get(
  "/ledgers",
  requireEmployeePermission("finance:read"),
  AccountsController.getLedgers
);
