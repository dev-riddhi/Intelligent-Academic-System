import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { db } from "../src/db/index";
import {
  academicYears,
  classes,
  departments,
  examAdmitCards,
  examQuestionPapers,
  examResults,
  examSchedules,
  exams,
  feeInvoices,
  libraryBooks,
  libraryBorrowings,
  programs,
  rooms,
  semesters,
  studentCourseRegistrations,
  studentEnrollments,
  students,
  subjects,
  timetables,
  employees,
} from "../src/db/schema/index";
import { api, loginAdmin, loginAs } from "./helpers/testClient";

describe("University Governance & Separation of Duties", () => {
  const suffix = Date.now();
  const pass = "GovTest123!";

  let adminToken = "";
  let coeToken = "";
  let registrarToken = "";
  let deanToken = "";
  let hodToken = "";
  let coordinatorToken = "";
  let teacherToken = "";
  let taToken = "";
  let externalToken = "";
  let librarianToken = "";
  let accountsToken = "";
  let studentToken = "";

  const createdUserIds: string[] = [];
  let schoolId = "";
  let deptId = "";
  let programId = "";
  let yearId = "";
  let semesterId = "";
  let classId = "";
  let roomId = "";
  let subjectId = "";
  let studentId = "";
  let studentUserId = "";
  let enrollmentId = "";
  let teacherEmpId = "";
  let examId = "";
  let bookId = "";

  beforeAll(async () => {
    const admin = await loginAdmin();
    adminToken = admin.accessToken;

    const accounts = await loginAs(
      "accounts@academia.edu",
      "SecurePassword123!",
      "employee",
      "accounts"
    );
    accountsToken = accounts.accessToken;

    const teacher = await loginAs(
      "teacher@academia.edu",
      "SecurePassword123!",
      "employee",
      "teacher"
    );
    teacherToken = teacher.accessToken;

    const deptRes = await api()
      .post("/api/v1/admin/departments")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: `Gov CSE ${suffix}`,
        code: `GCSE${String(suffix).slice(-4)}`,
      });
    deptId = deptRes.body.data.id;

    const [prog] = await db
      .insert(programs)
      .values({
        departmentId: deptId,
        name: `B.Sc Gov ${suffix}`,
        code: `BG${String(suffix).slice(-4)}`,
        durationYears: 4,
      })
      .returning();
    programId = prog.id;

    const [yr] = await db
      .insert(academicYears)
      .values({
        name: `AY-GOV-${suffix}`,
        startDate: "2026-08-01",
        endDate: "2027-06-30",
        isCurrent: false,
      })
      .returning();
    yearId = yr.id;

    const [sem] = await db
      .insert(semesters)
      .values({
        name: `Sem-Gov-${suffix}`,
        number: 1,
      })
      .returning();
    semesterId = sem.id;

    const [cls] = await db
      .insert(classes)
      .values({
        programId,
        academicYearId: yearId,
        semesterId,
        name: `GOV-1A-${suffix}`,
        semester: 1,
        section: "A",
      })
      .returning();
    classId = cls.id;

    const [subj] = await db
      .insert(subjects)
      .values({
        departmentId: deptId,
        name: "Compiler Design",
        code: `CMP${String(suffix).slice(-5)}`,
        credits: 3,
        subjectType: "THEORY",
      })
      .returning();
    subjectId = subj.id;

    const createEmp = async (
      roleType:
        | "COE"
        | "REGISTRAR"
        | "DEAN"
        | "HOD"
        | "PROGRAM_COORDINATOR"
        | "LIBRARIAN"
        | "TA_LAB_INSTRUCTOR"
        | "EXTERNAL_EXAMINER",
      tag: string
    ) => {
      const email = `gov.${tag}.${suffix}@academia.edu`;
      const res = await api()
        .post("/api/v1/admin/users/employee")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          userName: `gov_${tag}_${suffix}`,
          email,
          password: pass,
          firstName: tag.toUpperCase(),
          lastName: "Gov",
          employeeCode: `GOV-${tag}-${suffix}`,
          departmentId: deptId,
          designation: roleType,
          joiningDate: "2026-01-01",
          employmentType: "FULL_TIME",
          roleType,
          isFaculty: roleType === "HOD" || roleType === "PROGRAM_COORDINATOR",
        });
      if (res.status !== 201) {
        throw new Error(`Failed creating ${roleType}: ${JSON.stringify(res.body)}`);
      }
      createdUserIds.push(res.body.data.userId);
      const login = await loginAs(
        email,
        pass,
        "employee",
        roleType.toLowerCase() as any
      );
      return { token: login.accessToken, empId: res.body.data.id as string };
    };

    coeToken = (await createEmp("COE", "coe")).token;
    registrarToken = (await createEmp("REGISTRAR", "reg")).token;
    deanToken = (await createEmp("DEAN", "dean")).token;
    hodToken = (await createEmp("HOD", "hod")).token;
    coordinatorToken = (await createEmp("PROGRAM_COORDINATOR", "coord")).token;
    librarianToken = (await createEmp("LIBRARIAN", "lib")).token;
    taToken = (await createEmp("TA_LAB_INSTRUCTOR", "ta")).token;
    externalToken = (await createEmp("EXTERNAL_EXAMINER", "ext")).token;

    const teacherEmp = await db.query.employees.findFirst({
      where: eq(employees.email, "teacher@academia.edu"),
    });
    teacherEmpId = teacherEmp!.id;

    // Create student
    const stuEmail = `gov.stu.${suffix}@academia.edu`;
    const stuRes = await api()
      .post("/api/v1/admin/users/student")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        userName: `gov_stu_${suffix}`,
        email: stuEmail,
        password: pass,
        firstName: "Gov",
        lastName: "Student",
        studentCode: `GS-${suffix}`,
        rollNumber: `GR-${suffix}`,
        dateOfBirth: "2005-01-01",
        gender: "MALE",
      });
    studentId = stuRes.body.data.id;
    studentUserId = stuRes.body.data.userId;
    createdUserIds.push(studentUserId);

    const enrollRes = await api()
      .post("/api/v1/employee/registrar/enrollments")
      .set("Authorization", `Bearer ${registrarToken}`)
      .send({
        studentId,
        programId,
        academicYearId: yearId,
        semesterId,
        classId,
        enrollmentDate: "2026-08-05",
      });
    enrollmentId = enrollRes.body.data.id;

    studentToken = (await loginAs(stuEmail, pass, "student")).accessToken;
  });

  afterAll(async () => {
    if (studentId) {
      await db.delete(examAdmitCards).where(eq(examAdmitCards.studentId, studentId)).catch(() => {});
      await db.delete(feeInvoices).where(eq(feeInvoices.studentId, studentId)).catch(() => {});
      await db.delete(examResults).where(eq(examResults.studentId, studentId)).catch(() => {});
      await db.delete(studentCourseRegistrations).where(eq(studentCourseRegistrations.enrollmentId, enrollmentId)).catch(() => {});
      await db.delete(studentEnrollments).where(eq(studentEnrollments.studentId, studentId)).catch(() => {});
      await db.delete(students).where(eq(students.id, studentId)).catch(() => {});
    }
    if (studentUserId) {
      await db.delete(libraryBorrowings).where(eq(libraryBorrowings.borrowerUserId, studentUserId)).catch(() => {});
    }
    if (bookId) {
      await db.delete(libraryBooks).where(eq(libraryBooks.id, bookId)).catch(() => {});
    }
    if (examId) {
      await db.delete(examSchedules).where(eq(examSchedules.examId, examId)).catch(() => {});
      await db.delete(examQuestionPapers).where(eq(examQuestionPapers.examId, examId)).catch(() => {});
      await db.delete(exams).where(eq(exams.id, examId)).catch(() => {});
    }
    if (classId) {
      await db.delete(timetables).where(eq(timetables.classId, classId)).catch(() => {});
      await db.delete(classes).where(eq(classes.id, classId)).catch(() => {});
    }
    if (roomId) {
      await db.delete(rooms).where(eq(rooms.id, roomId)).catch(() => {});
    }
    if (subjectId) {
      await db.delete(subjects).where(eq(subjects.id, subjectId)).catch(() => {});
    }
    if (programId) {
      await db.delete(programs).where(eq(programs.id, programId)).catch(() => {});
    }
    if (semesterId) {
      await db.delete(semesters).where(eq(semesters.id, semesterId)).catch(() => {});
    }
    if (yearId) {
      await db.delete(academicYears).where(eq(academicYears.id, yearId)).catch(() => {});
    }
    if (deptId) {
      await db.delete(departments).where(eq(departments.id, deptId)).catch(() => {});
    }
    if (createdUserIds.length > 0) {
      await db.delete(employees).where(inArray(employees.id, createdUserIds)).catch(() => {});
    }
  });

  it("Registrar manages rooms & Dean views school overview", async () => {
    const roomRes = await api()
      .post("/api/v1/employee/registrar/rooms")
      .set("Authorization", `Bearer ${registrarToken}`)
      .send({
        building: "Engineering Block",
        roomNumber: `E-${String(suffix).slice(-4)}`,
        capacity: 60,
        roomType: "EXAM_HALL",
        isAvailable: true,
      });
    expect(roomRes.status).toBe(201);
    roomId = roomRes.body.data.id;

    const deanRes = await api()
      .get("/api/v1/employee/dean/overview")
      .set("Authorization", `Bearer ${deanToken}`);
    expect(deanRes.status).toBe(200);
    expect(Array.isArray(deanRes.body.data.departments)).toBe(true);
  });

  it("Routine workflow: Coordinator drafts & submits, HoD approves, Student sees only approved", async () => {
    const draftRes = await api()
      .post("/api/v1/employee/coordinator/routines")
      .set("Authorization", `Bearer ${coordinatorToken}`)
      .send({
        classId,
        subjectId,
        facultyId: teacherEmpId,
        academicYearId: yearId,
        roomId,
        dayOfWeek: "TUESDAY",
        startTime: "10:00:00",
        endTime: "11:30:00",
      });
    expect(draftRes.status).toBe(201);
    expect(draftRes.body.data.status).toBe("DRAFT");
    const routineId = draftRes.body.data.id;

    const submitRes = await api()
      .post(`/api/v1/employee/coordinator/routines/${routineId}/submit`)
      .set("Authorization", `Bearer ${coordinatorToken}`);
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.data.status).toBe("PENDING_HOD_APPROVAL");

    // Coordinator cannot approve their own routine
    const coordApprove = await api()
      .post(`/api/v1/employee/hod/routines/${routineId}/approve`)
      .set("Authorization", `Bearer ${coordinatorToken}`);
    expect(coordApprove.status).toBe(403);

    // Student does not see unapproved routine yet
    const portalBefore = await api()
      .get("/api/v1/student/portal")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(portalBefore.body.data.weeklyCalendar.TUESDAY).toHaveLength(0);

    // HoD approves routine
    const hodApprove = await api()
      .post(`/api/v1/employee/hod/routines/${routineId}/approve`)
      .set("Authorization", `Bearer ${hodToken}`);
    expect(hodApprove.status).toBe(200);
    expect(hodApprove.body.data.status).toBe("APPROVED");

    // Student now sees approved routine
    const portalAfter = await api()
      .get("/api/v1/student/portal")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(portalAfter.body.data.weeklyCalendar.TUESDAY).toHaveLength(1);
  });

  it("Exam & Question Paper separation of duties: TA blocked, Teacher drafts, External Examiner moderates, CoE publishes", async () => {
    const examRes = await api()
      .post("/api/v1/employee/coe/exams")
      .set("Authorization", `Bearer ${coeToken}`)
      .send({
        subjectId,
        academicYearId: yearId,
        name: `Final Exam ${suffix}`,
        examType: "FINAL",
        date: "2026-12-20",
        totalMarks: 100,
        passingMarks: 40,
      });
    expect(examRes.status).toBe(201);
    examId = examRes.body.data.id;

    // TA/Lab Instructor blocked from authoring question papers and final grades
    const taPaper = await api()
      .post("/api/v1/employee/teacher/question-papers")
      .set("Authorization", `Bearer ${taToken}`)
      .send({
        examId,
        subjectId,
        filePath: "/papers/final_v1.pdf",
      });
    expect(taPaper.status).toBe(403);

    const taGrade = await api()
      .post("/api/v1/employee/teacher/gradebook")
      .set("Authorization", `Bearer ${taToken}`)
      .send({ examId, studentId, marksObtained: 80 });
    expect(taGrade.status).toBe(403);

    // Teacher drafts & submits question paper
    const paperRes = await api()
      .post("/api/v1/employee/teacher/question-papers")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        examId,
        subjectId,
        filePath: "/papers/compiler_final_v1.pdf",
      });
    expect(paperRes.status).toBe(201);
    const paperId = paperRes.body.data.id;

    const submitPaper = await api()
      .post(`/api/v1/employee/teacher/question-papers/${paperId}/submit`)
      .set("Authorization", `Bearer ${teacherToken}`);
    expect(submitPaper.status).toBe(200);
    expect(submitPaper.body.data.status).toBe("SUBMITTED_FOR_MODERATION");

    // Author cannot moderate own paper
    const selfMod = await api()
      .post(`/api/v1/employee/moderation/question-papers/${paperId}/review`)
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({ decision: "MODERATED", moderationRemarks: "Self" });
    expect(selfMod.status).toBe(403);

    // External Examiner moderates paper
    const modRes = await api()
      .post(`/api/v1/employee/moderation/question-papers/${paperId}/review`)
      .set("Authorization", `Bearer ${externalToken}`)
      .send({ decision: "MODERATED", moderationRemarks: "Balanced coverage" });
    expect(modRes.status).toBe(200);
    expect(modRes.body.data.status).toBe("MODERATED");

    // CoE approves & publishes question paper
    const coeApp = await api()
      .post(`/api/v1/employee/coe/question-papers/${paperId}/approve`)
      .set("Authorization", `Bearer ${coeToken}`);
    expect(coeApp.status).toBe(200);
    expect(coeApp.body.data.status).toBe("COE_APPROVED");

    const coePub = await api()
      .post(`/api/v1/employee/coe/question-papers/${paperId}/publish`)
      .set("Authorization", `Bearer ${coeToken}`);
    expect(coePub.status).toBe(200);
    expect(coePub.body.data.status).toBe("PUBLISHED");

    // CoE creates & publishes exam schedule
    const schedRes = await api()
      .post("/api/v1/employee/coe/schedules")
      .set("Authorization", `Bearer ${coeToken}`)
      .send({
        examId,
        classId,
        roomId,
        examDate: "2026-12-20",
        startTime: "09:00:00",
        endTime: "12:00:00",
      });
    expect(schedRes.status).toBe(201);

    await api()
      .post(`/api/v1/employee/coe/schedules/${schedRes.body.data.id}/publish`)
      .set("Authorization", `Bearer ${coeToken}`);

    const stuSched = await api()
      .get("/api/v1/student/exams/schedule")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(stuSched.status).toBe(200);
    expect(stuSched.body.data.length).toBeGreaterThanOrEqual(1);

    // Teacher submits marks -> hidden from student until CoE verifies & publishes
    const gradeRes = await api()
      .post("/api/v1/employee/teacher/gradebook")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({ examId, studentId, marksObtained: 88, grade: "A" });
    expect(gradeRes.status).toBe(201);

    const hiddenResults = await api()
      .get("/api/v1/student/exams/results")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(hiddenResults.body.data).toHaveLength(0);

    await api()
      .post(`/api/v1/employee/coe/exams/${examId}/verify`)
      .set("Authorization", `Bearer ${coeToken}`);
    await api()
      .post(`/api/v1/employee/coe/exams/${examId}/publish`)
      .set("Authorization", `Bearer ${coeToken}`);

    const pubResults = await api()
      .get("/api/v1/student/exams/results")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(pubResults.body.data).toHaveLength(1);
  });

  it("Accounts invoice gates CoE admit card; Librarian manages books; Student -> Coordinator -> Registrar registration", async () => {
    // Accounts creates UNPAID invoice
    const invRes = await api()
      .post("/api/v1/employee/accounts/invoices")
      .set("Authorization", `Bearer ${accountsToken}`)
      .send({
        studentId,
        academicYearId: yearId,
        semesterId,
        invoiceNumber: `INV-GOV-${suffix}`,
        grossAmount: 30000,
        scholarshipWaiver: 5000,
        dueDate: "2026-12-30",
      });
    expect(invRes.status).toBe(201);
    expect(Number(invRes.body.data.netAmount)).toBe(25000);

    // CoE admit card blocked due to unpaid invoice
    const blockedCard = await api()
      .post("/api/v1/employee/coe/admit-cards/issue")
      .set("Authorization", `Bearer ${coeToken}`)
      .send({ studentId, academicYearId: yearId, semesterId });
    expect(blockedCard.status).toBe(400);
    expect(blockedCard.body.data.financeCleared).toBe(false);

    // Accounts marks invoice PAID
    await api()
      .patch(`/api/v1/employee/accounts/invoices/${invRes.body.data.id}`)
      .set("Authorization", `Bearer ${accountsToken}`)
      .send({ status: "PAID" });

    // CoE issues admit card
    const issuedCard = await api()
      .post("/api/v1/employee/coe/admit-cards/issue")
      .set("Authorization", `Bearer ${coeToken}`)
      .send({ studentId, academicYearId: yearId, semesterId });
    expect(issuedCard.status).toBe(201);
    expect(issuedCard.body.data.isIssued).toBe(true);

    const stuCards = await api()
      .get("/api/v1/student/exams/admit-card")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(stuCards.status).toBe(200);
    expect(stuCards.body.data).toHaveLength(1);

    // Librarian book borrow & return
    const bookRes = await api()
      .post("/api/v1/employee/library/books")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({
        isbn: `978-${String(suffix).slice(-9)}`,
        title: "Modern Operating Systems",
        author: "Tanenbaum",
        totalCopies: 2,
      });
    expect(bookRes.status).toBe(201);
    bookId = bookRes.body.data.id;

    const borrowRes = await api()
      .post("/api/v1/employee/library/borrow")
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({
        bookId,
        borrowerUserId: studentUserId,
        dueAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
      });
    expect(borrowRes.status).toBe(201);

    const stuLib = await api()
      .get("/api/v1/student/library")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(stuLib.body.data.cleared).toBe(false);

    await api()
      .post(`/api/v1/employee/library/return/${borrowRes.body.data.id}`)
      .set("Authorization", `Bearer ${librarianToken}`)
      .send({ fineAmount: 0 });

    const clearRes = await api()
      .get(`/api/v1/employee/library/clearance/${studentUserId}`)
      .set("Authorization", `Bearer ${librarianToken}`);
    expect(clearRes.body.data.cleared).toBe(true);

    // Student -> Coordinator -> Registrar course registration
    const reqReg = await api()
      .post("/api/v1/student/registrations")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ enrollmentId, subjectId });
    expect(reqReg.status).toBe(201);
    expect(reqReg.body.data.status).toBe("ADVISOR_PENDING");

    const advApprove = await api()
      .post(`/api/v1/employee/coordinator/registrations/${reqReg.body.data.id}/approve`)
      .set("Authorization", `Bearer ${coordinatorToken}`);
    expect(advApprove.status).toBe(200);
    expect(advApprove.body.data.status).toBe("ADVISOR_APPROVED");

    const regConfirm = await api()
      .post(`/api/v1/employee/registrar/registrations/${reqReg.body.data.id}/confirm`)
      .set("Authorization", `Bearer ${registrarToken}`)
      .send({ status: "REGISTERED" });
    expect(regConfirm.status).toBe(200);
    expect(regConfirm.body.data.status).toBe("REGISTERED");
  });
});
