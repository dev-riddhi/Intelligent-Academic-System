import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { PayrollController } from "./payroll.controller";
import { query } from "./payroll.validator";

export const payrollRoutes = new Hono<AppEnv>();
payrollRoutes.get("/", zValidator("query", query), PayrollController.getPayroll);
