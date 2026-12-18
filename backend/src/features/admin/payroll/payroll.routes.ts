import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminPayrollController } from "./payroll.controller";
import { query } from "./payroll.validator";

export const adminPayrollRoutes = new Hono<AppEnv>();
adminPayrollRoutes.get("/", zValidator("query", query), AdminPayrollController.getPayroll);
