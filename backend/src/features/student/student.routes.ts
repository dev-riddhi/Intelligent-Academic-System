import { Hono } from "hono";
import { AppEnv, requireAuth } from "../../middleware/auth.middleware";
import { requireStudent } from "../../middleware/student.middleware";
import { studentPortalRoutes } from "./portal/portal.routes";
import { studentAttendanceRoutes } from "./attendance/attendance.routes";
import { studentScheduleRoutes } from "./schedule/schedule.routes";
import { studentTuitionRoutes } from "./tuition/tuition.routes";
import { studentDocumentsRoutes } from "./documents/documents.routes";
import { studentRegistrationsRoutes } from "./registrations/registrations.routes";
import { studentExamsRoutes } from "./exams/exams.routes";
import { studentLibraryRoutes } from "./library/library.routes";

export const studentRouter = new Hono<AppEnv>();

// Restrict all student domain routes using dedicated student guard
studentRouter.use("*", requireAuth, requireStudent);

// Feature-grouped sub-routers
studentRouter.route("/portal", studentPortalRoutes);
studentRouter.route("/attendance", studentAttendanceRoutes);
studentRouter.route("/schedule", studentScheduleRoutes);
studentRouter.route("/tuition", studentTuitionRoutes);
studentRouter.route("/documents", studentDocumentsRoutes);
studentRouter.route("/registrations", studentRegistrationsRoutes);
studentRouter.route("/exams", studentExamsRoutes);
studentRouter.route("/library", studentLibraryRoutes);
