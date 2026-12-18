import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq, inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/db";
import {
  academicYears, batches, classes, departments, employees, programs, courses, studentEnrollments, studentNotes,
  students, subjects, timetables, users, roles, employeeRoles, rolePermissions, exams, semesters,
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

  it("refreshes employee grants on the same session and denies unauthorized writes", async () => {
    const id = randomUUID();
    const roleId = randomUUID();
    const password = randomUUID();
    const email = id + "@example.org";
    try {
      await db.insert(users).values({
        id, email, userName: id, passwordHash: await bcrypt.hash(password, 4),
        userType: "EMPLOYEE", firstName: "Staff", lastName: "Test",
      });
      const [employee] = await db.insert(employees).values({
        userId: id, departmentId, designation: "Assistant", employeeCode: tag + "X", joiningDate: "2026-01-01",
      }).returning();
      await db.insert(roles).values({ id: roleId, name: "Test " + tag, isSystem: false });
      await db.insert(employeeRoles).values({ employeeId: employee.id, roleId });
      const token = "Bearer " + (await loginAs(email, password)).accessToken;
      const get = (path: string) => api().get("/api/v1/" + path).set("Authorization", token);
      await get("admin/students").expect(403);
      const grants = await api().get("/api/v1/admin/roles/permissions").set("Authorization", admin).expect(200);
      const items = grants.body.data.filter((p: { name: string }) => ["users:read", "marks:read", "notes:read", "tickets:read", "fees:write"].includes(p.name));
      expect(items).toHaveLength(5);
      await db.insert(rolePermissions).values(items.map((p: { id: string }) => ({ roleId, permissionId: p.id })));
      for (const path of ["admin/students/options", "admin/users/options", "employee/marks/options", "employee/notes", "employee/tickets", "employee/accounts/fees"]) {
        await get(path).expect(200);
      }
      for (const path of ["admin/roles", "employee/exams", "employee/it/security", "employee/infrastructure", "employee/payroll", "employee/accounts/ledgers"]) {
        await get(path).expect(403);
      }
      for (const path of ["admin/students", "employee/marks", "employee/notes", "employee/teacher/gradebook", "employee/it/tickets"]) {
        await api().post("/api/v1/" + path).set("Authorization", token).send({}).expect(403);
      }
      await api().patch("/api/v1/admin/roles/" + roleId).set("Authorization", admin)
        .send({ permissionIds: [grants.body.data.find((p: { name: string }) => p.name === "exams:read").id] }).expect(200);
      await get("employee/marks").expect(403);
      await get("employee/exams").expect(200);
      await get("employee/exams/options").expect(200);
      await api().post("/api/v1/employee/exams").set("Authorization", token).send({}).expect(403);
      await api().patch("/api/v1/admin/roles/" + roleId).set("Authorization", admin)
        .send({ permissionIds: [] }).expect(200);
      await get("employee/exams").expect(403);
    } finally {
      await db.delete(users).where(eq(users.id, id));
      await db.delete(roles).where(eq(roles.id, roleId));
    }
  });

  it.each(["admin", "employee"])("%s limits attachments and assessment results to active class enrollment", async portal => {
    const staff = "/api/v1/" + portal + "/";
    const semesterId = randomUUID();
    const courseId = randomUUID();
    const placementId = randomUUID();
    const uploads: string[] = [];
    const pdf = Buffer.from("%PDF-1.4\n%%EOF");
    const upload = (bytes: Buffer, name: string, section = classId) =>
      api().post(staff + "notes/upload").set("Authorization", admin)
        .field({ title: tag, classId: section, courseId, semesterId }).attach("file", bytes, name);
    try {
      await db.insert(semesters).values({ id: semesterId, batchId, name: tag, number: 1 });
      await db.insert(courses).values({ id: courseId, name: tag, code: tag, departmentId, batchId, semesterId });
      await db.insert(studentEnrollments).values({ ...input, classId, id: placementId });
      await upload(Buffer.from("invalid"), "bad.pdf").expect(400);
      await upload(pdf, "bad.exe").expect(400);
      for (const [fileName, bytes] of [
        ["notes1.pdf", pdf],
        ["notes2.doc", Buffer.from("d0cf11e0a1b11ae100", "hex")],
        ["notes3.docx", Buffer.from("PK\x03\x04[Content_Types].xml word/document.xml")],
      ] as const) {
        const response = await upload(bytes, fileName).expect(201);
        const { id } = response.body.data;
        uploads.push(id);
        expect(response.body.data).not.toHaveProperty("fileKey");
        const row = await db.query.studentNotes.findFirst({ where: eq(studentNotes.id, id) });
        expect(row?.fileKey?.startsWith([batchId, semesterId, courseId, ""].join("/"))).toBe(true);
        await api().get(staff + "notes/" + id + "/file").set("Authorization", admin).expect(200);
        const download = await api().get("/api/v1/student/notes/" + id + "/file").set("Authorization", student).expect(200);
        expect(download.headers["content-disposition"]).toContain(fileName);
        if (fileName.endsWith(".pdf")) expect(download.body).toEqual(bytes);
      }
      const exam = { subjectId, academicYearId, batchId, classId, semesterId, name: tag,
        date: "2026-02-14", totalMarks: 20, passingMarks: 8, examType: "CLASS_TEST" };
      const create = (data: object) => api().post(staff + "exams").set("Authorization", admin).send(data);
      await create({ ...exam, batchId: otherBatch }).expect(400);
      await create({ ...exam, classId: undefined }).expect(400);
      const test = await create(exam).expect(201);
      await create({ ...exam, examType: "SEMESTER", classId: secondClass }).expect(201);
      const mark = () => api().post(staff + "marks").set("Authorization", admin)
        .send({ examId: test.body.data.id, studentId, marksObtained: 12 });
      await mark().expect(201);
      await db.update(studentEnrollments).set({ classId: secondClass }).where(eq(studentEnrollments.id, placementId));
      await mark().expect(400);
      await api().get("/api/v1/student/notes/" + uploads[0] + "/file").set("Authorization", student).expect(404);
      const list = await api().get("/api/v1/student/notes").set("Authorization", student).expect(200);
      expect(list.body.data.some((n: { id: string }) => uploads.includes(n.id))).toBe(false);
    } finally {
      for (const id of uploads) await api().delete(staff + "notes/" + id).set("Authorization", admin).expect(200);
      await db.delete(exams).where(eq(exams.semesterId, semesterId));
      await db.delete(studentEnrollments).where(eq(studentEnrollments.id, placementId));
      await db.delete(courses).where(eq(courses.id, courseId));
      await db.delete(semesters).where(eq(semesters.id, semesterId));
    }
  });

  it("publishes marks and keeps personal notes separate from staff records", async () => {
    const staff = "/api/v1/employee/";
    const self = "/api/v1/student/";
    const note = { title: tag, body: "Review exercise" };
    const saved = await api().post(self + "notes").set("Authorization", student).send(note).expect(201);
    const list = await api().get(staff + "notes").set("Authorization", admin).expect(200);
    expect(list.body.data.map((n: { id: string }) => n.id)).not.toContain(saved.body.data.id);
    await api().post(self + "notes").set("Authorization", student).send({ ...note, classId }).expect(400);
    await api().delete(self + "notes/" + saved.body.data.id).set("Authorization", student).expect(200);
    const exam = await api().post(staff + "exams").set("Authorization", admin).send({
      name: tag, subjectId, academicYearId, examType: "QUIZ", date: "2026-01-12", passingMarks: 4, totalMarks: 10,
    }).expect(201);
    try {
      const list = await api().get(staff + "exams").set("Authorization", admin).expect(200);
      expect(list.body.data).toEqual(expect.arrayContaining([expect.objectContaining({ id: exam.body.data.id })]));
      const options = await api().get(staff + "exams/options").set("Authorization", admin).expect(200);
      expect(options.body.data).not.toHaveProperty("students");
      await api().post(staff + "marks/exams").set("Authorization", admin).send({}).expect(404);
      const score = { examId: exam.body.data.id, studentId, marksObtained: 8 };
      await api().post(staff + "marks").set("Authorization", student).send(score).expect(403);
      await api().post(staff + "marks").set("Authorization", admin).send({ ...score, marksObtained: 11 }).expect(400);
      await api().post(staff + "marks").set("Authorization", admin).send(score).expect(201);
      await api().post(staff + "marks").set("Authorization", admin).send({ ...score, marksObtained: 8.5 }).expect(201);
      const result = await api().get(self + "marks").set("Authorization", student).expect(200);
      expect(result.body.data).toHaveLength(1);
      expect(Number(result.body.data[0].marksObtained)).toBe(8.5);
      await api().get(self + "marks").query({ studentId: randomUUID() }).set("Authorization", student).expect(400);
    } finally {
      await db.delete(exams).where(eq(exams.id, exam.body.data.id));
    }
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
      const [term] = await db.insert(semesters).values({ batchId, name: tag, number: 1 }).returning();
      const attendance = "/api/v1/admin/attendance/students";
      const selection = { batchId, semesterId: term.id, subjectId, date: "2026-02-02" };
      const mark = (id: string) => api().post(attendance).set("Authorization", admin).send({
        ...selection, records: [{ studentId: id, status: "ABSENT" }],
      });
      await mark(studentId).expect(400);
      await mark(created.id).expect(201);
      const roster = await api().get(attendance).query(selection).set("Authorization", admin).expect(200);
      expect(roster.body.data[0]).toMatchObject({ studentId: created.id, status: "ABSENT" });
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
    for (const group of [classId, secondClass]) {
      await api().post("/api/v1/employee/notes").set("Authorization", admin)
        .send({ classId: group, title: tag, body: "Class exercise" }).expect(201);
    }
    const notes = await view("notes");
    expect(notes.map((n: { classId: string }) => n.classId)).toEqual([secondClass]);
    await api().delete("/api/v1/student/notes/" + notes[0].id).set("Authorization", student).expect(404);
    const cleared = await patch(id, { batchId: null }).expect(200);
    expect(cleared.body.data).toMatchObject({ batchId: null, classId: null });
    expect((await view("schedule")).weeklySchedule).toEqual([]);
    expect(await view("notes")).toEqual([]);
    await patch(id, { status: "DROPPED" }).expect(200);
    await create(input).expect(409);
  });
});
