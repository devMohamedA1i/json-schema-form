import { describe, expect, it } from "vitest";
import { z } from "zod";
import { coerceValues, validateValues, zodToFields } from "../src/schema";

const schema = z.object({
  name: z.string().min(2),
  age: z.number().int().min(0),
  active: z.boolean(),
  role: z.enum(["admin", "viewer"]),
  bio: z.string().optional(),
});

describe("zodToFields", () => {
  it("maps kinds and required flags", () => {
    const fields = zodToFields(schema);
    expect(fields.find((f) => f.name === "age")?.kind).toBe("number");
    expect(fields.find((f) => f.name === "active")?.kind).toBe("checkbox");
    expect(fields.find((f) => f.name === "role")?.options).toEqual(["admin", "viewer"]);
    expect(fields.find((f) => f.name === "bio")?.required).toBe(false);
  });
});

describe("validateValues", () => {
  it("accepts coercible valid input", () => {
    const result = validateValues(schema, { name: "Ada", age: "36", active: true, role: "admin" });
    expect(result.valid).toBe(true);
    expect(result.values).toMatchObject({ age: 36 });
  });

  it("reports field errors by path", () => {
    const result = validateValues(schema, { name: "A", age: "-1", active: false, role: "viewer" });
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeTruthy();
    expect(result.errors.age).toBeTruthy();
  });

  it("coerces tags from comma text", () => {
    const tagSchema = z.object({ tags: z.array(z.string()) });
    expect(coerceValues(tagSchema, { tags: "a, b" }).tags).toEqual(["a", "b"]);
  });
});
