import { z } from "zod";

export const createBuildingSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  address: z.string().max(255).optional(),
  floors: z.number().int().min(1).default(1),
  description: z.string().max(255).optional(),
});

export const updateBuildingSchema = createBuildingSchema.partial();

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
