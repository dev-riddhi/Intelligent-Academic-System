import { db } from "../../../db";
import { desc, eq } from "drizzle-orm";
import { tickets } from "../../../db/schema";
import { AppError } from "../../../middleware/error.middleware";
export class AdminTicketsModel {
  static listTickets() {
    return db.select().from(tickets).orderBy(desc(tickets.createdAt));
  }
  static async createTicket(input: typeof tickets.$inferInsert) {
    const [ticket] = await db.insert(tickets).values(input).returning();
    return ticket;
  }
  static async updateTicket(id: string, changes: Partial<Pick<typeof tickets.$inferInsert, "status" | "priority">>) {
    const [ticket] = await db.update(tickets).set(changes).where(eq(tickets.id, id)).returning();
    if (!ticket) throw new AppError(404, "Ticket not found");
    return ticket;
  }
}
