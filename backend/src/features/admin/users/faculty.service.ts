import { eq, desc, count, and, isNull } from "drizzle-orm";
import { db } from "../../../db/index";
import {
  employeeRefreshTokens,
  employeeRoles,
  employees,
  roles,
} from "../../../db/schema/index";
import { AppError } from "../../../middleware/error.middleware";
import { AuthService } from "../../auth/auth.service";
import {
  CreateFacultyInput,
  UpdateFacultyInput,
  QueryFacultyInput,
} from "./faculty.validator";

export class FacultyService {
  static async listFaculty(query: QueryFacultyInput) {
    const { q, departmentId, page, limit } = query;
    const offset = (page - 1) * limit;

    const conditions = [isNull(employees.deletedAt)];
    if (departmentId) {
      conditions.push(eq(employees.departmentId, departmentId));
    }

    const whereClause = and(...conditions);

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
        department: true,
        facultyAssignments: {
          with: {
            subject: true,
            class: true,
          },
        },
        employeeRoles: {
          with: { role: true },
        },
      },
    });

    if (q) {
      const qLower = q.toLowerCase();
      items = items.filter(
        (f) =>
          f.name.toLowerCase().includes(qLower) ||
          f.email.toLowerCase().includes(qLower) ||
          f.employeeCode.toLowerCase().includes(qLower) ||
          f.designation.toLowerCase().includes(qLower)
      );
    }

    const total = q ? items.length : totalRecord.total;
    const pagedItems = q ? items.slice(offset, offset + limit) : items;

    return {
      items: pagedItems.map((f) => ({
        id: f.id,
        userId: f.id,
        name: f.name,
        email: f.email,
        employeeCode: f.employeeCode,
        designation: f.designation,
        phone: f.phone || "",
        department: f.department,
        joiningDate: f.joiningDate,
        employmentType: f.employmentType,
        isFaculty: f.isFaculty,
        isActive: f.isActive,
        assignments: f.facultyAssignments,
        roles: f.employeeRoles.map((er) => er.role?.name).filter(Boolean),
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
      where: and(eq(employees.id, id), isNull(employees.deletedAt)),
      with: {
        department: true,
        facultyAssignments: {
          with: {
            subject: true,
            class: true,
            academicYear: true,
          },
        },
        timetables: {
          with: {
            subject: true,
            class: true,
          },
        },
        employeeRoles: {
          with: { role: true, department: true },
        },
      },
    });

    if (!faculty) {
      throw new AppError(404, "Faculty member not found");
    }

    const { passwordHash: _, ...safeFaculty } = faculty;
    return {
      ...safeFaculty,
      userId: faculty.id,
    };
  }

  static async createFaculty(input: CreateFacultyInput) {
    const passwordHash = await AuthService.hashPassword(input.password);
    const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();

    return db.transaction(async (tx) => {
      const [newFaculty] = await tx
        .insert(employees)
        .values({
          email: input.email.toLowerCase().trim(),
          passwordHash,
          name: fullName,
          phone: input.phoneNumber ?? null,
          employeeCode: input.employeeCode.trim(),
          departmentId: input.departmentId,
          designation: input.designation.trim(),
          joiningDate: input.joiningDate,
          employmentType: input.employmentType,
          isFaculty: input.isFaculty,
          isActive: true,
        })
        .returning();

      // Map roleType to dynamic role if matching role exists
      const roleNameMap: Record<string, string> = {
        TEACHER: "Faculty",
        ACCOUNTS: "Accounts Officer",
        REGISTRAR: "Registrar",
        COE: "Exam Controller",
        HOD: "CSE Head",
      };
      const targetRoleName = input.roleType ? roleNameMap[input.roleType] : undefined;
      if (targetRoleName) {
        const matchedRole = await tx.query.roles.findFirst({
          where: eq(roles.name, targetRoleName),
        });
        if (matchedRole) {
          await tx.insert(employeeRoles).values({
            employeeId: newFaculty.id,
            roleId: matchedRole.id,
            departmentId:
              input.roleType === "ACCOUNTS" ||
              input.roleType === "REGISTRAR" ||
              input.roleType === "COE"
                ? null
                : input.departmentId,
          });
        }
      }

      const { passwordHash: _, ...safeFaculty } = newFaculty;
      return {
        ...safeFaculty,
        userId: newFaculty.id,
      };
    });
  }

  static async updateFaculty(id: string, input: UpdateFacultyInput) {
    const employee = await db.query.employees.findFirst({
      where: and(eq(employees.id, id), isNull(employees.deletedAt)),
    });

    if (!employee) {
      throw new AppError(404, "Faculty member not found");
    }

    const updatedName =
      input.firstName || input.lastName
        ? `${input.firstName ?? ""} ${input.lastName ?? ""}`.trim()
        : undefined;

    const [updated] = await db
      .update(employees)
      .set({
        ...(updatedName ? { name: updatedName } : {}),
        ...(input.phoneNumber !== undefined ? { phone: input.phoneNumber } : {}),
        ...(input.email !== undefined
          ? { email: input.email.toLowerCase().trim() }
          : {}),
        ...(input.designation !== undefined
          ? { designation: input.designation }
          : {}),
        ...(input.departmentId !== undefined
          ? { departmentId: input.departmentId }
          : {}),
        ...(input.joiningDate !== undefined
          ? { joiningDate: input.joiningDate }
          : {}),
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

    const { passwordHash: _, ...safe } = updated;
    return safe;
  }

  static async deleteFaculty(id: string) {
    const employee = await db.query.employees.findFirst({
      where: and(eq(employees.id, id), isNull(employees.deletedAt)),
    });

    if (!employee) {
      throw new AppError(404, "Faculty member not found");
    }

    const now = new Date();
    return db.transaction(async (tx) => {
      const [deleted] = await tx
        .update(employees)
        .set({ deletedAt: now, isActive: false, updatedAt: now })
        .where(eq(employees.id, employee.id))
        .returning({ id: employees.id });

      await tx
        .update(employeeRefreshTokens)
        .set({ revokedAt: now, updatedAt: now })
        .where(
          and(
            eq(employeeRefreshTokens.employeeId, employee.id),
            isNull(employeeRefreshTokens.revokedAt)
          )
        );

      return deleted;
    });
  }

  static async countFaculty() {
    const [result] = await db
      .select({ total: count() })
      .from(employees)
      .where(isNull(employees.deletedAt));
    return result.total;
  }
}
