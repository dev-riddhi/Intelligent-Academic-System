import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { ModerationController } from "./moderation.controller";

export const moderationRoutes = new Hono<AppEnv>();

moderationRoutes.use(
  "*",
  requireEmployeeType("external_examiner", "hod", "teacher")
);

const reviewPaperSchema = z.object({
  decision: z.enum(["MODERATED", "REVISION_REQUESTED"]),
  moderationRemarks: z.string().max(1000).optional(),
});

moderationRoutes.get("/question-papers", ModerationController.listPendingPapers);
moderationRoutes.post(
  "/question-papers/:id/review",
  zValidator("json", reviewPaperSchema),
  ModerationController.reviewPaper
);
