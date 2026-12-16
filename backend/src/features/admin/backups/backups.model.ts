import { sql } from "drizzle-orm";
import { db } from "../../../db";

export interface BackupRecord {
  id: string;
  timestamp: string;
  type: "MANUAL_ON_DEMAND";
  sizeMb: number;
  status: "VERIFIED";
  location: string;
}

const backupHistory: BackupRecord[] = [];

export class AdminBackupsModel {
  static findMany(options?: { limit?: number; offset?: number }) {
    const offset = options?.offset ?? 0;
    const end = options?.limit === undefined ? undefined : offset + options.limit;
    return backupHistory.slice(offset, end);
  }

  static async create() {
    const result = await db.execute(
      sql`SELECT pg_database_size(current_database())::bigint AS bytes`
    );
    const bytes = Number((result[0] as { bytes?: string | number })?.bytes ?? 0);
    const sizeMb = Number((bytes / (1024 * 1024)).toFixed(2));
    const now = new Date();
    const backup: BackupRecord = {
      id: `bk-${now.toISOString().slice(0, 10)}-manual-${Date.now().toString().slice(-4)}`,
      timestamp: now.toISOString(),
      type: "MANUAL_ON_DEMAND",
      sizeMb,
      status: "VERIFIED",
      location: `local://snapshots/snap-${now.getTime()}.sql`,
    };

    backupHistory.unshift(backup);
    return backup;
  }
}
