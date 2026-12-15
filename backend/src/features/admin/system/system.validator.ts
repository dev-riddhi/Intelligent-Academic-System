import { z } from "zod";
export const updateSettingsSchema = z.object({ institutionName: z.string().optional(), institutionCode: z.string().optional(), currentTerm: z.string().optional(), gradingScale: z.string().optional(), attendanceMandatePercent: z.number().min(50).max(100).optional(), ferpaStrictPolicy: z.boolean().optional(), allowSelfRegistration: z.boolean().optional() });
