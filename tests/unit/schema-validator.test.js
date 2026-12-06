import { describe, it, expect, vi } from "vitest";
import { z } from "zod";
import {
  assertSchema,
  assertSchemaArray,
  assertSchemaInvalid,
} from "../../shared/support/schema-validator.js";

const schema = z.object({
  id: z.string(),
  count: z.number(),
});

describe("schema-validator", { tags: ["unit"] }, () => {
  it("acepta un valor valido y devuelve el resultado de safeParse", () => {
    const result = assertSchema(schema, { id: "a", count: 1 }, "valido");

    expect(result.success).toBe(true);
  });

  it("assertSchemaInvalid registra un pase cuando el schema falla", () => {
    const result = assertSchemaInvalid(schema, { id: 1 }, "invalido");

    expect(result.success).toBe(false);
  });

  it("assertSchemaArray valida cada elemento", () => {
    const results = assertSchemaArray(
      schema,
      [
        { id: "a", count: 1 },
        { id: "b", count: 2 },
      ],
      "lista"
    );

    expect(results).toHaveLength(2);
    expect(results.every((result) => result.success)).toBe(true);
  });

  it("registra una soft assertion cuando el schema falla", () => {
    const soft = vi
      .spyOn(expect, "soft")
      .mockReturnValue({ toBe: () => undefined });

    const result = assertSchema(schema, { id: 1 }, "invalido");

    expect(result.success).toBe(false);
    expect(soft).toHaveBeenCalled();
    soft.mockRestore();
  });

  it("registra una soft assertion si no recibe un array", () => {
    const soft = vi
      .spyOn(expect, "soft")
      .mockReturnValue({ toBe: () => undefined });

    const results = assertSchemaArray(schema, null, "lista");

    expect(results).toEqual([]);
    expect(soft).toHaveBeenCalled();
    soft.mockRestore();
  });
});
