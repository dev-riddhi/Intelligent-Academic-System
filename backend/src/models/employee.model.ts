import { eq, desc, count, and, isNull, sql } from "drizzle-orm";
import { db } from "../db/index";
import { employees } from "../db/schema/index";

export type Employee = typeof employees.$inferSelect;
export type NewEmployee = typeof employees.$inferInsert;

export class EmployeeModel {
  static async findById(id: string) {
    return db.query.employees.findFirst({
      where: and(eq(employees.id, id), isNull(employees.deletedAt)),
      with: {
        department: true,
        facultyAssignments: true,
        timetables: true,
        employeeRoles: {
          with: {
            role: {
              with: {
                rolePermissions: {
                  with: { permission: true },
                },
              },
            },
            department: true,
          },
        },
      },
    });
  }

  static async findByEmail(email: string) {
    return db.query.employees.findFirst({
      where: and(
        sql`lower(${employees.email}) = ${email.trim().toLowerCase()}`,
        isNull(employees.deletedAt)
      ),
      with: {
        department: true,
        employeeRoles: {
          with: {
            role: {
              with: {
                rolePermissions: {
                  with: { permission: true },
                },
              },
            },
            department: true,
          },
        },
      },
    });
  }

  static async findByUserId(userId: string) {
    return this.findById(userId);
  }

  static async findByEmployeeCode(code: string) {
    return db.query.employees.findFirst({
      where: and(
        eq(employees.employeeCode, code.trim()),
        isNull(employees.deletedAt)
      ),
      with: {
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
    const conditions = [isNull(employees.deletedAt)];
    if (options?.departmentId)
      conditions.push(eq(employees.departmentId, options.departmentId));
    if (options?.isFaculty !== undefined)
      conditions.push(eq(employees.isFaculty, options.isFaculty));

    return db.query.employees.findMany({
      where: and(...conditions),
      orderBy: [desc(employees.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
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

  static async delete(id: string) {
    const [deleted] = await db
      .update(employees)
      .set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
      .where(and(eq(employees.id, id), isNull(employees.deletedAt)))
      .returning({ id: employees.id });
    return deleted;
  }

  static async countAll(filter?: { isFaculty?: boolean }) {
    const conditions = [isNull(employees.deletedAt)];
    if (filter?.isFaculty !== undefined)
      conditions.push(eq(employees.isFaculty, filter.isFaculty));

    const [result] = await db
      .select({ total: count() })
      .from(employees)
      .where(and(...conditions));
    return result.total;
  }
}
