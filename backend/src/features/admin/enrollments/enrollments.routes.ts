import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppEnv } from "../../../middleware/auth.middleware";
import { EnrollmentController } from "./enrollments.controller";
import {
  createEnrollment,
  enrollmentParams,
  listEnrollments,
  updateEnrollment,
} from "./enrollments.validator";

export const enrollmentRoutes = new Hono<AppEnv>();

enrollmentRoutes.get("/", zValidator("query", listEnrollments), (c) =>
  EnrollmentController.list(c, c.req.valid("query"))
);
enrollmentRoutes.get("/:id", zValidator("param", enrollmentParams), (c) =>
  EnrollmentController.get(c, c.req.valid("param").id)
);
enrollmentRoutes.post("/", zValidator("json", createEnrollment), (c) =>
  EnrollmentController.create(c, c.req.valid("json"))
);
enrollmentRoutes.patch(
  "/:id",
  zValidator("param", enrollmentParams),
  zValidator("json", updateEnrollment),
  (c) => EnrollmentController.update(c, c.req.valid("param").id, c.req.valid("json"))
);
