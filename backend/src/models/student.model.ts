import { eq, desc, count, and, isNull, sql } from "drizzle-orm";
import { db } from "../db/index";
import { students } from "../db/schema/index";

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;

export class StudentModel {
  static async findById(id: string) {
    return db.query.students.findFirst({
      where: and(eq(students.id, id), isNull(students.deletedAt)),
      with: {
        program: true,
        enrollments: {
          with: {
            program: true,
            semester: true,
            class: {
              with: {
                semesterRef: true,
                sectionRef: true,
              },
            },
          },
        },
        guardians: true,
        documents: true,
      },
    });
  }

  static async findByEmail(email: string) {
    return db.query.students.findFirst({
      where: and(
        sql`lower(${students.email}) = ${email.trim().toLowerCase()}`,
        isNull(students.deletedAt)
      ),
      with: {
        program: true,
      },
    });
  }

  static async findByUserId(userId: string) {
    return this.findById(userId);
  }

  static async findByStudentCode(studentCode: string) {
    return db.query.students.findFirst({
      where: and(
        eq(students.studentCode, studentCode.trim()),
        isNull(students.deletedAt)
      ),
      with: {
        program: true,
      },
    });
  }

  static async findByRollNumber(rollNumber: string) {
    return db.query.students.findFirst({
      where: and(
        eq(students.rollNumber, rollNumber.trim()),
        isNull(students.deletedAt)
      ),
      with: {
        program: true,
      },
    });
  }

  static async findMany(options?: { limit?: number; offset?: number }) {
    return db.query.students.findMany({
      where: isNull(students.deletedAt),
      orderBy: [desc(students.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        program: true,
        enrollments: {
          with: {
            program: true,
            semester: true,
            class: true,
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

  static async delete(id: string) {
    const [deleted] = await db
      .update(students)
      .set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
      .where(and(eq(students.id, id), isNull(students.deletedAt)))
      .returning({ id: students.id });
    return deleted;
  }

  static async countAll() {
    const [result] = await db
      .select({ total: count() })
      .from(students)
      .where(isNull(students.deletedAt));
    return result.total;
  }
}
