import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import { academicYears, batches, classes, departments, programs } from "../src/db/schema/index";
import { api, loginAdmin } from "./helpers/testClient";

describe("Admin class CRUD (/api/v1/admin/classes)", () => {
  const suffix = Date.now();
  const codeSuffix = suffix.toString().slice(-6);
  let token = "";
  let departmentId = "";
  let academicYearId = "";
  let programId = "";
  let batchId = "";
  let createdClassId = "";

  beforeAll(async () => {
    const admin = await loginAdmin();
    token = admin.accessToken;

    const [department] = await db.insert(departments).values({
      name: `Class CRUD Department ${suffix}`,
      code: `CC${codeSuffix}`,
    }).returning();
    departmentId = department.id;

    const [year] = await db.insert(academicYears).values({
      name: `Class CRUD ${suffix}`,
      startDate: "2028-08-01",
      endDate: "2029-05-31",
      isCurrent: false,
    }).returning();
    academicYearId = year.id;

    const [program] = await db.insert(programs).values({
      departmentId,
      name: `Class CRUD Program ${suffix}`,
      code: `CP${codeSuffix}`,
      durationYears: 4,
    }).returning();
    programId = program.id;

    const [batch] = await db.insert(batches).values({
      name: `Class CRUD Batch ${suffix}`,
      programId,
      academicYearId,
    }).returning();
    batchId = batch.id;
  });

  afterAll(async () => {
    if (createdClassId) await db.delete(classes).where(eq(classes.id, createdClassId)).catch(() => {});
    if (batchId) await db.delete(batches).where(eq(batches.id, batchId)).catch(() => {});
    if (academicYearId) await db.delete(academicYears).where(eq(academicYears.id, academicYearId)).catch(() => {});
    if (programId) await db.delete(programs).where(eq(programs.id, programId)).catch(() => {});
    if (departmentId) await db.delete(departments).where(eq(departments.id, departmentId)).catch(() => {});
  });

  it("creates a class with its program derived from the selected batch", async () => {
    const response = await api()
      .post("/api/v1/admin/classes")
      .set("Authorization", `Bearer ${token}`)
      .send({ batchId, name: "CSE A", section: "A", capacity: 42 });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.batchId).toBe(batchId);
    expect(response.body.data.programId).toBe(programId);
    expect(response.body.data.name).toBe("CSE A");
    createdClassId = response.body.data.id;
  });

  it("lists and reads classes, with an optional batch filter", async () => {
    const [list, filtered, detail] = await Promise.all([
      api().get("/api/v1/admin/classes").set("Authorization", `Bearer ${token}`),
      api().get(`/api/v1/admin/classes?batchId=${batchId}`).set("Authorization", `Bearer ${token}`),
      api().get(`/api/v1/admin/classes/${createdClassId}`).set("Authorization", `Bearer ${token}`),
    ]);

    expect(list.status).toBe(200);
    expect(list.body.data.some((item: { id: string }) => item.id === createdClassId)).toBe(true);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.map((item: { id: string }) => item.id)).toContain(createdClassId);
    expect(detail.status).toBe(200);
    expect(detail.body.data.id).toBe(createdClassId);
  });

  it("updates class fields and keeps the program linked to its batch", async () => {
    const response = await api()
      .patch(`/api/v1/admin/classes/${createdClassId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "CSE A Updated", capacity: 48 });

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe("CSE A Updated");
    expect(response.body.data.capacity).toBe(48);
    expect(response.body.data.programId).toBe(programId);
  });

  it("rejects an unknown batch and invalid class payloads", async () => {
    const unknownBatch = await api()
      .post("/api/v1/admin/classes")
      .set("Authorization", `Bearer ${token}`)
      .send({ batchId: randomUUID(), name: "Orphan Class" });
    const invalidCapacity = await api()
      .post("/api/v1/admin/classes")
      .set("Authorization", `Bearer ${token}`)
      .send({ batchId, name: "Invalid Class", capacity: 0 });

    expect(unknownBatch.status).toBe(400);
    expect(invalidCapacity.status).toBe(400);
  });

  it("deletes a class and returns 404 when it is read afterward", async () => {
    const deletedId = createdClassId;
    const response = await api()
      .delete(`/api/v1/admin/classes/${deletedId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    createdClassId = "";

    const detail = await api()
      .get(`/api/v1/admin/classes/${deletedId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(detail.status).toBe(404);
  });
});
