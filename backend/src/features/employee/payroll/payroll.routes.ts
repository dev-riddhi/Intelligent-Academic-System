import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { PayrollController } from "./payroll.controller";
import {
  employeeParams,
  query,
  updateSalarySchema,
} from "./payroll.validator";

export const payrollRoutes = new Hono<AppEnv>();
payrollRoutes.get("/", zValidator("query", query), PayrollController.getPayroll);
payrollRoutes.get("/salaries", PayrollController.listSalaries);
payrollRoutes.patch(
  "/salaries/:employeeId",
  zValidator("param", employeeParams),
  zValidator("json", updateSalarySchema),
  (c) =>
    PayrollController.updateSalary(
      c,
      c.req.valid("param").employeeId,
      c.req.valid("json")
    )
);
