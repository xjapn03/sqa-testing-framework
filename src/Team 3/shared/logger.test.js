import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "./config.js";
import { logger } from "./logger.js";

describe("logger", () => {
  it("escribe JSON Lines y redacta valores sensibles", () => {
    const marker = `logger-test-${Date.now()}`;

    logger.error(marker, {
      key: "secret-key",
      token: "secret-token",
      authorization: "Bearer secret",
      nested: { token: "secret-nested" },
      safe: "visible",
    });

    const file = resolve(process.cwd(), config.logFile);
    const entry = readFileSync(file, "utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line))
      .find((line) => line.message === marker);

    expect(entry).toBeDefined();
    expect(entry.level).toBe("error");
    expect(entry.timestamp).toBeTruthy();
    expect(entry.meta.key).toBe("[REDACTED]");
    expect(entry.meta.token).toBe("[REDACTED]");
    expect(entry.meta.authorization).toBe("[REDACTED]");
    expect(entry.meta.nested.token).toBe("[REDACTED]");
    expect(entry.meta.safe).toBe("visible");
  });
});
