import { Context } from "hono";
import { desc, eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import {
  examModerationCommittees,
  examQuestionPapers,
} from "../../../db/schema/index";
import { EmployeeModel } from "../../../models/index";

export class ModerationController {
  static async listPendingPapers(c: Context<AppEnv>) {
    const status = c.req.query("status") as
      | "SUBMITTED_FOR_MODERATION"
      | "REVISION_REQUESTED"
      | "MODERATED"
      | undefined;

    const data = await db.query.examQuestionPapers.findMany({
      where: status
        ? eq(examQuestionPapers.status, status)
        : eq(examQuestionPapers.status, "SUBMITTED_FOR_MODERATION"),
      orderBy: [desc(examQuestionPapers.createdAt)],
      limit: 50,
      with: { exam: true, subject: true, submittedByEmployee: true },
    });

    return c.json({ success: true, data });
  }

  static async reviewPaper(c: Context<AppEnv>) {
    const user = c.get("user");
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as {
      decision: "MODERATED" | "REVISION_REQUESTED";
      moderationRemarks?: string;
    };

    const paper = await db.query.examQuestionPapers.findFirst({
      where: eq(examQuestionPapers.id, id),
    });
    if (!paper) throw new AppError(404, "Question paper not found");

    if (paper.status !== "SUBMITTED_FOR_MODERATION") {
      throw new AppError(
        400,
        `Question paper must be SUBMITTED_FOR_MODERATION to review (current: '${paper.status}')`
      );
    }

    // Prevent the author from moderating their own paper unless admin
    if (user.role !== "admin") {
      const emp = await EmployeeModel.findByUserId(user.id);
      if (emp && emp.id === paper.submittedBy) {
        throw new AppError(
          403,
          "Separation of duties: Author cannot moderate their own question paper"
        );
      }

      if (user.employeeType === "teacher" && emp) {
        const committeeMember =
          await db.query.examModerationCommittees.findFirst({
            where: eq(examModerationCommittees.employeeId, emp.id),
          });
        if (!committeeMember) {
          throw new AppError(
            403,
            "Teacher must be assigned to an exam moderation committee to review papers"
          );
        }
      }
    }

    const [updated] = await db
      .update(examQuestionPapers)
      .set({
        status: body.decision,
        moderatedBy: user.id,
        moderatedAt: new Date(),
        moderationRemarks: body.moderationRemarks ?? null,
        updatedAt: new Date(),
      })
      .where(eq(examQuestionPapers.id, id))
      .returning();

    return c.json({ success: true, data: updated });
  }
}
