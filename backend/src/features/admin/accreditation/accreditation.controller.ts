import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminAccreditationModel } from "./accreditation.model";

export class AdminAccreditationController {
  static async getAccreditation(c: Context<AppEnv>) {
    const { totalFaculty, totalCourses, totalStudents, totalUsers, verifiedUsers, attendanceCount } = await AdminAccreditationModel.getAccreditationCounts();

    const standards = [
      {
        code: "STD-101",
        title: "Faculty Qualifications & Ratios",
        status: totalFaculty > 0 ? "COMPLIANT" : "PENDING",
      },
      {
        code: "STD-102",
        title: "Curriculum Rigor & Credit Allocation",
        status: totalCourses > 0 ? "COMPLIANT" : "PENDING",
      },
      {
        code: "STD-103",
        title: "Identity Verification & FERPA Controls",
        status:
          totalUsers > 0 && verifiedUsers === totalUsers ? "COMPLIANT" : "PENDING",
      },
      {
        code: "STD-104",
        title: "Student Enrollment & Attendance Tracking",
        status: totalStudents > 0 || attendanceCount > 0 ? "COMPLIANT" : "PENDING",
      },
    ];

    const compliantCount = standards.filter((s) => s.status === "COMPLIANT").length;
    const score = `${((compliantCount / standards.length) * 100).toFixed(1)}%`;

    return c.json({
      success: true,
      data: {
        status: compliantCount === standards.length ? "FULLY_ACCREDITED" : "IN_REVIEW",
        accreditationBody: "Institutional Governance & Academic Audit",
        lastAuditDate: new Date().toISOString().split("T")[0],
        nextEvaluationDate: null,
        complianceScore: score,
        standards,
      },
    });
  }
}
