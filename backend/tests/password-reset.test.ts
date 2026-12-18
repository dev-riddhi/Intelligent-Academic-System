import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/db";
import { users } from "../src/db/schema";
import { defaultPasswords } from "../src/config/account-defaults";
import { api, loginAs } from "./helpers/testClient";

describe("Administrator password resets", () => {
  const original = randomUUID();
  const accounts = (["ADMIN", "EMPLOYEE", "STUDENT"] as const).map(userType => {
    const id = randomUUID();
    return { id, userType, userName: id, email: id + "@example.org", firstName: "Reset", lastName: "Test" };
  });
  const [admin, employee, student] = accounts;
  const reset = (id: string) => api().post("/api/v1/admin/users/" + id + "/reset-password");
  let authorization: string;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(original, 4);
    await db.insert(users).values(accounts.map(account => ({ ...account, passwordHash })));
    authorization = "Bearer " + (await loginAs(admin.email, original)).accessToken;
  });

  afterAll(async () => {
    await db.delete(users).where(inArray(users.id, accounts.map(account => account.id)));
  });

  it("rejects unauthorized requests, admin targets and invalid IDs", async () => {
    await reset(student.id).expect(401);
    for (const account of [student, employee]) {
      const session = await loginAs(account.email, original);
      await reset(student.id).set("Authorization", "Bearer " + session.accessToken).expect(403);
    }
    await reset(admin.id).set("Authorization", authorization).expect(403);
    await reset("invalid").set("Authorization", authorization).expect(400);
    await reset(randomUUID()).set("Authorization", authorization).expect(404);
  });

  for (const account of [employee, student]) {
    it("restores the " + account.userType + " default and revokes all sessions", async () => {
      const sessions = await Promise.all([loginAs(account.email, original), loginAs(account.email, original)]);
      const result = await reset(account.id).set("Authorization", authorization).expect(200);
      const password = defaultPasswords[account.userType as keyof typeof defaultPasswords];
      expect(result.text).not.toContain(password);
      for (const session of sessions) {
        await api().get("/api/v1/auth/me").set("Authorization", "Bearer " + session.accessToken).expect(401);
        await api().post("/api/v1/auth/refresh").send({ refreshToken: session.refreshToken }).expect(401);
      }
      await api().post("/api/v1/auth/login").send({ email: account.email, password: original }).expect(401);
      await api().post("/api/v1/auth/login").send({ email: account.email, password }).expect(200);
    });
  }
});
