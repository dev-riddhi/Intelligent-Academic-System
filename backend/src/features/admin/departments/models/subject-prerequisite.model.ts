import { eq, and } from "drizzle-orm";
import { db } from "../../../../db/index";
import { subjectPrerequisites } from "../../../../db/schema/index";

export type SubjectPrerequisite = typeof subjectPrerequisites.$inferSelect;
export type NewSubjectPrerequisite = typeof subjectPrerequisites.$inferInsert;

export class SubjectPrerequisiteModel {
  static async findBySubjectId(subjectId: string) {
    return db
      .select()
      .from(subjectPrerequisites)
      .where(eq(subjectPrerequisites.subjectId, subjectId));
  }

  static async findByPrerequisiteId(prerequisiteId: string) {
    return db
      .select()
      .from(subjectPrerequisites)
      .where(eq(subjectPrerequisites.prerequisiteId, prerequisiteId));
  }

  static async create(data: NewSubjectPrerequisite) {
    const [created] = await db.insert(subjectPrerequisites).values(data).returning();
    return created;
  }

  static async delete(subjectId: string, prerequisiteId: string) {
    const [deleted] = await db
      .delete(subjectPrerequisites)
      .where(
        and(
          eq(subjectPrerequisites.subjectId, subjectId),
          eq(subjectPrerequisites.prerequisiteId, prerequisiteId)
        )
      )
      .returning();
    return deleted;
  }
}
