import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminTimetableController } from "./timetable.controller";
import { timetableSchema, updateTimetableSchema } from "./timetable.validator";

export const adminTimetableRoutes = new Hono<AppEnv>();

adminTimetableRoutes.get("/", AdminTimetableController.list);
adminTimetableRoutes.get("/subjects", AdminTimetableController.listSubjects);
adminTimetableRoutes.get("/teachers", AdminTimetableController.listTeachers);
adminTimetableRoutes.get("/:id", AdminTimetableController.getById);
adminTimetableRoutes.post(
  "/",
  zValidator("json", timetableSchema),
  AdminTimetableController.create
);
adminTimetableRoutes.patch(
  "/:id",
  zValidator("json", updateTimetableSchema),
  AdminTimetableController.update
);
adminTimetableRoutes.delete("/:id", AdminTimetableController.delete);
