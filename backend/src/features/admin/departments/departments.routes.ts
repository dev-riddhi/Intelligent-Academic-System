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
  createBatchSchema,
  updateBatchSchema,
  createSemesterSchema,
  updateSemesterSchema,
} from "./academic.validator";

export const adminDepartmentsRoutes = new Hono<AppEnv>();

// Static sub-resource routes MUST be registered before /:id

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

// Batches
adminDepartmentsRoutes.get("/batches", AdminDepartmentsController.listBatches);
adminDepartmentsRoutes.post(
  "/batches",
  zValidator("json", createBatchSchema),
  AdminDepartmentsController.createBatch
);
adminDepartmentsRoutes.get("/batches/:id", AdminDepartmentsController.getBatchById);
adminDepartmentsRoutes.patch(
  "/batches/:id",
  zValidator("json", updateBatchSchema),
  AdminDepartmentsController.updateBatch
);
adminDepartmentsRoutes.delete("/batches/:id", AdminDepartmentsController.deleteBatch);

// Semesters
adminDepartmentsRoutes.get("/semesters", AdminDepartmentsController.listSemesters);
adminDepartmentsRoutes.post(
  "/semesters",
  zValidator("json", createSemesterSchema),
  AdminDepartmentsController.createSemester
);
adminDepartmentsRoutes.patch(
  "/semesters/:id",
  zValidator("json", updateSemesterSchema),
  AdminDepartmentsController.updateSemester
);
adminDepartmentsRoutes.delete("/semesters/:id", AdminDepartmentsController.deleteSemester);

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
