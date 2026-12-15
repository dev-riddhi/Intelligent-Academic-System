import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AppEnv } from "../../../middleware/auth.middleware";
import { AdminDepartmentsController } from "./departments.controller";
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  createProgramSchema,
  updateProgramSchema,
  createCourseSchema,
  updateCourseSchema,
  createAcademicYearSchema,
  updateAcademicYearSchema,
  createSchoolSchema,
  updateSchoolSchema,
  createRoomSchema,
  updateRoomSchema,
} from "./academic.validator";

export const adminDepartmentsRoutes = new Hono<AppEnv>();

// Static sub-resource routes MUST be registered before /:id

// Schools
adminDepartmentsRoutes.get("/schools", AdminDepartmentsController.listSchools);
adminDepartmentsRoutes.post(
  "/schools",
  zValidator("json", createSchoolSchema),
  AdminDepartmentsController.createSchool
);
adminDepartmentsRoutes.get("/schools/:id", AdminDepartmentsController.getSchoolById);
adminDepartmentsRoutes.patch(
  "/schools/:id",
  zValidator("json", updateSchoolSchema),
  AdminDepartmentsController.updateSchool
);
adminDepartmentsRoutes.delete("/schools/:id", AdminDepartmentsController.deleteSchool);

// Rooms
adminDepartmentsRoutes.get("/rooms", AdminDepartmentsController.listRooms);
adminDepartmentsRoutes.post(
  "/rooms",
  zValidator("json", createRoomSchema),
  AdminDepartmentsController.createRoom
);
adminDepartmentsRoutes.get("/rooms/:id", AdminDepartmentsController.getRoomById);
adminDepartmentsRoutes.patch(
  "/rooms/:id",
  zValidator("json", updateRoomSchema),
  AdminDepartmentsController.updateRoom
);
adminDepartmentsRoutes.delete("/rooms/:id", AdminDepartmentsController.deleteRoom);

// Programs
adminDepartmentsRoutes.get("/programs", AdminDepartmentsController.listPrograms);
adminDepartmentsRoutes.post(
  "/programs",
  zValidator("json", createProgramSchema),
  AdminDepartmentsController.createProgram
);
adminDepartmentsRoutes.get("/programs/:id", AdminDepartmentsController.getProgramById);
adminDepartmentsRoutes.patch(
  "/programs/:id",
  zValidator("json", updateProgramSchema),
  AdminDepartmentsController.updateProgram
);
adminDepartmentsRoutes.delete("/programs/:id", AdminDepartmentsController.deleteProgram);

// Courses
adminDepartmentsRoutes.get("/courses", AdminDepartmentsController.listCourses);
adminDepartmentsRoutes.post(
  "/courses",
  zValidator("json", createCourseSchema),
  AdminDepartmentsController.createCourse
);
adminDepartmentsRoutes.get("/courses/:id", AdminDepartmentsController.getCourseById);
adminDepartmentsRoutes.patch(
  "/courses/:id",
  zValidator("json", updateCourseSchema),
  AdminDepartmentsController.updateCourse
);
adminDepartmentsRoutes.delete("/courses/:id", AdminDepartmentsController.deleteCourse);

// Academic Years
adminDepartmentsRoutes.get("/years", AdminDepartmentsController.listYears);
adminDepartmentsRoutes.post(
  "/years",
  zValidator("json", createAcademicYearSchema),
  AdminDepartmentsController.createYear
);
adminDepartmentsRoutes.get("/years/:id", AdminDepartmentsController.getYearById);
adminDepartmentsRoutes.patch(
  "/years/:id",
  zValidator("json", updateAcademicYearSchema),
  AdminDepartmentsController.updateYear
);
adminDepartmentsRoutes.delete("/years/:id", AdminDepartmentsController.deleteYear);

// Departments (root & :id)
adminDepartmentsRoutes.get("/", AdminDepartmentsController.listDepartments);
adminDepartmentsRoutes.post(
  "/",
  zValidator("json", createDepartmentSchema),
  AdminDepartmentsController.createDepartment
);
adminDepartmentsRoutes.get("/:id", AdminDepartmentsController.getDepartmentById);
adminDepartmentsRoutes.patch(
  "/:id",
  zValidator("json", updateDepartmentSchema),
  AdminDepartmentsController.updateDepartment
);
adminDepartmentsRoutes.delete("/:id", AdminDepartmentsController.deleteDepartment);
