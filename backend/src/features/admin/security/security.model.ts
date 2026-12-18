import { count, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "../../../db";
import { userRefreshTokens, users } from "../../../db/schema";
export class AdminSecurityModel {
  static async getSecurityStats() {
    const [active, revoked, total, verified, recentTokens] = await Promise.all([
      db.select({ total: count() }).from(userRefreshTokens).where(isNull(userRefreshTokens.revokedAt)),
      db.select({ total: count() }).from(userRefreshTokens).where(isNotNull(userRefreshTokens.revokedAt)),
      db.select({ total: count() }).from(users),
      db.select({ total: count() }).from(users).where(eq(users.isVerified, true)),
      db.query.userRefreshTokens.findMany({ orderBy: [desc(userRefreshTokens.createdAt)], limit: 10, columns: { userId: true, createdAt: true, revokedAt: true }, with: { user: { columns: { email: true } } } }),
    ]);
    return { active: active[0]?.total ?? 0, revoked: revoked[0]?.total ?? 0, total: total[0]?.total ?? 0, verified: verified[0]?.total ?? 0, recentTokens };
  }
}
