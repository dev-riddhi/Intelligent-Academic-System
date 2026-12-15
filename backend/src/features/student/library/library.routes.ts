import { Hono } from "hono";
import { AppEnv } from "../../../middleware/auth.middleware";
import { StudentLibraryController } from "./library.controller";

export const studentLibraryRoutes = new Hono<AppEnv>();

studentLibraryRoutes.get("/", StudentLibraryController.getMyLibraryStatus);
