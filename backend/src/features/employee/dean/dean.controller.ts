import { Context } from "hono";
import { and, desc, inArray, isNull } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { db } from "../../../db/index";
import {
  curriculums,
  departments,
  employees,
  programs,
} from "../../../db/schema/index";

export class DeanController {
  static async getOverview(c: Context<AppEnv>) {
    const scopedDepts = await db.query.departments.findMany({
      with: {
        programs: { where: isNull(programs.deletedAt) },
      },
    });

    const deptIds = scopedDepts.map((d) => d.id);
    const facultyList =
      deptIds.length > 0
        ? await db.query.employees.findMany({
            where: and(
              inArray(employees.departmentId, deptIds),
              isNull(employees.deletedAt)
            ),
          })
        : [];

    return c.json({
      success: true,
      data: {
        departments: scopedDepts,
        facultyCount: facultyList.length,
      },
    });
  }

  static async listCurriculums(c: Context<AppEnv>) {
    const data = await db.query.curriculums.findMany({
      orderBy: [desc(curriculums.createdAt)],
      limit: 50,
      with: {
        program: true,
        academicYear: true,
        curriculumSubjects: { with: { subject: true, semester: true } },
      },
    });
    return c.json({ success: true, data });
  }
}
