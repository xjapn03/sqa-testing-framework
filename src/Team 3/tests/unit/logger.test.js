import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { config } from "../../shared/core/config.js";
import { logger } from "../../shared/core/logger.js";

const PROJECT_ROOT = fileURLToPath(new URL("../../", import.meta.url));

describe("logger", { tags: ["unit"] }, () => {
  it("escribe JSON Lines y redacta valores sensibles", () => {
    const marker = `logger-test-${Date.now()}`;
    const previousLevel = config.logLevel;
    config.logLevel = "debug";

    try {
      logger.info(marker, {
        key: "secret-key",
        token: "secret-token",
        apiKey: "secret-api-key",
        accessToken: "secret-access-token",
        authorization: "Bearer secret",
        nested: { token: "secret-nested" },
        safe: "visible",
      });
    } finally {
      config.logLevel = previousLevel;
    }

    const file = resolve(PROJECT_ROOT, config.logFile);
    const entry = readFileSync(file, "utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line))
      .find((line) => line.message === marker);

    expect(entry).toBeDefined();
    expect(entry.level).toBe("info");
    expect(entry.timestamp).toBeTruthy();
    expect(entry.meta.key).toBe("[REDACTED]");
    expect(entry.meta.token).toBe("[REDACTED]");
    expect(entry.meta.apiKey).toBe("[REDACTED]");
    expect(entry.meta.accessToken).toBe("[REDACTED]");
    expect(entry.meta.authorization).toBe("[REDACTED]");
    expect(entry.meta.nested.token).toBe("[REDACTED]");
    expect(entry.meta.safe).toBe("visible");
  });
});
