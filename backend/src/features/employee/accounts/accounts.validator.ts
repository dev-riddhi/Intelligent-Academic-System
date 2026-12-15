import { z } from "zod";
export const recordFeeSchema = z.object({ studentId: z.string().uuid(), transactionId: z.string().min(5), amount: z.number().positive(), paymentMethod: z.enum(["CASH", "CREDIT_CARD", "DEBIT_CARD", "BANK_TRANSFER", "UPI", "ONLINE"]), remarks: z.string().optional() });
