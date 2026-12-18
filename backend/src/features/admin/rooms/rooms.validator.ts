import { z } from "zod";

export const createRoomSchema = z.object({
  buildingId: z.string().uuid(),
  name: z.string().min(1).max(100),
  roomNumber: z.string().min(1).max(30),
  floor: z.number().int().min(0).default(1),
  capacity: z.number().int().min(1).default(30),
  roomType: z.string().min(1).max(50).default("CLASSROOM"),
  isActive: z.boolean().default(true),
});

export const updateRoomSchema = createRoomSchema.partial();
