import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminRoomsController } from "./rooms.controller";
import {
  createBuildingSchema,
  updateBuildingSchema,
  createRoomSchema,
  updateRoomSchema,
} from "./rooms.validator";

export const adminRoomsRoutes = new Hono<AppEnv>();

// Buildings
adminRoomsRoutes.get("/buildings", AdminRoomsController.listBuildings);
adminRoomsRoutes.post(
  "/buildings",
  zValidator("json", createBuildingSchema),
  AdminRoomsController.createBuilding
);
adminRoomsRoutes.patch(
  "/buildings/:id",
  zValidator("json", updateBuildingSchema),
  AdminRoomsController.updateBuilding
);
adminRoomsRoutes.delete("/buildings/:id", AdminRoomsController.deleteBuilding);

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
