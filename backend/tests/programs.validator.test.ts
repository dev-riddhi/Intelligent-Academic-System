import { describe, expect, it } from "vitest";
import {
  createProgramSchema,
  updateProgramSchema,
} from "../src/features/admin/programs/programs.validator";

const program = {
  departmentId: "550e8400-e29b-41d4-a716-446655440000",
  name: "Computer Science",
  code: "CSE",
};

describe("program duration validation", () => {
  it.each([1, 2, 2.5, 3.5])("accepts %s years", (durationYears) => {
    expect(
      createProgramSchema.safeParse({ ...program, durationYears }).success
    ).toBe(true);
  });

  it.each([2.6, 2.8, 3.25])("rejects %s years", (durationYears) => {
    expect(
      createProgramSchema.safeParse({ ...program, durationYears }).success
    ).toBe(false);
    expect(updateProgramSchema.safeParse({ durationYears }).success).toBe(false);
  });
});
