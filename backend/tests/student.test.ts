import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  users,
  students,
  feePayments,
  studentDocuments,
} from "../src/db/schema/index";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

describe("Student Domain Endpoints (/api/v1/student)", () => {
  const suffix = Date.now();
  const stuEmail = `vitest.stu.${suffix}@academia.edu`;
  const stuPass = "StudentVitest123!";
  let adminToken = "";
  let employeeToken = "";
  let studentToken = "";
  let createdUserId = "";
  let createdStudentId = "";

  beforeAll(async () => {
    const admin = await loginAdmin();
    adminToken = admin.accessToken;

    const emp = await loginAs(
      "teacher@academia.edu",
      "SecurePassword123!",
      "employee",
      "teacher"
    );
    employeeToken = emp.accessToken;

    // Create a dedicated student via Admin endpoint so DB rows (payments, documents) are real
    const createRes = await api()
      .post("/api/v1/admin/users/student")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        userName: `vitest_stu_${suffix}`,
        email: stuEmail,
        password: stuPass,
        firstName: "Alice",
        lastName: "Vitest",
        phoneNumber: "+1-555-019-1111",
        studentCode: `VST-${suffix}`,
        rollNumber: `VROLL-${suffix}`,
        dateOfBirth: "2005-03-14",
        gender: "FEMALE",
      });

    if (createRes.status !== 201) {
      throw new Error(`Failed to provision test student: ${JSON.stringify(createRes.body)}`);
    }

    createdStudentId = createRes.body.data.id;
    createdUserId = createRes.body.data.userId;

    const loginRes = await loginAs(stuEmail, stuPass, "student");
    studentToken = loginRes.accessToken;
  });

  afterAll(async () => {
    if (createdStudentId) {
      await db
        .delete(studentDocuments)
        .where(eq(studentDocuments.studentId, createdStudentId))
        .catch(() => {});
      await db
        .delete(feePayments)
        .where(eq(feePayments.studentId, createdStudentId))
        .catch(() => {});
      await db
        .delete(students)
        .where(eq(students.id, createdStudentId))
        .catch(() => {});
    }
    if (createdUserId) {
      await db.delete(users).where(eq(users.id, createdUserId)).catch(() => {});
    }
  });

  describe("Authorization Guards", () => {
    it("blocks unauthenticated (401) and employee (403) requests", async () => {
      const unauth = await api().get("/api/v1/student/portal");
      expect(unauth.status).toBe(401);

      const emp = await api()
        .get("/api/v1/student/portal")
        .set("Authorization", `Bearer ${employeeToken}`);
      expect(emp.status).toBe(403);
    });
  });

  describe("Portal, Attendance, Schedule & Transcript", () => {
    it("GET /api/v1/student/portal returns student profile", async () => {
      const res = await api()
        .get("/api/v1/student/portal")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.rollNumber).toBe(`VROLL-${suffix}`);
    });

    it("GET /api/v1/student/attendance returns attendance summary and records", async () => {
      const res = await api()
        .get("/api/v1/student/attendance")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.summary).toBeDefined();
      expect(Array.isArray(res.body.data.records)).toBe(true);
    });

    it("GET /api/v1/student/schedule returns weekly schedule", async () => {
      const res = await api()
        .get("/api/v1/student/schedule")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(200);
      expect("term" in res.body.data).toBe(true);
      expect(Array.isArray(res.body.data.weeklySchedule)).toBe(true);
    });

    it("GET /api/v1/student/transcript returns GPA and semester history", async () => {
      const res = await api()
        .get("/api/v1/student/transcript")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(200);
      expect(typeof res.body.data.cumulativeGpa).toBe("number");
      expect(Array.isArray(res.body.data.semesters)).toBe(true);
    });
  });

  describe("Tuition & Payments (/api/v1/student/tuition)", () => {
    it("GET /api/v1/student/tuition returns billing summary and history", async () => {
      const res = await api()
        .get("/api/v1/student/tuition")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.accountSummary).toBeDefined();
      expect(Array.isArray(res.body.data.paymentHistory)).toBe(true);
    });

    it("POST /api/v1/student/tuition/pay records payment (201) and rejects invalid amount (400)", async () => {
      const badRes = await api()
        .post("/api/v1/student/tuition/pay")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ amount: -100, paymentMethod: "ONLINE" });
      expect(badRes.status).toBe(400);

      const payRes = await api()
        .post("/api/v1/student/tuition/pay")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({
          amount: 500,
          paymentMethod: "ONLINE",
          remarks: "Vitest tuition payment",
        });
      expect(payRes.status).toBe(201);
      expect(payRes.body.data.status).toBe("COMPLETED");
    });

    it("POST /api/v1/student/tuition/pay returns 404 when admin has no student profile", async () => {
      const res = await api()
        .post("/api/v1/student/tuition/pay")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 500, paymentMethod: "ONLINE" });
      expect(res.status).toBe(404);
    });
  });

  describe("Documents Vault (/api/v1/student/documents)", () => {
    let uploadedDocId = "";

    it("POST, GET, and DELETE /api/v1/student/documents", async () => {
      const uploadRes = await api()
        .post("/api/v1/student/documents")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({
          documentName: "Vitest Official Transcript",
          documentType: "PDF",
          filePath: "/uploads/documents/vitest_transcript.pdf",
        });

      expect(uploadRes.status).toBe(201);
      uploadedDocId = uploadRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/student/documents")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((d: any) => d.id === uploadedDocId)).toBe(true);

      const delRes = await api()
        .delete(`/api/v1/student/documents/${uploadedDocId}`)
        .set("Authorization", `Bearer ${studentToken}`);
      expect(delRes.status).toBe(200);

      const delAgain = await api()
        .delete(`/api/v1/student/documents/${uploadedDocId}`)
        .set("Authorization", `Bearer ${studentToken}`);
      expect(delAgain.status).toBe(404);
    });
  });
});
