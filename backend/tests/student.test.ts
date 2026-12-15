import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  academicYears,
  classes,
  courses,
  departments,
  employees,
  examResults,
  exams,
  feePayments,
  programs,
  studentAttendance,
  studentDocuments,
  studentEnrollments,
  students,
  subjects,
  timetables,
} from "../src/db/schema/index";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

function formatDateDaysAgo(days: number): string {
  const now = new Date();
  const utc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() - days
  );
  return new Date(utc).toISOString().split("T")[0];
}

describe("Student Domain Endpoints (/api/v1/student)", () => {
  const suffix = Date.now();
  const stuEmail = `stu.vitest.${suffix}@academia.edu`;
  const stuPass = "StudentVitest123!";

  let adminToken = "";
  let employeeToken = "";
  let studentToken = "";
  let createdStudentId = "";
  let createdUserId = "";
  let departmentId = "";
  let programId = "";
  let sem1YearId = "";
  let sem2YearId = "";
  let sem1ClassId = "";
  let sem2ClassId = "";
  let sub1Id = "";
  let sub2Id = "";
  let course1Id = "";
  let course2Id = "";
  let pendingFeeId = "";
  let expectedTeacherName = "";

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

    const teacherEmp = await db.query.employees.findFirst({
      where: eq(employees.id, emp.user.id),
    });
    if (!teacherEmp) {
      throw new Error("Expected seeded teacher employee record");
    }
    expectedTeacherName = teacherEmp.name;

    const createRes = await api()
      .post("/api/v1/admin/users/student")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        userName: `stu_vitest_${suffix}`,
        email: stuEmail,
        password: stuPass,
        firstName: "Alice",
        lastName: "Vitest",
        phoneNumber: "+1-555-019-1111",
        studentCode: `VST-${suffix}`,
        rollNumber: `VROLL-${suffix}`,
        dateOfBirth: "2004-05-15",
        gender: "FEMALE",
        bloodGroup: "O+",
        address: "100 Campus Way",
      });

    if (createRes.status !== 201) {
      throw new Error(
        `Failed to create test student: ${JSON.stringify(createRes.body)}`
      );
    }

    createdStudentId = createRes.body.data.id;
    createdUserId = createRes.body.data.userId;

    const [dept] = await db
      .insert(departments)
      .values({
        name: `Test Dept ${suffix}`,
        code: `TD${String(suffix).slice(-6)}`,
      })
      .returning();
    departmentId = dept.id;

    const [prog] = await db
      .insert(programs)
      .values({
        departmentId,
        name: `Test B.Tech ${suffix}`,
        code: `TB${String(suffix).slice(-6)}`,
        durationYears: 2,
        totalFee: "100000.00",
        semesterFee: "25000.00",
      })
      .returning();
    programId = prog.id;

    const [y1] = await db
      .insert(academicYears)
      .values({
        name: `AY1-${suffix}`,
        startDate: "2025-07-01",
        endDate: "2026-05-30",
        isCurrent: false,
      })
      .returning();
    sem1YearId = y1.id;

    const [y2] = await db
      .insert(academicYears)
      .values({
        name: `AY2-${suffix}`,
        startDate: "2026-07-01",
        endDate: "2027-05-30",
        isCurrent: false,
      })
      .returning();
    sem2YearId = y2.id;

    const [c1] = await db
      .insert(classes)
      .values({
        programId,
        academicYearId: sem1YearId,
        name: `Sem1-${suffix}`,
        semester: 1,
        section: "A",
      })
      .returning();
    sem1ClassId = c1.id;

    const [c2] = await db
      .insert(classes)
      .values({
        programId,
        academicYearId: sem2YearId,
        name: `Sem2-${suffix}`,
        semester: 2,
        section: "A",
      })
      .returning();
    sem2ClassId = c2.id;

    await db.insert(studentEnrollments).values([
      {
        studentId: createdStudentId,
        programId,
        academicYearId: sem1YearId,
        classId: sem1ClassId,
        enrollmentDate: "2025-07-10",
        status: "COMPLETED",
      },
      {
        studentId: createdStudentId,
        programId,
        academicYearId: sem2YearId,
        classId: sem2ClassId,
        enrollmentDate: "2026-07-10",
        status: "ACTIVE",
      },
    ]);

    const [s1] = await db
      .insert(subjects)
      .values({
        departmentId,
        name: "Data Structures",
        code: `CS101-${suffix}`.slice(0, 20),
        credits: 4,
        subjectType: "THEORY",
      })
      .returning();
    sub1Id = s1.id;

    const [s2] = await db
      .insert(subjects)
      .values({
        departmentId,
        name: "Database Systems",
        code: `CS201-${suffix}`.slice(0, 20),
        credits: 3,
        subjectType: "THEORY",
      })
      .returning();
    sub2Id = s2.id;

    await db.insert(timetables).values([
      {
        classId: sem2ClassId,
        subjectId: sub2Id,
        facultyId: teacherEmp.id,
        academicYearId: sem2YearId,
        dayOfWeek: "MONDAY",
        startTime: "09:00:00",
        endTime: "10:00:00",
        roomNumber: "Room-201",
        status: "APPROVED",
      },
      {
        classId: sem2ClassId,
        subjectId: sub1Id,
        facultyId: teacherEmp.id,
        academicYearId: sem2YearId,
        dayOfWeek: "WEDNESDAY",
        startTime: "11:00:00",
        endTime: "12:00:00",
        roomNumber: "Room-202",
        status: "APPROVED",
      },
    ]);

    const [exam1] = await db
      .insert(exams)
      .values({
        subjectId: sub1Id,
        academicYearId: sem1YearId,
        name: `Sem 1 Final ${suffix}`,
        examType: "FINAL",
        date: "2025-12-10",
        totalMarks: "100.00",
        passingMarks: "40.00",
      })
      .returning();

    const [exam2] = await db
      .insert(exams)
      .values({
        subjectId: sub2Id,
        academicYearId: sem2YearId,
        name: `Sem 2 Midterm ${suffix}`,
        examType: "MIDTERM",
        date: "2026-10-15",
        totalMarks: "100.00",
        passingMarks: "40.00",
      })
      .returning();

    await db.insert(examResults).values([
      {
        examId: exam1.id,
        studentId: createdStudentId,
        marksObtained: "92.00",
        grade: "A+",
        isAbsent: false,
      },
      {
        examId: exam2.id,
        studentId: createdStudentId,
        marksObtained: "82.00",
        grade: "A",
        isAbsent: false,
      },
    ]);

    const [c1Row] = await db
      .insert(courses)
      .values({
        departmentId,
        programId,
        name: "Data Structures",
        code: `CS101-${suffix}`.slice(0, 20),
        credits: 4,
      })
      .returning();
    course1Id = c1Row.id;

    const [c2Row] = await db
      .insert(courses)
      .values({
        departmentId,
        programId,
        name: "Database Systems",
        code: `CS201-${suffix}`.slice(0, 20),
        credits: 3,
      })
      .returning();
    course2Id = c2Row.id;

    await db.insert(studentAttendance).values([
      {
        studentId: createdStudentId,
        courseId: course1Id,
        date: "2025-08-01",
        status: "PRESENT",
      },
      {
        studentId: createdStudentId,
        courseId: course1Id,
        date: "2025-08-02",
        status: "PRESENT",
      },
      {
        studentId: createdStudentId,
        courseId: course1Id,
        date: "2025-08-03",
        status: "ABSENT",
      },
      {
        studentId: createdStudentId,
        courseId: course2Id,
        date: "2026-08-01",
        status: "PRESENT",
      },
      {
        studentId: createdStudentId,
        courseId: course2Id,
        date: "2026-08-02",
        status: "LATE",
      },
    ]);

    await db.insert(feePayments).values({
      studentId: createdStudentId,
      transactionId: `TXN-SEM1-${suffix}`,
      amount: "25000.00",
      semester: 1,
      dueDate: formatDateDaysAgo(60),
      paymentMethod: "ONLINE",
      status: "COMPLETED",
      remarks: "Semester 1 Tuition Fee",
    });

    const [pendingRow] = await db
      .insert(feePayments)
      .values({
        studentId: createdStudentId,
        transactionId: `INV-SEM2-${suffix}`,
        amount: "25000.00",
        semester: 2,
        dueDate: formatDateDaysAgo(3),
        paymentMethod: "ONLINE",
        status: "PENDING",
        remarks: "Semester 2 Tuition Invoice",
      })
      .returning();
    pendingFeeId = pendingRow.id;

    const stu = await loginAs(stuEmail, stuPass, "student");
    studentToken = stu.accessToken;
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
        .delete(studentAttendance)
        .where(eq(studentAttendance.studentId, createdStudentId))
        .catch(() => {});
      await db
        .delete(examResults)
        .where(eq(examResults.studentId, createdStudentId))
        .catch(() => {});
      await db
        .delete(studentEnrollments)
        .where(eq(studentEnrollments.studentId, createdStudentId))
        .catch(() => {});
      await db
        .delete(students)
        .where(eq(students.id, createdStudentId))
        .catch(() => {});
    }
    if (course1Id) {
      await db.delete(courses).where(eq(courses.id, course1Id)).catch(() => {});
    }
    if (course2Id) {
      await db.delete(courses).where(eq(courses.id, course2Id)).catch(() => {});
    }
    if (sem2ClassId) {
      await db
        .delete(timetables)
        .where(eq(timetables.classId, sem2ClassId))
        .catch(() => {});
      await db
        .delete(classes)
        .where(eq(classes.id, sem2ClassId))
        .catch(() => {});
    }
    if (sem1ClassId) {
      await db
        .delete(classes)
        .where(eq(classes.id, sem1ClassId))
        .catch(() => {});
    }
    if (sub1Id) {
      await db
        .delete(exams)
        .where(eq(exams.subjectId, sub1Id))
        .catch(() => {});
      await db.delete(subjects).where(eq(subjects.id, sub1Id)).catch(() => {});
    }
    if (sub2Id) {
      await db
        .delete(exams)
        .where(eq(exams.subjectId, sub2Id))
        .catch(() => {});
      await db.delete(subjects).where(eq(subjects.id, sub2Id)).catch(() => {});
    }
    if (programId) {
      await db
        .delete(programs)
        .where(eq(programs.id, programId))
        .catch(() => {});
    }
    if (sem1YearId) {
      await db
        .delete(academicYears)
        .where(eq(academicYears.id, sem1YearId))
        .catch(() => {});
    }
    if (sem2YearId) {
      await db
        .delete(academicYears)
        .where(eq(academicYears.id, sem2YearId))
        .catch(() => {});
    }
    if (departmentId) {
      await db
        .delete(departments)
        .where(eq(departments.id, departmentId))
        .catch(() => {});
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

  describe("Portal, Attendance & Schedule", () => {
    it("GET /api/v1/student/portal returns only GPA/SGPA/credit, upcoming payment, and weekly calendar", async () => {
      const res = await api()
        .get("/api/v1/student/portal")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Object.keys(res.body.data).sort()).toEqual([
        "credit",
        "cumulativeGpa",
        "lastSemesterSgpa",
        "upcomingSemesterPayment",
        "weeklyCalendar",
      ]);

      expect(res.body.data.cumulativeGpa).toBe(3.79);
      expect(res.body.data.lastSemesterSgpa).toBe(4);
      expect(res.body.data.credit).toBe(7);

      expect(res.body.data.upcomingSemesterPayment).toMatchObject({
        id: pendingFeeId,
        semester: 2,
        amount: 25000,
        overdueDays: 3,
        finePerDay: 50,
        fine: 150,
        totalPayable: 25150,
        status: "PENDING",
      });

      const cal = res.body.data.weeklyCalendar;
      expect(Array.isArray(cal.MONDAY)).toBe(true);
      expect(cal.MONDAY).toHaveLength(1);
      expect(cal.MONDAY[0]).toEqual({
        subject: "Database Systems",
        subjectCode: `CS201-${suffix}`.slice(0, 20),
        teacherName: expectedTeacherName,
        time: {
          start: "09:00:00",
          end: "10:00:00",
        },
      });
      expect(cal.WEDNESDAY).toHaveLength(1);
      expect(cal.SUNDAY).toEqual([]);
    });

    it("GET /api/v1/student/transcript returns 404 after removal", async () => {
      const res = await api()
        .get("/api/v1/student/transcript")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(404);
    });

    it("GET /api/v1/student/schedule returns weekly schedule", async () => {
      const res = await api()
        .get("/api/v1/student/schedule")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect("term" in res.body.data).toBe(true);
      expect(Array.isArray(res.body.data.weeklySchedule)).toBe(true);
    });

    it("GET /api/v1/student/attendance returns all semester totals with upcoming semesters blank", async () => {
      const res = await api()
        .get("/api/v1/student/attendance")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.currentSemester).toBe(2);
      expect(res.body.data.overall).toMatchObject({
        totalClasses: 5,
        attended: 4,
        present: 3,
        absent: 1,
        late: 1,
        excused: 0,
        percentage: 80,
      });

      const sems = res.body.data.semesters;
      expect(sems).toHaveLength(4);
      expect(sems[0]).toMatchObject({
        semester: 1,
        isUpcoming: false,
        totalClasses: 0,
        attended: 0,
        absent: 0,
        percentage: 0,
      });
      expect(sems[1]).toMatchObject({
        semester: 2,
        isUpcoming: false,
        totalClasses: 5,
        attended: 4,
        absent: 1,
        percentage: 80,
      });
      expect(sems[2]).toEqual({
        semester: 3,
        isUpcoming: true,
        totalClasses: null,
        attended: null,
        present: null,
        absent: null,
        late: null,
        excused: null,
        percentage: null,
      });
      expect(sems[3].isUpcoming).toBe(true);
      expect(sems[3].totalClasses).toBeNull();
    });

    it("GET /api/v1/student/attendance/semesters and /semesters/:semester return per-subject breakdowns", async () => {
      const allRes = await api()
        .get("/api/v1/student/attendance/semesters")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(allRes.status).toBe(200);
      expect(allRes.body.data.semesters).toHaveLength(4);
      expect(allRes.body.data.semesters[1].subjects).toHaveLength(2);
      expect(allRes.body.data.semesters[2].subjects).toEqual([]);

      const sem2Res = await api()
        .get("/api/v1/student/attendance/semesters/2")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(sem2Res.status).toBe(200);
      expect(sem2Res.body.data.semester).toBe(2);
      expect(sem2Res.body.data.isUpcoming).toBe(false);
      expect(sem2Res.body.data.subjects[0]).toMatchObject({
        subjectName: "Data Structures",
        credits: 4,
        totalCount: 3,
        attended: 2,
        present: 2,
        absent: 1,
        late: 0,
        excused: 0,
        percentage: 66.7,
      });
      expect(sem2Res.body.data.subjects[0].records).toHaveLength(3);

      const badParam = await api()
        .get("/api/v1/student/attendance/semesters/abc")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(badParam.status).toBe(400);

      const missingSem = await api()
        .get("/api/v1/student/attendance/semesters/99")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(missingSem.status).toBe(404);
    });
  });

  describe("Tuition & Payments (/api/v1/student/tuition)", () => {
    it("GET /api/v1/student/tuition returns program totals, upcoming fees with 50/day fine, and current semester status", async () => {
      const res = await api()
        .get("/api/v1/student/tuition")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({
        totalProgramAmount: 100000,
        totalPaidAmount: 25000,
        remainingProgramAmount: 75000,
        currentSemester: 2,
        currentSemesterStatus: "DUE",
        fineRatePerDay: 50,
        totalFine: 150,
      });
      expect(res.body.data.upcomingFees).toHaveLength(1);
      expect(res.body.data.upcomingFees[0]).toMatchObject({
        id: pendingFeeId,
        semester: 2,
        amount: 25000,
        overdueDays: 3,
        finePerDay: 50,
        fine: 150,
        totalPayable: 25150,
        status: "PENDING",
      });
    });

    it("GET /api/v1/student/tuition/history returns payment history list", async () => {
      const res = await api()
        .get("/api/v1/student/tuition/history")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data.payments)).toBe(true);
      expect(res.body.data.payments.length).toBeGreaterThanOrEqual(2);
    });

    it("POST /api/v1/student/tuition/pay settles fee and rejects invalid amount (400)", async () => {
      const badRes = await api()
        .post("/api/v1/student/tuition/pay")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ amount: -100, paymentMethod: "ONLINE" });
      expect(badRes.status).toBe(400);

      const settleRes = await api()
        .post("/api/v1/student/tuition/pay")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({
          feeId: pendingFeeId,
          amount: 25150,
          paymentMethod: "UPI",
          remarks: "Semester 2 Fee + Fine",
        });
      expect(settleRes.status).toBe(200);
      expect(settleRes.body.data.status).toBe("COMPLETED");

      const afterRes = await api()
        .get("/api/v1/student/tuition")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(afterRes.status).toBe(200);
      expect(afterRes.body.data.currentSemesterStatus).toBe("COMPLETED");
      expect(afterRes.body.data.totalFine).toBe(0);
    });

    it("POST /api/v1/student/tuition/pay returns 404 when admin has no student profile", async () => {
      const res = await api()
        .post("/api/v1/student/tuition/pay")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 500, paymentMethod: "CASH" });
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
          documentType: "TRANSCRIPT",
          filePath: "/uploads/documents/vitest_transcript.pdf",
        });

      expect(uploadRes.status).toBe(201);
      uploadedDocId = uploadRes.body.data.id;

      const listRes = await api()
        .get("/api/v1/student/documents")
        .set("Authorization", `Bearer ${studentToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((d: any) => d.id === uploadedDocId)).toBe(
        true
      );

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
