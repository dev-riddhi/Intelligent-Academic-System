import { describe, it, expect, beforeAll, afterAll } from "vitest";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  departments,
  employeeRefreshTokens,
  employees,
} from "../src/db/schema/index";
import { env } from "../src/config/env";
import { AuthService } from "../src/features/auth/auth.service";
import { hashSessionToken } from "../src/features/auth/user-refresh-token.model";
import { api, loginAdmin } from "./helpers/testClient";

describe("Auth Feature Endpoints (/api/v1/auth)", () => {
  const uniqueSuffix = Date.now();
  const testEmail = `vitest.emp.${uniqueSuffix}@academia.edu`;
  const testUserName = `vitest_emp_${uniqueSuffix}`;
  const testEmpCode = `VIT-EMP-${uniqueSuffix}`;
  const testPassword = "TestPassword123!";
  let testDeptId: string;
  let createdDeptByTest = false;
  let createdUserId: string | null = null;
  let refreshToken = "";
  let accessToken = "";
  let otherUserRefreshToken = "";

  beforeAll(async () => {
    const existingDept = await db.query.departments.findFirst();
    if (existingDept) {
      testDeptId = existingDept.id;
    } else {
      const [dept] = await db
        .insert(departments)
        .values({
          name: `Test Department ${uniqueSuffix}`,
          code: `TD${uniqueSuffix.toString().slice(-4)}`,
        })
        .returning();
      testDeptId = dept.id;
      createdDeptByTest = true;
    }

    const passwordHash = await AuthService.hashPassword(testPassword);
    const [newEmp] = await db
      .insert(employees)
      .values({
        email: testEmail,
        passwordHash,
        name: "Vitest Tester",
        phone: "+1-555-010-9999",
        employeeCode: testEmpCode,
        departmentId: testDeptId,
        designation: "QA Faculty Fellow",
        joiningDate: "2026-11-01",
        employmentType: "FULL_TIME",
        isFaculty: true,
        isActive: true,
      })
      .returning();

    createdUserId = newEmp.id;

    const adminLogin = await loginAdmin();
    otherUserRefreshToken = adminLogin.refreshToken;
  });

  afterAll(async () => {
    if (createdUserId) {
      await db.delete(employees).where(eq(employees.id, createdUserId));
    }
    if (createdDeptByTest && testDeptId) {
      await db.delete(departments).where(eq(departments.id, testDeptId));
    }
  });

  it("POST /api/v1/auth/register is not exposed (returns 404)", async () => {
    const res = await api().post("/api/v1/auth/register").send({
      email: testEmail,
      password: testPassword,
    });
    expect(res.status).toBe(404);
  });

  it("POST /api/v1/auth/login rejects invalid validation payload with 400", async () => {
    const res = await api().post("/api/v1/auth/login").send({
      email: "not-an-email",
      password: "",
    });
    expect(res.status).toBe(400);
  });

  it("POST /api/v1/auth/login rejects wrong password with 401", async () => {
    const res = await api().post("/api/v1/auth/login").send({
      email: testEmail,
      password: "WrongPassword!",
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("POST /api/v1/auth/login succeeds and stores both access & refresh tokens in DB", async () => {
    const res = await api()
      .post("/api/v1/auth/login")
      .set("x-forwarded-for", "203.0.113.42")
      .set("user-agent", "VitestAgent/1.0")
      .send({
        email: testEmail.toUpperCase(),
        password: testPassword,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testEmail);
    expect(res.body.data.user.role).toBe("employee");
    expect(res.body.data.user.employeeType).toBe("teacher");
    expect(res.body.data.tokens.accessToken).toBeTruthy();
    expect(res.body.data.tokens.refreshToken).toBeTruthy();

    accessToken = res.body.data.tokens.accessToken;
    refreshToken = res.body.data.tokens.refreshToken;

    const dbSession = await db.query.employeeRefreshTokens.findFirst({
      where: eq(employeeRefreshTokens.refreshToken, hashSessionToken(refreshToken)),
    });
    expect(dbSession).toBeDefined();
    expect(dbSession?.accessToken).toBe(hashSessionToken(accessToken));
    expect(dbSession?.accessExpiresAt).toBeTruthy();
    expect(dbSession?.ipAddress).toBe("203.0.113.42");
    expect(dbSession?.userAgent).toBe("VitestAgent/1.0");
  });

  it("GET /api/v1/auth/me validates DB session, expiration, and payload", async () => {
    const unauth = await api().get("/api/v1/auth/me");
    expect(unauth.status).toBe(401);

    // Valid JWT that does NOT exist in DB must be rejected
    const rogueToken = jwt.sign(
      {
        id: createdUserId,
        email: testEmail,
        userName: testUserName,
        role: "employee",
      },
      env.JWT_SECRET,
      { expiresIn: "15m" }
    );
    const rogueRes = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${rogueToken}`);
    expect(rogueRes.status).toBe(401);

    // Valid DB-backed accessToken + matching x-refresh-token succeeds
    const auth = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .set("x-refresh-token", refreshToken);
    expect(auth.status).toBe(200);
    expect(auth.body.success).toBe(true);
    expect(auth.body.data.email).toBe(testEmail);
  });

  it("returns 'access_token expired' when access token is expired", async () => {
    const expiredAccess = jwt.sign(
      {
        id: createdUserId,
        email: testEmail,
        userName: testUserName,
        role: "employee",
      },
      env.JWT_SECRET,
      { expiresIn: "-10s" }
    );

    const res = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${expiredAccess}`);
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("access_token expired");
  });

  it("returns 'refresh_token expired' when refresh token is expired", async () => {
    const expiredRefresh = jwt.sign(
      { id: createdUserId, role: "employee", type: "refresh" },
      env.JWT_REFRESH_SECRET,
      { expiresIn: "-10s" }
    );

    // Via x-refresh-token on protected route
    const meRes = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .set("x-refresh-token", expiredRefresh);
    expect(meRes.status).toBe(401);
    expect(meRes.body.error).toBe("refresh_token expired");

    // Via POST /auth/refresh
    const refreshRes = await api().post("/api/v1/auth/refresh").send({
      refreshToken: expiredRefresh,
    });
    expect(refreshRes.status).toBe(401);
    expect(refreshRes.body.error).toBe("refresh_token expired");
  });

  it("rejects mismatched refresh token payload or cross-user session", async () => {
    const res = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .set("x-refresh-token", otherUserRefreshToken);
    expect(res.status).toBe(401);
  });

  it("POST /api/v1/auth/refresh rotates accessToken in DB and invalidates old accessToken", async () => {
    const badRes = await api().post("/api/v1/auth/refresh").send({
      refreshToken: "invalid.jwt.token",
    });
    expect(badRes.status).toBe(401);

    // Wait 1.1s so new JWT `iat`/`exp` differs cleanly from initial login token
    await new Promise((r) => setTimeout(r, 1100));

    const goodRes = await api().post("/api/v1/auth/refresh").send({
      refreshToken,
    });
    expect(goodRes.status).toBe(200);
    expect(goodRes.body.success).toBe(true);
    expect(typeof goodRes.body.data.accessToken).toBe("string");

    const newAccessToken = goodRes.body.data.accessToken;
    expect(newAccessToken).not.toBe(accessToken);

    // Old accessToken is no longer in DB session
    const oldTokenRes = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(oldTokenRes.status).toBe(401);

    // New accessToken succeeds
    const newTokenRes = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${newAccessToken}`);
    expect(newTokenRes.status).toBe(200);

    accessToken = newAccessToken;
  });

  it("POST /api/v1/auth/logout revokes session in DB for both refresh and access tokens", async () => {
    const logoutRes = await api().post("/api/v1/auth/logout").send({
      refreshToken,
    });
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.success).toBe(true);

    // Refreshing with a revoked token fails with 401
    const afterLogoutRefresh = await api().post("/api/v1/auth/refresh").send({
      refreshToken,
    });
    expect(afterLogoutRefresh.status).toBe(401);

    // Access token from revoked session also fails with 401
    const afterLogoutMe = await api()
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(afterLogoutMe.status).toBe(401);
  });
});
