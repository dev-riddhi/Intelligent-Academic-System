import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  integer,
  numeric,
  timestamp,
  uuid,
  uniqueIndex,
  index,
  check,
} from "drizzle-orm/pg-core";
import { primaryUuid, timestamps } from "../common";
import { employees } from "./employee";

export const libraryBooks = pgTable(
  "library_books",
  {
    id: primaryUuid(),
    isbn: varchar("isbn", { length: 32 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    author: varchar("author", { length: 150 }).notNull(),
    category: varchar("category", { length: 100 }),
    totalCopies: integer("total_copies").default(1).notNull(),
    availableCopies: integer("available_copies").default(1).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("library_books_isbn_uq_idx").on(table.isbn),
    index("library_books_title_idx").on(table.title),
    check(
      "library_books_copies_check",
      sql`${table.totalCopies} >= 0 AND ${table.availableCopies} >= 0 AND ${table.availableCopies} <= ${table.totalCopies}`
    ),
  ]
);

export const libraryBorrowings = pgTable(
  "library_borrowings",
  {
    id: primaryUuid(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => libraryBooks.id, { onDelete: "restrict" }),
    borrowerUserId: uuid("borrower_user_id")
      .notNull()
      .references(() => employees.id, { onDelete: "restrict" }),
    issuedBy: uuid("issued_by").references(() => employees.id, {
      onDelete: "set null",
    }),
    borrowedAt: timestamp("borrowed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    returnedAt: timestamp("returned_at", { withTimezone: true }),
    fineAmount: numeric("fine_amount", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    ...timestamps,
  },
  (table) => [
    index("library_borrowings_book_id_idx").on(table.bookId),
    index("library_borrowings_borrower_idx").on(table.borrowerUserId),
    index("library_borrowings_due_at_idx").on(table.dueAt),
    check("library_borrowings_fine_check", sql`${table.fineAmount} >= 0`),
    check(
      "library_borrowings_due_check",
      sql`${table.dueAt} > ${table.borrowedAt}`
    ),
  ]
);
