import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminRoomsController } from "./rooms.controller";
import {
  createRoomSchema,
  updateRoomSchema,
} from "./rooms.validator";

export const adminRoomsRoutes = new Hono<AppEnv>();

// Rooms
adminRoomsRoutes.get("/", AdminRoomsController.listRooms);
adminRoomsRoutes.post(
  "/",
  zValidator("json", createRoomSchema),
  AdminRoomsController.createRoom
);
adminRoomsRoutes.patch(
  "/:id",
  zValidator("json", updateRoomSchema),
  AdminRoomsController.updateRoom
);
adminRoomsRoutes.delete("/:id", AdminRoomsController.deleteRoom);
