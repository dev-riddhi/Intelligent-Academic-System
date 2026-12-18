import { eq } from "drizzle-orm";
import { db } from "../../../db";
import { academicYears } from "../../../db/schema";

export class AdminSettingsModel {
  static async getCurrentTerm() {
    const year = await db.query.academicYears.findFirst({ where: eq(academicYears.isCurrent, true) });
    return year?.name ?? null;
  }
}
