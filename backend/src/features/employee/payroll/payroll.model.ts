import { db } from "../../../db";
import { asc, eq } from "drizzle-orm";
import { employees } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";

export class PayrollModel {
  static async listSalaries() {
    const rows = await db.query.employees.findMany({
      orderBy: [asc(employees.employeeCode)],
      with: {
        user: { columns: { firstName: true, lastName: true, email: true } },
        department: { columns: { name: true, code: true } },
        employeeRoles: {
          with: {
            role: { columns: { id: true, name: true, salary: true } },
          },
        },
      },
    });

    return rows.map((r) => {
      const assignedRoles = r.employeeRoles
        .map((er) => er.role)
        .filter((role): role is { id: string; name: string; salary: string } => Boolean(role))
        .map((role) => ({
          id: role.id,
          name: role.name,
          salary: Number(role.salary || 0),
        }));

      const roleSalary = assignedRoles.reduce((sum, role) => sum + role.salary, 0);
      const extraSalary = Number(r.extraSalary || 0);
      const totalSalary = roleSalary + extraSalary;

      return {
        id: r.id,
        employeeCode: r.employeeCode,
        designation: r.designation,
        employmentType: r.employmentType,
        roles: assignedRoles,
        roleSalary,
        extraSalary,
        totalSalary,
        baseSalary: totalSalary,
        department: r.department?.name || "—",
        name: r.user ? `${r.user.firstName} ${r.user.lastName}`.trim() : r.employeeCode,
        email: r.user?.email || "",
      };
    });
  }

  static async summary() {
    const list = await this.listSalaries();
    const totalGross = list.reduce((sum, item) => sum + item.totalSalary, 0);
    return {
      count: list.length,
      totalGross,
    };
  }

  static async updateSalary(employeeId: string, extraSalary: number) {
    const [updated] = await db
      .update(employees)
      .set({
        extraSalary: extraSalary.toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(employees.id, employeeId))
      .returning({
        id: employees.id,
        employeeCode: employees.employeeCode,
        extraSalary: employees.extraSalary,
      });
    if (!updated) throw new AppError(404, "Employee not found");
    return { ...updated, extraSalary: Number(updated.extraSalary) };
  }
}
