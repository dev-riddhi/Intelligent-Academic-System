import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../../db/index";
import { users } from "../../db/schema/index";
import { env } from "../../config/env";
import {
  AuthUserPayload,
  UserRole,
} from "../../middleware/auth.middleware";
import { AppError } from "../../middleware/error.middleware";
import { UserRefreshTokenModel } from "./user-refresh-token.model";
import { LoginInput, ChangePasswordInput } from "./auth.validator";

function parseExpiryToMs(expiry: string): number {
  const match = expiry.trim().match(/^(\d+)([smhd])$/i);
  if (!match) {
    const numeric = Number(expiry);
    return Number.isFinite(numeric) ? numeric * 1000 : 15 * 60 * 1000;
  }
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    case "d":
      return value * 24 * 60 * 60 * 1000;
    default:
      return 15 * 60 * 1000;
  }
}

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateTokens(payload: AuthUserPayload) {
    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      jwtid: randomUUID(),
      expiresIn: env.JWT_ACCESS_EXPIRY as any,
    });

    const refreshToken = jwt.sign(
      { id: payload.id, role: payload.role, type: "refresh" },
      env.JWT_REFRESH_SECRET,
      {
        jwtid: randomUUID(),
        expiresIn: env.JWT_REFRESH_EXPIRY as any,
      }
    );

    return { accessToken, refreshToken };
  }

  static async login(input: LoginInput) {
    const normalizedEmail = input.email.trim().toLowerCase();

    const user = await db.query.users.findFirst({
      where: eq(users.email, normalizedEmail),
      with: {
        employee: {
          with: {
            department: true,
            employeeRoles: {
              with: {
                role: {
                  with: {
                    rolePermissions: {
                      with: {
                        permission: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        student: true,
      },
    });

    if (!user) {
      throw new AppError(401, "Invalid email or password");
    }

    if (!user.isActive) {
      throw new AppError(403, "Account is inactive");
    }

    const isMatch = await this.verifyPassword(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(401, "Invalid email or password");
    }

    const role: UserRole = ((user.userType || (user as any).role || "employee").toLowerCase() as UserRole);
    const assignedRoles = user.employee?.employeeRoles || [];
    const roles = assignedRoles.map((employeeRole) => employeeRole.role.name);
    const permissions = [
      ...new Set(
        assignedRoles.flatMap((employeeRole) =>
          employeeRole.role.rolePermissions.map(
            (rolePermission) => rolePermission.permission.name
          )
        )
      ),
    ];

    const payload: AuthUserPayload = {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      userName: user.userName,
      role,
      roles,
      permissions,
      isFaculty: user.employee?.isFaculty,
      departmentId: user.employee?.departmentId,
    };

    const tokens = this.generateTokens(payload);
    const now = Date.now();
    const accessExpiresAt = new Date(now + parseExpiryToMs(env.JWT_ACCESS_EXPIRY));
    const expiresAt = new Date(now + parseExpiryToMs(env.JWT_REFRESH_EXPIRY));

    await UserRefreshTokenModel.create({
      userId: user.id,
      refreshToken: tokens.refreshToken,
      accessToken: tokens.accessToken,
      accessExpiresAt,
      expiresAt,
    });

    return {
      user: payload,
      tokens,
    };
  }

  static async refreshAccessToken(token: string) {
    const storedToken = await UserRefreshTokenModel.findByRefreshToken(token);
    if (
      !storedToken ||
      new Date() > storedToken.expiresAt ||
      !storedToken.user.isActive
    ) {
      throw new AppError(401, "Invalid or expired refresh token");
    }

    const fullUser = await db.query.users.findFirst({
      where: eq(users.id, storedToken.user.id),
      with: {
        employee: {
          with: {
            employeeRoles: {
              with: {
                role: {
                  with: {
                    rolePermissions: {
                      with: {
                        permission: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        student: true,
      },
    });

    if (!fullUser || !fullUser.isActive) {
      throw new AppError(401, "Invalid or expired refresh token");
    }

    const role: UserRole = ((fullUser.userType || (fullUser as any).role || "employee").toLowerCase() as UserRole);
    const assignedRoles = fullUser.employee?.employeeRoles || [];
    const roles = assignedRoles.map((employeeRole) => employeeRole.role.name);
    const permissions = [
      ...new Set(
        assignedRoles.flatMap((employeeRole) =>
          employeeRole.role.rolePermissions.map(
            (rolePermission) => rolePermission.permission.name
          )
        )
      ),
    ];

    const payload: AuthUserPayload = {
      id: fullUser.id,
      name: `${fullUser.firstName} ${fullUser.lastName}`.trim(),
      email: fullUser.email,
      userName: fullUser.userName,
      role,
      roles,
      permissions,
      isFaculty: fullUser.employee?.isFaculty,
      departmentId: fullUser.employee?.departmentId,
    };

    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRY as any,
    });
    const accessExpiresAt = new Date(
      Date.now() + parseExpiryToMs(env.JWT_ACCESS_EXPIRY)
    );

    await UserRefreshTokenModel.updateAccessToken(
      storedToken.id,
      accessToken,
      accessExpiresAt
    );

    return {
      accessToken,
      refreshToken: token,
    };
  }

  static async revokeRefreshToken(token: string) {
    await UserRefreshTokenModel.revoke(token);
    return true;
  }

  static async changePassword(userId: string, data: ChangePasswordInput) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      throw new AppError(404, "User not found");
    }

    const isValid = await AuthService.verifyPassword(
      data.currentPassword,
      user.passwordHash
    );
    if (!isValid) {
      throw new AppError(400, "Current password is incorrect");
    }

    const passwordHash = await AuthService.hashPassword(data.newPassword);
    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));

    return true;
  }
}
