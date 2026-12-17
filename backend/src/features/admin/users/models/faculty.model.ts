import { eq, or, desc, count, and, inArray } from "drizzle-orm";
import { db } from "../../../../db/index";
import {
  employeeRoles,
  employees,
  roles,
  users,
} from "../../../../db/schema/index";
import { AppError } from "../../../../middleware/error.middleware";
import { AuthService } from "../../../auth/auth.service";
import {
  CreateFacultyInput,
  UpdateFacultyInput,
  QueryFacultyInput,
} from "../faculty.validator";

export class FacultyModel {
  static async listFaculty(query: QueryFacultyInput) {
    const { q, departmentId, page, limit } = query;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (departmentId) {
      conditions.push(eq(employees.departmentId, departmentId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalRecord] = await db
      .select({ total: count() })
      .from(employees)
      .where(whereClause);

    let items = await db.query.employees.findMany({
      where: whereClause,
      limit: q ? undefined : limit,
      offset: q ? undefined : offset,
      orderBy: [desc(employees.createdAt)],
      with: {
        user: true,
        department: true,
        facultyAssignments: {
          with: {
            subject: true,
            batch: true,
            semester: true,
          },
        },
        employeeRoles: {
          with: {
            role: true,
          },
        },
      },
    });

    if (q) {
      const qLower = q.toLowerCase();
      items = items.filter(
        (f) =>
          f.user?.firstName.toLowerCase().includes(qLower) ||
          f.user?.lastName.toLowerCase().includes(qLower) ||
          f.user?.email.toLowerCase().includes(qLower) ||
          f.employeeCode.toLowerCase().includes(qLower) ||
          f.designation.toLowerCase().includes(qLower)
      );
    }

    const total = q ? items.length : totalRecord.total;
    const pagedItems = q ? items.slice(offset, offset + limit) : items;

    return {
      items: pagedItems.map((f) => ({
        id: f.id,
        userId: f.userId,
        name: f.user ? `${f.user.firstName} ${f.user.lastName}` : "Unknown Faculty",
        firstName: f.user?.firstName || "",
        lastName: f.user?.lastName || "",
        email: f.user?.email || "",
        employeeCode: f.employeeCode,
        designation: f.designation,
        phoneNumber: f.user?.phoneNumber || "",
        department: f.department,
        joiningDate: f.joiningDate,
        employmentType: f.employmentType,
        isFaculty: f.isFaculty,
        isActive: f.user?.isActive ?? true,
        assignments: f.facultyAssignments,
        assignedRoles: f.employeeRoles.map((employeeRole) => employeeRole.role),
        createdAt: f.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  static async getFacultyById(id: string) {
    const faculty = await db.query.employees.findFirst({
      where: or(eq(employees.id, id), eq(employees.userId, id)),
      with: {
        user: true,
        department: true,
        facultyAssignments: {
          with: {
            subject: true,
            batch: true,
            semester: true,
            academicYear: true,
          },
        },
        timetables: {
          with: {
            subject: true,
            class: {
              with: {
                batch: true,
              },
            },
          },
        },
        employeeRoles: {
          with: {
            role: true,
          },
        },
      },
    });

    if (!faculty) {
      throw new AppError(404, "Faculty member not found");
    }

    const safeUser = faculty.user
      ? (({ passwordHash: _, ...rest }) => rest)(faculty.user)
      : undefined;

    return {
      ...faculty,
      user: safeUser,
      firstName: faculty.user?.firstName,
      lastName: faculty.user?.lastName,
      email: faculty.user?.email,
      phoneNumber: faculty.user?.phoneNumber,
      userName: faculty.user?.userName,
      roleIds: faculty.employeeRoles.map((employeeRole) => employeeRole.roleId),
      assignedRoles: faculty.employeeRoles.map((employeeRole) => employeeRole.role),
    };
  }

  private static async syncEmployeeRoles(
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
    employeeId: string,
    roleIds: string[]
  ) {
    const uniqueRoleIds = [...new Set(roleIds)];
    if (uniqueRoleIds.length !== roleIds.length) {
      throw new AppError(400, "Duplicate role IDs are not allowed");
    }

    if (uniqueRoleIds.length > 0) {
      const validRoles = await tx
        .select({ id: roles.id })
        .from(roles)
        .where(inArray(roles.id, uniqueRoleIds));
      if (validRoles.length !== uniqueRoleIds.length) {
        throw new AppError(400, "One or more roles do not exist");
      }
    }

    await tx.delete(employeeRoles).where(eq(employeeRoles.employeeId, employeeId));
    if (uniqueRoleIds.length > 0) {
      await tx.insert(employeeRoles).values(
        uniqueRoleIds.map((roleId) => ({ employeeId, roleId }))
      );
    }

    return tx.query.employeeRoles.findMany({
      where: eq(employeeRoles.employeeId, employeeId),
      with: { role: true },
    });
  }

  static async createFaculty(input: CreateFacultyInput) {
    const passwordHash = await AuthService.hashPassword(input.password);

    return db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(users)
        .values({
          userName: input.userName.trim(),
          email: input.email.toLowerCase().trim(),
          passwordHash,
          userType: "EMPLOYEE",
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          phoneNumber: input.phoneNumber,
          isActive: true,
          isVerified: true,
        })
        .returning();

      const [newFaculty] = await tx
        .insert(employees)
        .values({
          userId: newUser.id,
          employeeCode: input.employeeCode.trim(),
          departmentId: input.departmentId,
          designation: input.designation.trim(),
          joiningDate: input.joiningDate,
          employmentType: input.employmentType,
          isFaculty: input.isFaculty,
        })
        .returning();

      const assignedRoles = await this.syncEmployeeRoles(
        tx,
        newFaculty.id,
        input.roleIds || []
      );

      const { passwordHash: _, ...safeUser } = newUser;
      return {
        ...newFaculty,
        user: safeUser,
        roleIds: assignedRoles.map((employeeRole) => employeeRole.roleId),
        assignedRoles: assignedRoles.map((employeeRole) => employeeRole.role),
      };
    });
  }

  static async updateFaculty(id: string, input: UpdateFacultyInput) {
    const employee = await db.query.employees.findFirst({
      where: or(eq(employees.id, id), eq(employees.userId, id)),
    });

    if (!employee) {
      throw new AppError(404, "Faculty member not found");
    }

    return db.transaction(async (tx) => {
      if (
        input.firstName ||
        input.lastName ||
        input.phoneNumber ||
        input.email
      ) {
        await tx
          .update(users)
          .set({
            ...(input.firstName !== undefined ? { firstName: input.firstName } : {}),
            ...(input.lastName !== undefined ? { lastName: input.lastName } : {}),
            ...(input.phoneNumber !== undefined ? { phoneNumber: input.phoneNumber } : {}),
            ...(input.email !== undefined
              ? { email: input.email.toLowerCase().trim() }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(users.id, employee.userId));
      }

      const [updated] = await tx
        .update(employees)
        .set({
          ...(input.designation !== undefined ? { designation: input.designation } : {}),
          ...(input.departmentId !== undefined
            ? { departmentId: input.departmentId }
            : {}),
          ...(input.joiningDate !== undefined ? { joiningDate: input.joiningDate } : {}),
          ...(input.employmentType !== undefined
            ? { employmentType: input.employmentType }
            : {}),
          ...(input.isFaculty !== undefined ? { isFaculty: input.isFaculty } : {}),
          ...(input.employeeCode !== undefined
            ? { employeeCode: input.employeeCode }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(employees.id, employee.id))
        .returning();

      const assignedRoles =
        input.roleIds !== undefined
          ? await this.syncEmployeeRoles(tx, employee.id, input.roleIds)
          : undefined;

      return {
        ...updated,
        ...(assignedRoles
          ? {
              roleIds: assignedRoles.map((employeeRole) => employeeRole.roleId),
              assignedRoles: assignedRoles.map(
                (employeeRole) => employeeRole.role
              ),
            }
          : {}),
      };
    });
  }

  static async deleteFaculty(id: string) {
    const employee = await db.query.employees.findFirst({
      where: or(eq(employees.id, id), eq(employees.userId, id)),
    });

    if (!employee) {
      throw new AppError(404, "Faculty member not found");
    }

    return db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(employees)
        .where(eq(employees.id, employee.id))
        .returning({ id: employees.id });

      await tx.delete(users).where(eq(users.id, employee.userId));
      return deleted;
    });
  }

  static async countFaculty() {
    const [result] = await db.select({ total: count() }).from(employees);
    return result.total;
  }
}

