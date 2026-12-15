import { eq, desc, and } from "drizzle-orm";
import { db } from "../db/index";
import { notifications } from "../db/schema/index";

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

export class NotificationModel {
  static async findById(id: string) {
    return db.query.notifications.findFirst({
      where: eq(notifications.id, id),
    });
  }

  static async findByStudentId(studentId: string, limit = 20) {
    return db.query.notifications.findMany({
      where: eq(notifications.studentId, studentId),
      orderBy: [desc(notifications.createdAt)],
      limit,
    });
  }

  static async findByEmployeeId(employeeId: string, limit = 20) {
    return db.query.notifications.findMany({
      where: eq(notifications.employeeId, employeeId),
      orderBy: [desc(notifications.createdAt)],
      limit,
    });
  }

  static async findForEmployee(
    _userId: string,
    employeeId?: string,
    limit = 20
  ) {
    if (!employeeId) return [];
    return this.findByEmployeeId(employeeId, limit);
  }

  static async findForStudent(
    _userId: string,
    studentId?: string,
    limit = 20
  ) {
    if (!studentId) return [];
    return this.findByStudentId(studentId, limit);
  }

  static async create(data: NewNotification) {
    const [created] = await db.insert(notifications).values(data).returning();
    return created;
  }

  static async markAsRead(id: string) {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, id))
      .returning();
    return updated;
  }

  static async markAllAsReadForStudent(studentId: string) {
    return db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(
        and(
          eq(notifications.studentId, studentId),
          eq(notifications.isRead, false)
        )
      )
      .returning();
  }

  static async markAllAsReadForEmployee(employeeId: string) {
    return db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(
        and(
          eq(notifications.employeeId, employeeId),
          eq(notifications.isRead, false)
        )
      )
      .returning();
  }
}
