import { eq, desc, count, and, isNull } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  programs,
  studentGuardians,
  studentRefreshTokens,
  students,
} from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";
import { AuthService } from "../../auth/auth.service";
import {
  CreateStudentInput,
  UpdateStudentInput,
  QueryStudentInput,
} from "./student.validator";

export class StudentService {
  static async listStudents(query: QueryStudentInput) {
    const { q, page, limit } = query;
    const offset = (page - 1) * limit;

    const [totalRecord] = await db
      .select({ total: count() })
      .from(students)
      .where(isNull(students.deletedAt));

    let items = await db.query.students.findMany({
      where: isNull(students.deletedAt),
      limit: q ? undefined : limit,
      offset: q ? undefined : offset,
      orderBy: [desc(students.createdAt)],
      with: {
        program: true,
        enrollments: {
          with: {
            program: true,
            academicYear: true,
          },
        },
      },
    });

    if (q) {
      const qLower = q.toLowerCase();
      items = items.filter(
        (s) =>
          s.name.toLowerCase().includes(qLower) ||
          s.email.toLowerCase().includes(qLower) ||
          s.rollNumber.toLowerCase().includes(qLower) ||
          s.studentCode.toLowerCase().includes(qLower)
      );
    }

    const total = q ? items.length : totalRecord.total;
    const pagedItems = q ? items.slice(offset, offset + limit) : items;

    const formatted = pagedItems.map((s) => ({
      id: s.id,
      userId: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone ?? "",
      rollNumber: s.rollNumber,
      studentCode: s.studentCode,
      programId: s.programId,
      program: s.program,
      batch: s.batch,
      gender: s.gender,
      address: s.address,
      isActive: s.isActive,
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
      where: and(eq(students.id, id), isNull(students.deletedAt)),
      with: {
        program: true,
        enrollments: {
          with: {
            program: true,
            academicYear: true,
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

    const { passwordHash: _, ...safeStudent } = student;
    return {
      ...safeStudent,
      userId: student.id,
    };
  }

  static async createStudent(
    input: CreateStudentInput & { programId?: string; batch?: string }
  ) {
    const passwordHash = await AuthService.hashPassword(input.password);
    const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();

    let resolvedProgramId = input.programId;
    if (!resolvedProgramId) {
      const firstProg = await db.query.programs.findFirst({
        where: isNull(programs.deletedAt),
      });
      if (!firstProg) {
        throw new AppError(400, "No program exists in the system to assign student");
      }
      resolvedProgramId = firstProg.id;
    }

    return db.transaction(async (tx) => {
      const [newStudent] = await tx
        .insert(students)
        .values({
          email: input.email.toLowerCase().trim(),
          passwordHash,
          name: fullName,
          phone: input.phoneNumber ?? null,
          studentCode: input.studentCode.trim(),
          rollNumber: input.rollNumber.trim(),
          programId: resolvedProgramId,
          batch: input.batch ?? String(new Date().getFullYear()),
          dateOfBirth: input.dateOfBirth,
          gender: input.gender,
          address: input.address ?? null,
          isActive: true,
        })
        .returning();

      if (input.guardianName) {
        await tx.insert(studentGuardians).values({
          studentId: newStudent.id,
          fullName: input.guardianName,
          relationship: input.guardianRelationship ?? "Parent/Guardian",
          phone: input.guardianPhone,
          email: input.guardianEmail,
          isPrimary: true,
          fatherName: input.guardianName,
          fatherPhone: input.guardianPhone,
        });
      }

      const { passwordHash: _, ...safeStudent } = newStudent;
      return {
        ...safeStudent,
        userId: newStudent.id,
      };
    });
  }

  static async updateStudent(
    id: string,
    input: UpdateStudentInput & { programId?: string; batch?: string }
  ) {
    const student = await db.query.students.findFirst({
      where: and(eq(students.id, id), isNull(students.deletedAt)),
    });

    if (!student) {
      throw new AppError(404, "Student not found");
    }

    const updatedName =
      input.firstName || input.lastName
        ? `${input.firstName ?? ""} ${input.lastName ?? ""}`.trim()
        : undefined;

    const [updated] = await db
      .update(students)
      .set({
        ...(updatedName ? { name: updatedName } : {}),
        ...(input.phoneNumber !== undefined ? { phone: input.phoneNumber } : {}),
        ...(input.email !== undefined
          ? { email: input.email.toLowerCase().trim() }
          : {}),
        ...(input.studentCode !== undefined
          ? { studentCode: input.studentCode }
          : {}),
        ...(input.rollNumber !== undefined
          ? { rollNumber: input.rollNumber }
          : {}),
        ...(input.programId !== undefined ? { programId: input.programId } : {}),
        ...(input.batch !== undefined ? { batch: input.batch } : {}),
        ...(input.dateOfBirth !== undefined
          ? { dateOfBirth: input.dateOfBirth }
          : {}),
        ...(input.gender !== undefined ? { gender: input.gender } : {}),
        ...(input.address !== undefined ? { address: input.address } : {}),
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))
      .returning();

    const { passwordHash: _, ...safe } = updated;
    return safe;
  }

  static async deleteStudent(id: string) {
    const student = await db.query.students.findFirst({
      where: and(eq(students.id, id), isNull(students.deletedAt)),
    });

    if (!student) {
      throw new AppError(404, "Student not found");
    }

    const now = new Date();
    return db.transaction(async (tx) => {
      const [deleted] = await tx
        .update(students)
        .set({ deletedAt: now, isActive: false, updatedAt: now })
        .where(eq(students.id, student.id))
        .returning({ id: students.id });

      await tx
        .update(studentRefreshTokens)
        .set({ revokedAt: now, updatedAt: now })
        .where(
          and(
            eq(studentRefreshTokens.studentId, student.id),
            isNull(studentRefreshTokens.revokedAt)
          )
        );

      return deleted;
    });
  }

  static async countStudents() {
    const [result] = await db
      .select({ total: count() })
      .from(students)
      .where(isNull(students.deletedAt));
    return result.total;
  }
}
