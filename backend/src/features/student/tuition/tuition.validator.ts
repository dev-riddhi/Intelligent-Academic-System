import { z } from "zod";
export const makePaymentSchema = z.object({ amount: z.number().positive(), paymentMethod: z.enum(["CREDIT_CARD", "DEBIT_CARD", "UPI", "ONLINE", "BANK_TRANSFER"]), remarks: z.string().optional() });
