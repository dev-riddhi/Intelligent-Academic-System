import { Context } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminSettingsModel } from "./settings.model";

let settings: {
  institutionName: string;
  institutionCode: string;
  currentTerm: string | null;
  gradingScale: string;
  attendanceMandatePercent: number;
  ferpaStrictPolicy: boolean;
} = {
  institutionName: "Intelligent Academic System",
  institutionCode: "IAS",
  currentTerm: null,
  gradingScale: "4.0 Scale Standard",
  attendanceMandatePercent: 75,
  ferpaStrictPolicy: true,
};

export class AdminSettingsController {
  static async getSettings(c: Context<AppEnv>) {
    const currentTerm = await AdminSettingsModel.getCurrentTerm();
    return c.json({
      success: true,
      data: {
        ...settings,
        currentTerm: settings.currentTerm ?? currentTerm ?? "Unassigned",
      },
    });
  }

  static updateSettings(c: Context<AppEnv>, updates: Partial<typeof settings>) {
    settings = { ...settings, ...updates };
    return c.json({
      success: true,
      data: settings,
    });
  }
}
