import { Context } from "hono";
import { desc, eq } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { db } from "../../../db/index";
import { libraryBorrowings } from "../../../db/schema/index";

export class StudentLibraryController {
  static async getMyLibraryStatus(c: Context<AppEnv>) {
    const user = c.get("user");

    const borrowings = await db.query.libraryBorrowings.findMany({
      where: eq(libraryBorrowings.borrowerUserId, user.id),
      orderBy: [desc(libraryBorrowings.borrowedAt)],
      with: { book: true },
    });

    const activeLoans = borrowings.filter((b) => !b.returnedAt);

    return c.json({
      success: true,
      data: {
        cleared: activeLoans.length === 0,
        activeLoansCount: activeLoans.length,
        borrowings,
      },
    });
  }
}
