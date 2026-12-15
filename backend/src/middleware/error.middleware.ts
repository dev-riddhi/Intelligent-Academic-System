import { Context } from "hono";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public detail?: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const errorHandler = (err: Error, c: Context) => {
  if (err instanceof AppError) {
    return c.json(
      {
        success: false,
        error: err.message,
        ...(err.detail ? { detail: err.detail } : {}),
      },
      err.statusCode as any
    );
  }

  if (err instanceof ZodError) {
    return c.json(
      {
        success: false,
        error: "Validation failed",
        issues: err.errors.map((e) => ({
          path: e.path.join("."),
          message: e.message,
        })),
      },
      400
    );
  }

  // Postgres unique constraint violation
  if ("code" in err && (err as { code: string }).code === "23505") {
    return c.json(
      {
        success: false,
        error: "A record with this unique value already exists",
        detail: (err as { detail?: string }).detail,
      },
      409
    );
  }

  // Postgres foreign key violation (including ON DELETE RESTRICT)
  if ("code" in err && (err as { code: string }).code === "23503") {
    return c.json(
      {
        success: false,
        error: "Operation violates a foreign key constraint",
        detail: (err as { detail?: string }).detail,
      },
      400
    );
  }

  // Postgres CHECK constraint violation
  if ("code" in err && (err as { code: string }).code === "23514") {
    return c.json(
      {
        success: false,
        error: "Database constraint validation failed",
        detail: (err as { detail?: string; constraint?: string }).constraint,
      },
      400
    );
  }

  // Postgres NOT NULL violation
  if ("code" in err && (err as { code: string }).code === "23502") {
    return c.json(
      {
        success: false,
        error: "Missing required database field",
        detail: (err as { column?: string }).column,
      },
      400
    );
  }

  // Postgres invalid UUID / input syntax
  if ("code" in err && (err as { code: string }).code === "22P02") {
    return c.json(
      {
        success: false,
        error: "Invalid identifier format",
      },
      400
    );
  }

  console.error("❌ Request Error:", err);

  return c.json(
    {
      success: false,
      error: err.message || "Internal server error",
    },
    500
  );
};
