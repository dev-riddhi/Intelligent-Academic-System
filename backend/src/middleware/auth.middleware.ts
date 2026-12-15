import { Context, Next } from "hono";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import {
  UserRefreshTokenModel,
  hashSessionToken,
} from "../features/auth/user-refresh-token.model";

export type UserRole = "admin" | "employee" | "student";
export type EmployeeType =
  | "teacher"
  | "it"
  | "accounts"
  | "staff"
  | "vc"
  | "pro_vc"
  | "registrar"
  | "coe"
  | "dean"
  | "hod"
  | "program_coordinator"
  | "librarian"
  | "ta_lab_instructor"
  | "external_examiner";

export const EMPLOYEE_TYPES: readonly EmployeeType[] = [
  "teacher",
  "it",
  "accounts",
  "staff",
  "vc",
  "pro_vc",
  "registrar",
  "coe",
  "dean",
  "hod",
  "program_coordinator",
  "librarian",
  "ta_lab_instructor",
  "external_examiner",
] as const;

export type RbacRole =
  | "SUPER_ADMIN"
  | "REGISTRAR"
  | "EXAM_CONTROLLER"
  | "ACCOUNTS"
  | "DEAN"
  | "HOD"
  | "COORDINATOR"
  | "FACULTY"
  | "STUDENT";

export const GLOBAL_RBAC_ROLES: readonly RbacRole[] = [
  "SUPER_ADMIN",
  "REGISTRAR",
  "EXAM_CONTROLLER",
  "ACCOUNTS",
] as const;

export interface RoleAssignmentEntry {
  id?: string;
  role: RbacRole;
  facultyId: string | null;
  departmentId: string | null;
  programId: string | null;
}

export interface RoleScopeAssignment {
  roleName: string;
  schoolId?: string | null;
  departmentId?: string | null;
  programId?: string | null;
  batchId?: string | null;
  academicYearId?: string | null;
}

export interface AuthUserPayload {
  id: string;
  email: string;
  userName: string;
  role: UserRole;
  employeeType?: EmployeeType;
  isFaculty?: boolean;
  departmentId?: string;
  name?: string;
  permissions?: string[];
  scopes?: RoleScopeAssignment[];
  roles?: RbacRole[];
  roleAssignments?: RoleAssignmentEntry[];
}

export interface RefreshTokenPayload {
  id: string;
  role: UserRole;
  type: "refresh";
}

export type AppEnv = {
  Variables: {
    user: AuthUserPayload;
    accessToken?: string;
    refreshToken?: string;
  };
};

async function peekJsonBody(c: Context<AppEnv>): Promise<Record<string, unknown> | null> {
  const method = c.req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }
  const contentType = c.req.header("content-type") || "";
  if (!contentType.includes("application/json")) {
    return null;
  }
  try {
    const validated = c.req.valid("json" as never) as unknown;
    if (validated && typeof validated === "object") {
      return validated as Record<string, unknown>;
    }
  } catch {
    // No validator ran yet; fall through to c.req.json() which Hono caches internally
  }
  try {
    const parsed = await c.req.json();
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function verifyAccessJwt(
  token: string
): { payload: AuthUserPayload } | { error: string } {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUserPayload;
    return { payload: decoded };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return { error: "access_token expired" };
    }
    return { error: "Invalid access token" };
  }
}

function verifyRefreshJwt(
  token: string
): { payload: RefreshTokenPayload } | { error: string } {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET
    ) as RefreshTokenPayload;
    return { payload: decoded };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return { error: "refresh_token expired" };
    }
    return { error: "Invalid refresh token" };
  }
}

/**
 * Ensures request has valid, unrevoked, unexpired access & refresh token session in DB,
 * verifies token expirations ("access_token expired" / "refresh_token expired"),
 * and checks decoded/session payloads against DB user and request payload.
 */
export const requireAuth = async (c: Context<AppEnv>, next: Next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json(
      { success: false, error: "Authentication token required" },
      401
    );
  }

  const accessToken = authHeader.substring(7).trim();
  const body = await peekJsonBody(c);
  const requestRefreshToken =
    c.req.header("x-refresh-token")?.trim() ||
    (typeof body?.refreshToken === "string" ? body.refreshToken.trim() : undefined);

  // 1. Verify access token JWT signature & expiration
  const accessCheck = verifyAccessJwt(accessToken);
  if ("error" in accessCheck) {
    return c.json({ success: false, error: accessCheck.error }, 401);
  }
  const decoded = accessCheck.payload;

  // 2. If refresh token supplied with request, verify its JWT signature & expiration
  let reqRefreshDecoded: RefreshTokenPayload | null = null;
  if (requestRefreshToken) {
    const refreshCheck = verifyRefreshJwt(requestRefreshToken);
    if ("error" in refreshCheck) {
      return c.json({ success: false, error: refreshCheck.error }, 401);
    }
    reqRefreshDecoded = refreshCheck.payload;
  }

  // 3. Verify access token exists in DB (and is unrevoked)
  const session = await UserRefreshTokenModel.findByAccessToken(accessToken);
  if (!session || !session.user) {
    return c.json(
      { success: false, error: "Access token not found in database or revoked" },
      401
    );
  }

  // 4. Verify DB access token expiration
  if (session.accessExpiresAt && new Date() > session.accessExpiresAt) {
    return c.json({ success: false, error: "access_token expired" }, 401);
  }

  // 5. Verify paired refresh token exists in DB & is not expired
  if (new Date() > session.expiresAt) {
    return c.json({ success: false, error: "refresh_token expired" }, 401);
  }

  // 6. If request included refreshToken (header or payload), verify it exists in DB & matches session
  if (requestRefreshToken) {
    const refreshSession = await UserRefreshTokenModel.findByRefreshToken(requestRefreshToken);
    if (!refreshSession || refreshSession.refreshToken !== session.refreshToken) {
      return c.json(
        { success: false, error: "Refresh token not found in database or does not match session" },
        401
      );
    }
    if (
      reqRefreshDecoded &&
      (reqRefreshDecoded.id !== decoded.id || reqRefreshDecoded.role !== decoded.role)
    ) {
      return c.json(
        { success: false, error: "Token payload mismatch with request refresh token" },
        401
      );
    }
  }

  // 7. Verify user active status & token payload matches DB user record
  if (!session.user.isActive) {
    return c.json({ success: false, error: "Account is inactive" }, 403);
  }

  const roleMatches =
    session.subjectType === "student"
      ? decoded.role === "student"
      : decoded.role === "admin" || decoded.role === "employee";

  if (
    decoded.id !== session.userId ||
    decoded.email.toLowerCase() !== session.user.email.toLowerCase() ||
    !roleMatches
  ) {
    return c.json(
      { success: false, error: "Token payload mismatch with user record" },
      401
    );
  }

  c.set("user", decoded);
  c.set("accessToken", accessToken);
  c.set("refreshToken", session.refreshToken);
  await next();
};

/**
 * Validates refresh token from request payload/header against JWT expiration,
 * database persistence (`users_refresh_tokens`), and optional access token + payload claims.
 */
export const requireRefreshAuth = async (c: Context<AppEnv>, next: Next) => {
  const body = await peekJsonBody(c);
  const refreshToken =
    (typeof body?.refreshToken === "string" ? body.refreshToken.trim() : undefined) ||
    c.req.header("x-refresh-token")?.trim();

  if (!refreshToken) {
    return c.json({ success: false, error: "Refresh token required" }, 401);
  }

  // 1. Verify refresh token JWT signature & expiration
  const refreshCheck = verifyRefreshJwt(refreshToken);
  if ("error" in refreshCheck) {
    return c.json({ success: false, error: refreshCheck.error }, 401);
  }
  const refreshDecoded = refreshCheck.payload;

  // 2. If access token is also supplied in header or payload, verify its expiration too
  const authHeader = c.req.header("Authorization");
  const requestAccessToken =
    (authHeader?.startsWith("Bearer ") ? authHeader.substring(7).trim() : undefined) ||
    c.req.header("x-access-token")?.trim() ||
    (typeof body?.accessToken === "string" ? body.accessToken.trim() : undefined);

  let accessDecoded: AuthUserPayload | null = null;
  if (requestAccessToken) {
    const accessCheck = verifyAccessJwt(requestAccessToken);
    if ("error" in accessCheck) {
      return c.json({ success: false, error: accessCheck.error }, 401);
    }
    accessDecoded = accessCheck.payload;
  }

  // 3. Check refresh token exists in DB (and unrevoked)
  const session = await UserRefreshTokenModel.findByRefreshToken(refreshToken);
  if (!session || !session.user) {
    return c.json(
      { success: false, error: "Refresh token not found in database or revoked" },
      401
    );
  }

  // 4. Check DB refresh expiration
  if (new Date() > session.expiresAt) {
    return c.json({ success: false, error: "refresh_token expired" }, 401);
  }

  // 5. If access token was provided with request, verify it exists in this DB session & payload matches
  if (requestAccessToken) {
    const accessSession = await UserRefreshTokenModel.findByAccessToken(requestAccessToken);
    if (!accessSession || session.accessToken !== hashSessionToken(requestAccessToken)) {
      return c.json(
        { success: false, error: "Access token not found in database or does not match session" },
        401
      );
    }
    if (session.accessExpiresAt && new Date() > session.accessExpiresAt) {
      return c.json({ success: false, error: "access_token expired" }, 401);
    }
    if (
      accessDecoded &&
      (accessDecoded.id !== refreshDecoded.id ||
        accessDecoded.email.toLowerCase() !== session.user.email.toLowerCase())
    ) {
      return c.json(
        { success: false, error: "Token payload mismatch" },
        401
      );
    }
  }

  // 6. Verify user active status & refresh token payload matches DB user
  if (!session.user.isActive) {
    return c.json({ success: false, error: "Account is inactive" }, 403);
  }

  const refreshRoleMatches =
    session.subjectType === "student"
      ? refreshDecoded.role === "student"
      : refreshDecoded.role === "admin" || refreshDecoded.role === "employee";

  if (refreshDecoded.id !== session.userId || !refreshRoleMatches) {
    return c.json(
      { success: false, error: "Refresh token payload mismatch with user record" },
      401
    );
  }

  c.set("refreshToken", refreshToken);
  await next();
};
