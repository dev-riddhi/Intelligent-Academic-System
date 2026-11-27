import { Hono } from "hono";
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

// Root health & welcome
app.get("/", (c) => {
  return c.json({
    message: "Welcome to Intelligent Academic System API",
    docs: "/api/v1/health",
  });
});

// API Feature Routes
app.route("/api/v1", apiRouter);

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
