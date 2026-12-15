import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireEmployeeType } from "../../../middleware/employee.middleware";
import { LibraryController } from "./library.controller";

export const libraryRoutes = new Hono<AppEnv>();

libraryRoutes.use("*", requireEmployeeType("librarian"));

const createBookSchema = z.object({
  isbn: z.string().min(3).max(32),
  title: z.string().min(1).max(255),
  author: z.string().min(1).max(150),
  category: z.string().max(100).optional(),
  totalCopies: z.number().int().positive().default(1),
});

const borrowBookSchema = z.object({
  bookId: z.string().uuid(),
  borrowerStudentId: z.string().uuid().optional(),
  borrowerEmployeeId: z.string().uuid().optional(),
  borrowerUserId: z.string().uuid().optional(),
  dueAt: z.string().min(1),
});

const returnBookSchema = z.object({
  fineAmount: z.number().nonnegative().optional(),
});

libraryRoutes.get("/books", LibraryController.listBooks);
libraryRoutes.post(
  "/books",
  zValidator("json", createBookSchema),
  LibraryController.createBook
);
libraryRoutes.get("/borrowings", LibraryController.listBorrowings);
libraryRoutes.post(
  "/borrow",
  zValidator("json", borrowBookSchema),
  LibraryController.borrowBook
);
libraryRoutes.post(
  "/return/:id",
  zValidator("json", returnBookSchema),
  LibraryController.returnBook
);
libraryRoutes.get("/clearance/:userId", LibraryController.getClearance);
