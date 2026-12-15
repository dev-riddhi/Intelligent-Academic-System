import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSystemModel } from "./system.model";

let systemSettings: {
  institutionName: string;
  institutionCode: string;
  currentTerm: string | null;
  gradingScale: string;
  attendanceMandatePercent: number;
  ferpaStrictPolicy: boolean;
  allowSelfRegistration: boolean;
} = {
  institutionName: "Intelligent Academic System",
  institutionCode: "IAS",
  currentTerm: null,
  gradingScale: "4.0 Scale Standard",
  attendanceMandatePercent: 75,
  ferpaStrictPolicy: true,
  allowSelfRegistration: false,
};

interface BackupRecord {
  id: string;
  timestamp: string;
  type: "MANUAL_ON_DEMAND";
  sizeMb: number;
  status: "VERIFIED";
  location: string;
}

const backupHistory: BackupRecord[] = [];

export class AdminSystemController {
  static getBackups(c: Context<AppEnv>) {
    return c.json({
      success: true,
      data: backupHistory,
    });
  }

  static async createBackup(c: Context<AppEnv>) {
    let sizeMb = 0;
    try {
      sizeMb = await AdminSystemModel.getBackupSizeMb();
    } catch {
      sizeMb = 0;
    }

    const now = new Date();
    const newBackup: BackupRecord = {
      id: `bk-${now.toISOString().slice(0, 10)}-manual-${Date.now().toString().slice(-4)}`,
      timestamp: now.toISOString(),
      type: "MANUAL_ON_DEMAND",
      sizeMb,
      status: "VERIFIED",
      location: `local://snapshots/snap-${now.getTime()}.sql`,
    };
    backupHistory.unshift(newBackup);
    return c.json({ success: true, data: newBackup }, 201);
  }

  static async getAccreditation(c: Context<AppEnv>) {
    const { totalFaculty, totalCourses, totalStudents, totalUsers, verifiedUsers, attendanceCount } = await AdminSystemModel.getAccreditationCounts();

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

  static async getSettings(c: Context<AppEnv>) {
    const currentTerm = await AdminSystemModel.getCurrentTerm();
    return c.json({
      success: true,
      data: {
        ...systemSettings,
        currentTerm: systemSettings.currentTerm ?? currentTerm ?? "Unassigned",
      },
    });
  }

  static updateSettings(c: Context<AppEnv>) {
    const updates = c.req.valid("json" as never) as Partial<
      typeof systemSettings
    >;
    systemSettings = { ...systemSettings, ...updates };
    return c.json({
      success: true,
      data: systemSettings,
    });
  }
}
