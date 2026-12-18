import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { AdminFeesController } from "./fees.controller";
import { recordFeeSchema } from "./fees.validator";

export const adminFeesRoutes = new Hono<AppEnv>();
adminFeesRoutes.get("/", AdminFeesController.getFees);
adminFeesRoutes.get("/student-fees", AdminFeesController.getStudentFees);
adminFeesRoutes.post("/", zValidator("json", recordFeeSchema), AdminFeesController.recordFee);
