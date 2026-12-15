import { eq, desc, count, and } from "drizzle-orm";
import { db } from "../../../db/index";
import { employees, facultyAssignments, feePayments, timetables } from "../../../db/schema/index";

export type Employee = typeof employees.$inferSelect;
export type NewEmployee = typeof employees.$inferInsert;

export class EmployeeModel {
  static async findById(id: string) {
    return db.query.employees.findFirst({
      where: eq(employees.id, id),
      with: {
        user: true,
        department: true,
        facultyAssignments: true,
        timetables: true,
      },
    });
  }

  static async findByUserId(userId: string) {
    return db.query.employees.findFirst({
      where: eq(employees.userId, userId),
      with: {
        user: true,
        department: true,
      },
    });
  }

  static async findByEmployeeCode(code: string) {
    return db.query.employees.findFirst({
      where: eq(employees.employeeCode, code.trim()),
      with: {
        user: true,
        department: true,
      },
    });
  }

  static async findMany(options?: {
    departmentId?: string;
    isFaculty?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.departmentId) conditions.push(eq(employees.departmentId, options.departmentId));
    if (options?.isFaculty !== undefined) conditions.push(eq(employees.isFaculty, options.isFaculty));

    return db.query.employees.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(employees.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        user: true,
        department: true,
      },
    });
  }

  static async create(data: NewEmployee) {
    const [created] = await db.insert(employees).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewEmployee>) {
    const [updated] = await db
      .update(employees)
      .set(data)
      .where(eq(employees.id, id))
      .returning();
    return updated;
  }

  static async updateByUserId(userId: string, data: Partial<NewEmployee>) {
    const [updated] = await db
      .update(employees)
      .set(data)
      .where(eq(employees.userId, userId))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(employees)
      .where(eq(employees.id, id))
      .returning({ id: employees.id });
    return deleted;
  }

  static async countAll(filter?: { isFaculty?: boolean }) {
    const conditions = [];
    if (filter?.isFaculty !== undefined) conditions.push(eq(employees.isFaculty, filter.isFaculty));

    const [result] = await db
      .select({ total: count() })
      .from(employees)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
    return result.total;
  }

  static async getDashboardStats(employeeId?: string) {
    const [sessionRows, pendingRows, assignmentRows] = await Promise.all([
      employeeId
        ? db.select({ total: count() }).from(timetables).where(eq(timetables.facultyId, employeeId))
        : Promise.resolve([{ total: 0 }]),
      db.select({ total: count() }).from(feePayments).where(eq(feePayments.status, "PENDING")),
      employeeId
        ? db.select({ total: count() }).from(facultyAssignments).where(eq(facultyAssignments.employeeId, employeeId))
        : Promise.resolve([{ total: 0 }]),
    ]);
    return {
      upcomingSessions: sessionRows[0]?.total ?? 0,
      pendingApprovals: pendingRows[0]?.total ?? 0,
      assignmentsCount: assignmentRows[0]?.total ?? 0,
    };
  }
}

