import { programs, academicYears, batches, classes } from "../../../db/schema";
import { eq, or, desc, count } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  students,
  users,
  studentGuardians,
} from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";
import { AuthService } from "../../auth/auth.service";
import {
  CreateStudentInput,
  UpdateStudentInput,
  QueryStudentInput,
} from "./students.validator";

export class StudentModel {
  static async options() {
    const [programList, years, batchList, groups] = await Promise.all([
      db.select().from(programs), db.select().from(academicYears),
      db.select().from(batches), db.select().from(classes),
    ]);
    return { programs: programList, years, batches: batchList, classes: groups };
  }

  static async listStudents(query: QueryStudentInput) {
    const { q, page, limit } = query;
    const offset = (page - 1) * limit;

    const [totalRecord] = await db
      .select({ total: count() })
      .from(students);

    let items = await db.query.students.findMany({
      limit: q ? undefined : limit,
      offset: q ? undefined : offset,
      orderBy: [desc(students.createdAt)],
      with: {
        user: true,
        enrollments: {
          orderBy: (row, { desc }) => [desc(row.enrollmentDate), desc(row.id)],
          with: {
            program: true,
            academicYear: true,
            batch: true,
            class: true,
          },
        },
      },
    });

    if (q) {
      const qLower = q.toLowerCase();
      items = items.filter(
        (s) =>
          s.user?.firstName.toLowerCase().includes(qLower) ||
          s.user?.lastName.toLowerCase().includes(qLower) ||
          s.user?.email.toLowerCase().includes(qLower) ||
          s.rollNumber.toLowerCase().includes(qLower) ||
          s.studentCode.toLowerCase().includes(qLower)
      );
    }

    const total = q ? items.length : totalRecord.total;
    const pagedItems = q ? items.slice(offset, offset + limit) : items;

    const formatted = pagedItems.map((s) => ({
      id: s.id,
      userId: s.userId,
      name: s.user ? `${s.user.firstName} ${s.user.lastName}` : "Unknown Student",
      firstName: s.user?.firstName || "",
      lastName: s.user?.lastName || "",
      email: s.user?.email || "",
      userName: s.user?.userName,
      phoneNumber: s.user?.phoneNumber,
      dateOfBirth: s.dateOfBirth,
      rollNumber: s.rollNumber,
      studentCode: s.studentCode,
      gender: s.gender,
      bloodGroup: s.bloodGroup,
      guardianName: s.guardianName,
      guardianPhone: s.guardianPhone,
      address: s.address,
      isActive: s.user?.isActive ?? true,
      enrollments: s.enrollments,
      createdAt: s.createdAt,
    }));

    return {
      items: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  static async getStudentById(id: string) {
    const student = await db.query.students.findFirst({
      where: or(eq(students.id, id), eq(students.userId, id)),
      with: {
        user: true,
        enrollments: {
          with: {
            program: true,
            academicYear: true,
            batch: true,
            class: true,
          },
        },
        guardians: true,
        documents: true,
      },
    });

    if (!student) {
      throw new AppError(404, "Student not found");
    }

    const safeUser = student.user
      ? (({ passwordHash: _, ...rest }) => rest)(student.user)
      : undefined;

    return {
      ...student,
      user: safeUser,
      firstName: student.user?.firstName,
      lastName: student.user?.lastName,
      email: student.user?.email,
      phoneNumber: student.user?.phoneNumber,
      userName: student.user?.userName,
    };
  }

  static async createStudent(input: CreateStudentInput) {
    const passwordHash = await AuthService.hashPassword(input.password);

    return db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(users)
        .values({
          userName: input.userName.trim(),
          email: input.email.toLowerCase().trim(),
          passwordHash,
          userType: "STUDENT",
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          phoneNumber: input.phoneNumber,
          isActive: true,
          isVerified: true,
        })
        .returning();

      const [newStudent] = await tx
        .insert(students)
        .values({
          userId: newUser.id,
          studentCode: input.studentCode.trim(),
          rollNumber: input.rollNumber.trim(),
          dateOfBirth: input.dateOfBirth,
          gender: input.gender,
          bloodGroup: input.bloodGroup,
          guardianName: input.guardianName,
          guardianPhone: input.guardianPhone,
          address: input.address,
        })
        .returning();

      if (input.guardianName) {
        await tx.insert(studentGuardians).values({
          studentId: newStudent.id,
          fatherName: input.guardianName,
          fatherPhone: input.guardianPhone,
        });
      }

      const { passwordHash: _, ...safeUser } = newUser;
      return {
        ...newStudent,
        user: safeUser,
      };
    });
  }

  static async updateStudent(id: string, input: UpdateStudentInput) {
    const student = await db.query.students.findFirst({
      where: or(eq(students.id, id), eq(students.userId, id)),
    });

    if (!student) {
      throw new AppError(404, "Student not found");
    }

    return db.transaction(async (tx) => {
      if (input.firstName || input.lastName || input.phoneNumber || input.email) {
        await tx
          .update(users)
          .set({
            ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
            ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
            ...(input.phoneNumber !== undefined
              ? { phoneNumber: input.phoneNumber }
              : {}),
            ...(input.email !== undefined
              ? { email: input.email.toLowerCase().trim() }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(users.id, student.userId));
      }

      const [updated] = await tx
        .update(students)
        .set({
          ...(input.studentCode !== undefined ? { studentCode: input.studentCode } : {}),
          ...(input.rollNumber !== undefined ? { rollNumber: input.rollNumber } : {}),
          ...(input.dateOfBirth !== undefined ? { dateOfBirth: input.dateOfBirth } : {}),
          ...(input.gender !== undefined ? { gender: input.gender } : {}),
          ...(input.bloodGroup !== undefined ? { bloodGroup: input.bloodGroup } : {}),
          ...(input.guardianName !== undefined
            ? { guardianName: input.guardianName }
            : {}),
          ...(input.guardianPhone !== undefined
            ? { guardianPhone: input.guardianPhone }
            : {}),
          ...(input.address !== undefined ? { address: input.address } : {}),
          updatedAt: new Date(),
        })
        .where(eq(students.id, student.id))
        .returning();

      return updated;
    });
  }

  static async deleteStudent(id: string) {
    const student = await db.query.students.findFirst({
      where: or(eq(students.id, id), eq(students.userId, id)),
    });

    if (!student) {
      throw new AppError(404, "Student not found");
    }

    return db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(students)
        .where(eq(students.id, student.id))
        .returning({ id: students.id });

      await tx.delete(users).where(eq(users.id, student.userId));
      return deleted;
    });
  }

  static async countStudents() {
    const [result] = await db.select({ total: count() }).from(students);
    return result.total;
  }
}

