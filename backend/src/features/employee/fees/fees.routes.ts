import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { FeesController } from "./fees.controller";
import { recordFeeSchema } from "./fees.validator";

export const feesRoutes = new Hono<AppEnv>();
feesRoutes.get("/", FeesController.getFees);
feesRoutes.post("/", zValidator("json", recordFeeSchema), FeesController.recordFee);
