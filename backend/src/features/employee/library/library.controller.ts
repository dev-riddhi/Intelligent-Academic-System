import { Context } from "hono";
import { and, desc, eq, isNull } from "drizzle-orm";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AppError } from "../../../middleware/error.middleware";
import { db } from "../../../db/index";
import { libraryBooks, libraryBorrowings } from "../../../db/schema/index";

export class LibraryController {
  static async listBooks(c: Context<AppEnv>) {
    const data = await db.query.libraryBooks.findMany({
      orderBy: [desc(libraryBooks.createdAt)],
      limit: 50,
    });
    return c.json({ success: true, data });
  }

  static async createBook(c: Context<AppEnv>) {
    const data = c.req.valid("json" as never) as {
      isbn: string;
      title: string;
      author: string;
      category?: string;
      totalCopies: number;
    };

    const [created] = await db
      .insert(libraryBooks)
      .values({
        isbn: data.isbn,
        title: data.title,
        author: data.author,
        category: data.category ?? null,
        totalCopies: data.totalCopies,
        availableCopies: data.totalCopies,
      })
      .returning();

    return c.json({ success: true, data: created }, 201);
  }

  static async listBorrowings(c: Context<AppEnv>) {
    const data = await db.query.libraryBorrowings.findMany({
      orderBy: [desc(libraryBorrowings.borrowedAt)],
      limit: 50,
      with: { book: true },
    });
    return c.json({ success: true, data });
  }

  static async borrowBook(c: Context<AppEnv>) {
    const user = c.get("user");
    const data = c.req.valid("json" as never) as {
      bookId: string;
      borrowerStudentId?: string;
      borrowerEmployeeId?: string;
      borrowerUserId?: string;
      dueAt: string;
    };

    const dueDate = new Date(data.dueAt);
    if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      throw new AppError(400, "dueAt must be a valid future ISO timestamp");
    }

    const borrowing = await db.transaction(async (tx) => {
      const book = await tx.query.libraryBooks.findFirst({
        where: eq(libraryBooks.id, data.bookId),
      });
      if (!book) throw new AppError(404, "Book not found");
      if (book.availableCopies < 1) {
        throw new AppError(400, "No available copies of this book");
      }

      await tx
        .update(libraryBooks)
        .set({
          availableCopies: book.availableCopies - 1,
          updatedAt: new Date(),
        })
        .where(eq(libraryBooks.id, book.id));

      const [created] = await tx
        .insert(libraryBorrowings)
        .values({
          bookId: data.bookId,
          borrowerUserId:
            data.borrowerUserId ??
            data.borrowerStudentId ??
            data.borrowerEmployeeId ??
            user.id,
          issuedBy: user.id,
          dueAt: dueDate,
        })
        .returning();

      return created;
    });

    return c.json({ success: true, data: borrowing }, 201);
  }

  static async returnBook(c: Context<AppEnv>) {
    const id = c.req.param("id")!;
    const body = c.req.valid("json" as never) as { fineAmount?: number };

    const updated = await db.transaction(async (tx) => {
      const existing = await tx.query.libraryBorrowings.findFirst({
        where: eq(libraryBorrowings.id, id),
      });
      if (!existing) throw new AppError(404, "Borrowing record not found");
      if (existing.returnedAt) {
        throw new AppError(400, "Book has already been returned");
      }

      const book = await tx.query.libraryBooks.findFirst({
        where: eq(libraryBooks.id, existing.bookId),
      });

      if (book) {
        await tx
          .update(libraryBooks)
          .set({
            availableCopies: Math.min(book.totalCopies, book.availableCopies + 1),
            updatedAt: new Date(),
          })
          .where(eq(libraryBooks.id, book.id));
      }

      const [returned] = await tx
        .update(libraryBorrowings)
        .set({
          returnedAt: new Date(),
          fineAmount: (body.fineAmount ?? 0).toFixed(2),
          updatedAt: new Date(),
        })
        .where(eq(libraryBorrowings.id, id))
        .returning();

      return returned;
    });

    return c.json({ success: true, data: updated });
  }

  static async getClearance(c: Context<AppEnv>) {
    const studentId = c.req.param("userId")!;
    const activeBorrowings = await db.query.libraryBorrowings.findMany({
      where: and(
        eq(libraryBorrowings.borrowerUserId, studentId),
        isNull(libraryBorrowings.returnedAt)
      ),
      with: { book: true },
    });

    const now = new Date();
    const overdueCount = activeBorrowings.filter((b) => b.dueAt < now).length;

    return c.json({
      success: true,
      data: {
        userId: studentId,
        cleared: activeBorrowings.length === 0,
        activeLoans: activeBorrowings.length,
        overdueCount,
        borrowings: activeBorrowings,
      },
    });
  }
}
