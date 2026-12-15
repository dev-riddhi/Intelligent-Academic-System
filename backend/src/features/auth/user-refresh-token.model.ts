import { createHash } from "crypto";
import { eq, and, isNull } from "drizzle-orm";
import { db } from "../../db/index";
import {
  employeeRefreshTokens,
  studentRefreshTokens,
} from "../../db/schema/index";

export type EmployeeRefreshToken = typeof employeeRefreshTokens.$inferSelect;
export type StudentRefreshToken = typeof studentRefreshTokens.$inferSelect;

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface CreateSessionTokenInput {
  subjectType?: "employee" | "student";
  userId: string;
  refreshToken: string;
  accessToken?: string | null;
  accessExpiresAt?: Date | null;
  expiresAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export class UserRefreshTokenModel {
  static async findByRefreshToken(refreshToken: string) {
    const hashed = hashSessionToken(refreshToken);

    const empSession = await db.query.employeeRefreshTokens.findFirst({
      where: and(
        eq(employeeRefreshTokens.refreshToken, hashed),
        isNull(employeeRefreshTokens.revokedAt)
      ),
      with: { employee: true },
    });

    if (empSession) {
      return {
        ...empSession,
        userId: empSession.employeeId,
        subjectType: "employee" as const,
        user: {
          id: empSession.employee.id,
          email: empSession.employee.email,
          role: "employee",
          isActive: empSession.employee.isActive,
          deletedAt: empSession.employee.deletedAt,
        },
      };
    }

    const stuSession = await db.query.studentRefreshTokens.findFirst({
      where: and(
        eq(studentRefreshTokens.refreshToken, hashed),
        isNull(studentRefreshTokens.revokedAt)
      ),
      with: { student: true },
    });

    if (stuSession) {
      return {
        ...stuSession,
        userId: stuSession.studentId,
        subjectType: "student" as const,
        user: {
          id: stuSession.student.id,
          email: stuSession.student.email,
          role: "student",
          isActive: stuSession.student.isActive,
          deletedAt: stuSession.student.deletedAt,
        },
      };
    }

    return undefined;
  }

  static async findByAccessToken(accessToken: string) {
    const hashed = hashSessionToken(accessToken);

    const empSession = await db.query.employeeRefreshTokens.findFirst({
      where: and(
        eq(employeeRefreshTokens.accessToken, hashed),
        isNull(employeeRefreshTokens.revokedAt)
      ),
      with: { employee: true },
    });

    if (empSession) {
      return {
        ...empSession,
        userId: empSession.employeeId,
        subjectType: "employee" as const,
        user: {
          id: empSession.employee.id,
          email: empSession.employee.email,
          role: "employee",
          isActive: empSession.employee.isActive,
          deletedAt: empSession.employee.deletedAt,
        },
      };
    }

    const stuSession = await db.query.studentRefreshTokens.findFirst({
      where: and(
        eq(studentRefreshTokens.accessToken, hashed),
        isNull(studentRefreshTokens.revokedAt)
      ),
      with: { student: true },
    });

    if (stuSession) {
      return {
        ...stuSession,
        userId: stuSession.studentId,
        subjectType: "student" as const,
        user: {
          id: stuSession.student.id,
          email: stuSession.student.email,
          role: "student",
          isActive: stuSession.student.isActive,
          deletedAt: stuSession.student.deletedAt,
        },
      };
    }

    return undefined;
  }

  static async create(data: CreateSessionTokenInput) {
    const payload = {
      refreshToken: hashSessionToken(data.refreshToken),
      accessToken: data.accessToken
        ? hashSessionToken(data.accessToken)
        : null,
      accessExpiresAt: data.accessExpiresAt ?? null,
      expiresAt: data.expiresAt,
      ipAddress: data.ipAddress ?? null,
      userAgent: data.userAgent ?? null,
    };

    if (data.subjectType === "student") {
      const [created] = await db
        .insert(studentRefreshTokens)
        .values({ ...payload, studentId: data.userId })
        .returning();
      return { ...created, userId: created.studentId };
    }

    const [created] = await db
      .insert(employeeRefreshTokens)
      .values({ ...payload, employeeId: data.userId })
      .returning();
    return { ...created, userId: created.employeeId };
  }

  static async updateAccessToken(
    id: string,
    accessToken: string,
    accessExpiresAt: Date
  ) {
    const hashed = hashSessionToken(accessToken);
    const [empUpdated] = await db
      .update(employeeRefreshTokens)
      .set({ accessToken: hashed, accessExpiresAt, updatedAt: new Date() })
      .where(eq(employeeRefreshTokens.id, id))
      .returning();
    if (empUpdated) return empUpdated;

    const [stuUpdated] = await db
      .update(studentRefreshTokens)
      .set({ accessToken: hashed, accessExpiresAt, updatedAt: new Date() })
      .where(eq(studentRefreshTokens.id, id))
      .returning();
    return stuUpdated;
  }

  static async revoke(refreshToken: string) {
    const hashed = hashSessionToken(refreshToken);
    const [empUpdated] = await db
      .update(employeeRefreshTokens)
      .set({ revokedAt: new Date(), updatedAt: new Date() })
      .where(eq(employeeRefreshTokens.refreshToken, hashed))
      .returning();
    if (empUpdated) return empUpdated;

    const [stuUpdated] = await db
      .update(studentRefreshTokens)
      .set({ revokedAt: new Date(), updatedAt: new Date() })
      .where(eq(studentRefreshTokens.refreshToken, hashed))
      .returning();
    return stuUpdated;
  }

  static async revokeAllForUser(userId: string) {
    const now = new Date();
    const [empRevoked, stuRevoked] = await Promise.all([
      db
        .update(employeeRefreshTokens)
        .set({ revokedAt: now, updatedAt: now })
        .where(
          and(
            eq(employeeRefreshTokens.employeeId, userId),
            isNull(employeeRefreshTokens.revokedAt)
          )
        )
        .returning(),
      db
        .update(studentRefreshTokens)
        .set({ revokedAt: now, updatedAt: now })
        .where(
          and(
            eq(studentRefreshTokens.studentId, userId),
            isNull(studentRefreshTokens.revokedAt)
          )
        )
        .returning(),
    ]);
    return [...empRevoked, ...stuRevoked];
  }
}
