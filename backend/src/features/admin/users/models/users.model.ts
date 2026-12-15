import { eq, desc, count, and, inArray } from "drizzle-orm";
import { db } from "../../../../db/index";
import { users, roles, userRoles } from "../../../../db/schema/index";

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export class UserModel {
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
    role?: "ADMIN" | "EMPLOYEE" | "STUDENT";
    roleType?: "TEACHER" | "IT" | "ACCOUNTS" | "STAFF";
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];
    if (options?.role) conditions.push(eq(users.role, options.role));
    if (options?.roleType) conditions.push(eq(users.roleType, options.roleType));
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
    role?: "ADMIN" | "EMPLOYEE" | "STUDENT";
    isActive?: boolean;
  }) {
    const conditions = [];
    if (filter?.role) conditions.push(eq(users.role, filter.role));
    if (filter?.isActive !== undefined) conditions.push(eq(users.isActive, filter.isActive));

    const [result] = await db
      .select({ total: count() })
      .from(users)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
    return result.total;
  }

  static async assignRolesToUser(userId: string, roleIds: string[]) {
    await db.delete(userRoles).where(eq(userRoles.userId, userId));
    if (roleIds.length === 0) return [];

    const validRoles = await db
      .select({ id: roles.id })
      .from(roles)
      .where(inArray(roles.id, roleIds));

    if (validRoles.length > 0) {
      await db.insert(userRoles).values(
        validRoles.map((r) => ({
          userId,
          roleId: r.id,
        }))
      );
    }

    return await db.query.userRoles.findMany({
      where: eq(userRoles.userId, userId),
      with: { role: true },
    });
  }
}

