import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq, inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/db";
import {
  academicYears, batches, classes, departments, employees, programs,
  students, subjects, timetables, users,
} from "../src/db/schema";
import { api, loginAs } from "./helpers/testClient";

describe("Admin enrollments", () => {
  const url = "/api/v1/admin/enrollments";
  const tag = randomUUID().slice(0, 8);
  const departmentId = randomUUID();
  const programId = randomUUID();
  const academicYearId = randomUUID();
  const otherYear = randomUUID();
  const studentId = randomUUID();
  const batchId = randomUUID();
  const otherBatch = randomUUID();
  const classId = randomUUID();
  const secondClass = randomUUID();
  const adminId = randomUUID();
  const userId = randomUUID();
  const subjectId = randomUUID();
  const input = { studentId, programId, academicYearId, batchId };
  let admin: string;
  let student: string;

  beforeAll(async () => {
    const password = randomUUID();
    const passwordHash = await bcrypt.hash(password, 4);
    const accounts = [adminId, userId].map((id, i) => ({
      id, userName: id, email: id + "@example.org", passwordHash,
      userType: i ? "STUDENT" as const : "ADMIN" as const,
      firstName: "Enrollment", lastName: "Test",
    }));
    await db.transaction(async (tx) => {
      await tx.insert(users).values(accounts);
      await tx.insert(students).values({
        id: studentId, userId, studentCode: tag, rollNumber: tag,
        dateOfBirth: "2000-01-01", gender: "OTHER",
      });
      await tx.insert(departments).values({ id: departmentId, name: tag, code: tag });
      await tx.insert(programs).values({
        id: programId, departmentId, name: tag, code: tag, durationYears: 3,
      });
      await tx.insert(academicYears).values([academicYearId, otherYear].map((id) => ({
        id, name: id, startDate: "2026-01-01", endDate: "2026-12-31",
      })));
      await tx.insert(batches).values([
        { id: batchId, name: tag, programId, academicYearId },
        { id: otherBatch, name: tag + "2", programId, academicYearId: otherYear },
      ]);
      await tx.insert(classes).values([
        { id: classId, batchId, programId, name: tag, section: "A", capacity: 60 },
        { id: secondClass, batchId, programId, name: tag + "B", section: "B", capacity: 60 },
      ]);
      const [teacher] = await tx.insert(employees).values({
        userId: adminId, departmentId, designation: "Teacher",
        employeeCode: tag, joiningDate: "2026-01-01",
      }).returning();
      await tx.insert(subjects).values({ id: subjectId, departmentId, name: tag, code: tag, credits: 3 });
      await tx.insert(timetables).values([
        { classId, facultyId: teacher.id, subjectId, dayOfWeek: "MONDAY", startTime: "10:00", endTime: "11:00" },
        { classId: secondClass, facultyId: teacher.id, subjectId, dayOfWeek: "MONDAY", startTime: "11:00", endTime: "12:00" },
      ]);
    });
    admin = "Bearer " + (await loginAs(accounts[0].email, password)).accessToken;
    student = "Bearer " + (await loginAs(accounts[1].email, password)).accessToken;
  });

  afterAll(async () => {
    await db.delete(subjects).where(eq(subjects.id, subjectId));
    await db.delete(users).where(inArray(users.id, [adminId, userId]));
    await db.delete(programs).where(eq(programs.id, programId));
    await db.delete(academicYears).where(inArray(academicYears.id, [academicYearId, otherYear]));
    await db.delete(departments).where(eq(departments.id, departmentId));
  });

  it("loads the admin form choices and places a newly registered student in a class", async () => {
    for (const [path, id] of [
      ["programs", programId], ["academic-years", academicYearId],
      ["batches", batchId], ["classes", classId],
    ]) {
      const response = await api().get("/api/v1/admin/" + path).set("Authorization", admin).expect(200);
      expect(response.body.data).toContainEqual(expect.objectContaining({ id }));
    }
    const profile = await api().post("/api/v1/admin/students").set("Authorization", admin).send({
      userName: "student" + tag, email: tag + "@example.org", password: randomUUID(),
      studentCode: tag + "2", rollNumber: tag + "2", dateOfBirth: "2004-01-01",
      gender: "OTHER", firstName: "New", lastName: "Student",
    }).expect(201);
    const created = profile.body.data;
    try {
      const placement = { ...input, studentId: created.id, classId, status: "ACTIVE" };
      const saved = await api().post(url).set("Authorization", admin).send(placement).expect(201);
      expect(saved.body.data).toMatchObject(placement);
      const detail = await api().get("/api/v1/admin/students/" + created.id)
        .set("Authorization", admin).expect(200);
      expect(detail.body.data.enrollments[0].class.id).toBe(classId);
    } finally {
      await db.delete(users).where(eq(users.id, created.userId));
    }
  });

  it("checks authorization, dates, identifiers and batch membership", async () => {
    await api().get(url).expect(401);
    await api().post(url).set("Authorization", student).send(input).expect(403);
    await api().get(url + "/invalid").set("Authorization", admin).expect(400);
    await api().get(url + "/" + randomUUID()).set("Authorization", admin).expect(404);
    await api().post(url).set("Authorization", admin)
      .send({ ...input, enrollmentDate: "2026-02-30" }).expect(400);
    await api().post(url).set("Authorization", admin)
      .send({ ...input, batchId: otherBatch }).expect(400);
    await api().post(url).set("Authorization", admin)
      .send({ ...input, batchId: null, classId }).expect(400);
    await api().post(url).set("Authorization", admin)
      .send({ ...input, academicYearId: otherYear, batchId: otherBatch, classId }).expect(400);
  });

  it("serializes activations and updates the roster, student portal and schedule", async () => {
    const next = { ...input, academicYearId: otherYear, batchId: otherBatch };
    const create = (body: object) => api().post(url).set("Authorization", admin).send(body);
    const results = await Promise.all([create(input), create(next)]);
    expect(results.map(r => r.status).sort()).toEqual([201, 409]);
    const first = results.find(r => r.status === 201)!.body.data;
    const other = await create({ ...(first.batchId === batchId ? next : input), status: "SUSPENDED" });
    expect(other.status).toBe(201);
    const patch = (id: string, body: object) =>
      api().patch(url + "/" + id).set("Authorization", admin).send(body);
    await patch(other.body.data.id, { status: "ACTIVE" }).expect(409);
    await patch(first.id, { status: "COMPLETED" }).expect(200);
    const id = first.batchId === batchId ? first.id : other.body.data.id;
    await patch(id, { status: "ACTIVE" }).expect(200);
    await patch(id, { batchId: otherBatch }).expect(400);
    await api().patch("/api/v1/admin/batches/" + batchId).set("Authorization", admin)
      .send({ academicYearId: otherYear }).expect(409);
    await patch(id, {}).expect(400);
    await patch(id, { studentId }).expect(400);
    const roster = await api().get(url).query({ batchId, status: "ACTIVE" })
      .set("Authorization", admin).expect(200);
    expect(roster.body.data.map((row: { id: string }) => row.id)).toEqual([id]);
    expect(roster.body.data[0].student.user).toEqual({ firstName: "Enrollment", lastName: "Test" });
    const detail = await api().get(url + "/" + id).set("Authorization", admin).expect(200);
    expect(detail.body.data.batch.id).toBe(batchId);
    const view = async (path: string) => (await api().get("/api/v1/student/" + path)
      .set("Authorization", student).expect(200)).body.data;
    expect(await view("portal")).toMatchObject({ degreeTrack: tag, academicYear: academicYearId });
    expect((await view("schedule")).weeklySchedule[0].slots).toHaveLength(2);
    await patch(id, { classId: secondClass }).expect(200);
    await api().patch("/api/v1/admin/classes/" + secondClass).set("Authorization", admin)
      .send({ batchId: otherBatch }).expect(409);
    const studentsList = await api().get("/api/v1/admin/students").query({ q: tag })
      .set("Authorization", admin).expect(200);
    expect(studentsList.body.data[0].enrollments).toContainEqual(expect.objectContaining({
      id, class: expect.objectContaining({ id: secondClass }), batch: expect.objectContaining({ id: batchId }),
    }));
    expect(await view("portal")).toMatchObject({ batchName: tag, className: expect.stringContaining(tag + "B") });
    const slots = (await view("schedule")).weeklySchedule[0].slots;
    expect(slots).toHaveLength(1);
    expect(slots[0].className).toContain(tag + "B");
    const cleared = await patch(id, { batchId: null }).expect(200);
    expect(cleared.body.data).toMatchObject({ batchId: null, classId: null });
    expect((await view("schedule")).weeklySchedule).toEqual([]);
    await patch(id, { status: "DROPPED" }).expect(200);
    await create(input).expect(409);
  });
});
