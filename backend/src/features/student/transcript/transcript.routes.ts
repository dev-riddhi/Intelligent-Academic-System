import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentTranscriptController } from "./transcript.controller";

export const studentTranscriptRoutes = new Hono<AppEnv>();

// GET /student/transcript
studentTranscriptRoutes.get("/", StudentTranscriptController.getTranscript);
