import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/db";
import { users } from "../src/db/schema";
import { api, loginAs } from "./helpers/testClient";

describe("Admin user creation", () => {
  const url = "/api/v1/admin/users/admin";
  const password = randomUUID();
  const accounts = (["ADMIN", "EMPLOYEE", "STUDENT"] as const).map(userType => {
    const id = randomUUID();
    return { id, userType, userName: id, email: id + "@example.org", firstName: "Admin", lastName: "Test" };
  });
  const input = {
    firstName: "New", lastName: "Administrator", userName: randomUUID(),
    email: randomUUID() + "@example.org", password: randomUUID(),
  };
  let admin: string;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, 4);
    await db.insert(users).values(accounts.map(account => ({ ...account, passwordHash })));
    admin = "Bearer " + (await loginAs(accounts[0].email, password)).accessToken;
  });

  afterAll(async () => {
    await db.delete(users).where(inArray(users.email, [input.email, ...accounts.map(a => a.email)]));
  });

  it("rejects unauthenticated users, staff and students", async () => {
    await api().post(url).send(input).expect(401);
    for (const account of accounts.slice(1)) {
      const token = (await loginAs(account.email, password)).accessToken;
      await api().post(url).set("Authorization", "Bearer " + token).send(input).expect(403);
    }
  });

  it("validates input and creates a working admin without returning credentials", async () => {
    const create = (body: object) => api().post(url).set("Authorization", admin).send(body);
    await create({ ...input, password: "short" }).expect(400);
    await create({ ...input, userType: "EMPLOYEE" }).expect(400);
    const result = await create(input).expect(201);
    expect(result.body.data).toMatchObject({ userType: "ADMIN", email: input.email });
    expect(result.body.data).not.toHaveProperty("passwordHash");
    expect(result.text).not.toContain(input.password);
    await create({ ...input, userName: randomUUID() }).expect(409);
    const session = await loginAs(input.email, input.password);
    await api().get("/api/v1/admin/users").set("Authorization", "Bearer " + session.accessToken)
      .query({ userType: "admin", q: input.email }).expect(200);
  });
});
