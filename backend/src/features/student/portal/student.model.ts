import { eq, desc, count } from "drizzle-orm";
import { db } from "../../../db/index";
import { students } from "../../../db/schema/index";

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;

export class StudentModel {
  static async findById(id: string) {
    return db.query.students.findFirst({
      where: eq(students.id, id),
      with: {
        user: true,
        enrollments: {
          orderBy: (e, { desc }) => [desc(e.enrollmentDate), desc(e.updatedAt), desc(e.id)],
          with: {
            program: true,
            batch: true,
            class: true,
            academicYear: true,
          },
        },
        guardians: true,
        documents: true,
      },
    });
  }

  static async findByUserId(userId: string) {
    return db.query.students.findFirst({
      where: eq(students.userId, userId),
      with: {
        user: true,
        enrollments: {
          orderBy: (e, { desc }) => [desc(e.enrollmentDate), desc(e.updatedAt), desc(e.id)],
          with: {
            program: true,
            batch: true,
            class: true,
            academicYear: true,
          },
        },
      },
    });
  }

  static async findByStudentCode(studentCode: string) {
    return db.query.students.findFirst({
      where: eq(students.studentCode, studentCode.trim()),
      with: {
        user: true,
      },
    });
  }

  static async findByRollNumber(rollNumber: string) {
    return db.query.students.findFirst({
      where: eq(students.rollNumber, rollNumber.trim()),
      with: {
        user: true,
      },
    });
  }

  static async findMany(options?: {
    limit?: number;
    offset?: number;
  }) {
    return db.query.students.findMany({
      orderBy: [desc(students.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        user: true,
        enrollments: {
          with: {
            program: true,
            batch: true,
            academicYear: true,
          },
        },
      },
    });
  }

  static async create(data: NewStudent) {
    const [created] = await db.insert(students).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewStudent>) {
    const [updated] = await db
      .update(students)
      .set(data)
      .where(eq(students.id, id))
      .returning();
    return updated;
  }

  static async updateByUserId(userId: string, data: Partial<NewStudent>) {
    const [updated] = await db
      .update(students)
      .set(data)
      .where(eq(students.userId, userId))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(students)
      .where(eq(students.id, id))
      .returning({ id: students.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db.select({ total: count() }).from(students);
    return result.total;
  }
}

