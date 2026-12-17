import { Hono } from "hono";
import fs from "node:fs";
import path from "node:path";
import { serveStatic } from "@hono/node-server/serve-static";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { prettyJSON } from "hono/pretty-json";
import { env } from "./config/env";
import { apiRouter } from "./features/index";
import { errorHandler } from "./middleware/error.middleware";

export const app = new Hono();

// Global Middlewares
if (env.NODE_ENV !== "test") {
  app.use("*", logger());
}

app.use(
  "*",
  cors({
    origin: (origin) => origin || env.CORS_ORIGIN,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use("*", prettyJSON());

// API Feature Routes
app.route("/api/v1", apiRouter);

const publicDir = path.resolve(process.cwd(), "public");
const hasFrontendBundle = fs.existsSync(path.join(publicDir, "index.html"));

if (hasFrontendBundle) {
  app.use("/*", serveStatic({ root: "./public" }));
  app.get("*", (c, next) => {
    if (c.req.path.startsWith("/api/")) return next();
    const html = fs.readFileSync(path.join(publicDir, "index.html"), "utf-8");
    return c.html(html);
  });
} else {
  // Root health & welcome when running API standalone
  app.get("/", (c) => {
    return c.json({
      message: "Welcome to Intelligent Academic System API",
      docs: "/api/v1/health",
    });
  });
}

// 404 Not Found
app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: `Not Found - ${c.req.method} ${c.req.url}`,
    },
    404
  );
});

// Global Error Handler
app.onError(errorHandler);

export default app;
