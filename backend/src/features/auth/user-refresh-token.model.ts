import { eq, and, isNull } from "drizzle-orm";
import { db } from "../../db/index";
import { userRefreshTokens } from "../../db/schema/index";

export type UserRefreshToken = typeof userRefreshTokens.$inferSelect;
export type NewUserRefreshToken = typeof userRefreshTokens.$inferInsert;

export class UserRefreshTokenModel {
  static async findByRefreshToken(refreshToken: string) {
    return db.query.userRefreshTokens.findFirst({
      where: and(
        eq(userRefreshTokens.refreshToken, refreshToken),
        isNull(userRefreshTokens.revokedAt)
      ),
      with: {
        user: true,
      },
    });
  }

  static async findByAccessToken(accessToken: string) {
    return db.query.userRefreshTokens.findFirst({
      where: and(
        eq(userRefreshTokens.accessToken, accessToken),
        isNull(userRefreshTokens.revokedAt)
      ),
      with: {
        user: true,
      },
    });
  }

  static async create(data: NewUserRefreshToken) {
    const [created] = await db.insert(userRefreshTokens).values(data).returning();
    return created;
  }

  static async updateAccessToken(
    id: string,
    accessToken: string,
    accessExpiresAt: Date
  ) {
    const [updated] = await db
      .update(userRefreshTokens)
      .set({
        accessToken,
        accessExpiresAt,
        updatedAt: new Date(),
      })
      .where(eq(userRefreshTokens.id, id))
      .returning();
    return updated;
  }

  static async revoke(refreshToken: string) {
    const [updated] = await db
      .update(userRefreshTokens)
      .set({ revokedAt: new Date(), updatedAt: new Date() })
      .where(eq(userRefreshTokens.refreshToken, refreshToken))
      .returning();
    return updated;
  }

  static async revokeAllForUser(userId: string) {
    return db
      .update(userRefreshTokens)
      .set({ revokedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(userRefreshTokens.userId, userId),
          isNull(userRefreshTokens.revokedAt)
        )
      )
      .returning();
  }
}
