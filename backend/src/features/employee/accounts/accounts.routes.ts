import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { requireAccounts } from "./accounts.middleware";
import { AccountsController } from "./accounts.controller";

export const accountsRoutes = new Hono<AppEnv>();

// Restrict to Accounts staff or Admin
accountsRoutes.use("*", requireAccounts);

// GET /employee/accounts/fees
accountsRoutes.get("/fees", AccountsController.getFees);

// POST /employee/accounts/fees
const recordFeeSchema = z.object({
  studentId: z.string().uuid(),
  transactionId: z.string().min(5),
  amount: z.number().positive(),
  paymentMethod: z.enum([
    "CASH",
    "CREDIT_CARD",
    "DEBIT_CARD",
    "BANK_TRANSFER",
    "UPI",
    "ONLINE",
  ]),
  semester: z.number().int().positive().optional(),
  academicYearId: z.string().uuid().optional(),
  semesterId: z.string().uuid().optional(),
  dueDate: z.string().optional(),
  status: z.enum(["PENDING", "COMPLETED", "FAILED", "REFUNDED"]).optional(),
  remarks: z.string().optional(),
});

accountsRoutes.post(
  "/fees",
  zValidator("json", recordFeeSchema),
  AccountsController.recordFee
);

// GET /employee/accounts/payroll
accountsRoutes.get("/payroll", AccountsController.getPayroll);

// GET /employee/accounts/ledgers
accountsRoutes.get("/ledgers", AccountsController.getLedgers);

// Fee Invoices (tuition billing, scholarships/waivers, payment clearance)
const createInvoiceSchema = z.object({
  studentId: z.string().uuid(),
  academicYearId: z.string().uuid(),
  semesterId: z.string().uuid().optional(),
  invoiceNumber: z.string().min(3).max(64),
  grossAmount: z.number().nonnegative(),
  scholarshipWaiver: z.number().nonnegative().default(0),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  remarks: z.string().max(255).optional(),
});

const updateInvoiceSchema = z.object({
  scholarshipWaiver: z.number().nonnegative().optional(),
  status: z
    .enum(["UNPAID", "PARTIALLY_PAID", "PAID", "WAIVED", "CANCELLED"])
    .optional(),
  remarks: z.string().max(255).optional(),
});

accountsRoutes.get("/invoices", AccountsController.getInvoices);
accountsRoutes.post(
  "/invoices",
  zValidator("json", createInvoiceSchema),
  AccountsController.createInvoice
);
accountsRoutes.patch(
  "/invoices/:id",
  zValidator("json", updateInvoiceSchema),
  AccountsController.updateInvoice
);
