import { departments } from "../../../../db/schema";
import { eq, desc, count, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { users } from "../../../../db/schema/index";

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export class UserModel {
  static async options() {
    return db.select({ id: departments.id, name: departments.name, code: departments.code }).from(departments);
  }

  static async findById(id: string) {
    return db.query.users.findFirst({
      where: eq(users.id, id),
      with: {
        userRoles: {
          with: {
            role: true,
          },
        },
        employee: {
          with: {
            department: true,
            facultyAssignments: true,
          },
        },
        student: {
          with: {
            enrollments: true,
          },
        },
      },
    });
  }

  static async findByEmail(email: string) {
    return db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase().trim()),
      with: {
        userRoles: {
          with: {
            role: true,
          },
        },
        employee: {
          with: {
            department: true,
          },
        },
        student: true,
      },
    });
  }

  static async findByUserName(userName: string) {
    return db.query.users.findFirst({
      where: eq(users.userName, userName.trim()),
      with: {
        employee: true,
        student: true,
      },
    });
  }

  static async findMany(options?: {
    userType?: "ADMIN" | "EMPLOYEE" | "STUDENT";
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.userType) conditions.push(eq(users.userType, options.userType));
    if (options?.isActive !== undefined) conditions.push(eq(users.isActive, options.isActive));

    return db.query.users.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      orderBy: [desc(users.createdAt)],
      limit: options?.limit,
      offset: options?.offset,
      with: {
        userRoles: {
          with: {
            role: true,
          },
        },
        employee: {
          with: {
            department: true,
            employeeRoles: {
              with: {
                role: true,
              },
            },
          },
        },
        student: true,
      },
    });
  }

  static async create(data: NewUser) {
    const [created] = await db.insert(users).values(data).returning();
    return created;
  }

  static async update(id: string, data: Partial<NewUser>) {
    const [updated] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string) {
    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });
    return deleted;
  }

  static async countAll(filter?: {
    userType?: "ADMIN" | "EMPLOYEE" | "STUDENT";
    isActive?: boolean;
  }) {
    const conditions = [];
    if (filter?.userType) conditions.push(eq(users.userType, filter.userType));
    if (filter?.isActive !== undefined) conditions.push(eq(users.isActive, filter.isActive));

    const [result] = await db
      .select({ total: count() })
      .from(users)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
    return result.total;
  }
}

