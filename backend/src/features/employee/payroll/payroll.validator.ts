import { z } from "zod";

export const query = z.object({}).strict();

export const employeeParams = z.object({
  employeeId: z.string().uuid(),
});

export const updateSalarySchema = z
  .object({
    extraSalary: z.number().min(0).max(999999999.99).optional(),
    baseSalary: z.number().min(0).max(999999999.99).optional(),
  })
  .strict()
  .refine(
    (d) => d.extraSalary !== undefined || d.baseSalary !== undefined,
    "Provide extraSalary or baseSalary"
  );

export type UpdateSalaryInput = z.infer<typeof updateSalarySchema>;
