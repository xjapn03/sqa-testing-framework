import { expect } from "vitest";
import { z } from "zod";

export function assertSchema(schema, value, label = "schema") {
  const result = schema.safeParse(value);

  if (!result.success) {
    expect.soft(result.success, `${label}: ${z.prettifyError(result.error)}`).toBe(true);
  }

  return result;
}

export function assertSchemaInvalid(schema, value, label = "schema") {
  const result = schema.safeParse(value);

  expect.soft(result.success, `${label}: se esperaba un valor invalido`).toBe(false);

  return result;
}

export function assertSchemaArray(schema, values, label = "schema") {
  if (!Array.isArray(values)) {
    expect.soft(Array.isArray(values), `${label}: se esperaba un array`).toBe(true);
    return [];
  }

  return values.map((value, index) => assertSchema(schema, value, `${label}[${index}]`));
}
