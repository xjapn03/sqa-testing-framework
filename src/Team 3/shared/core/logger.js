import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const PROJECT_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SENSITIVE_KEYS = new Set([
  "key",
  "token",
  "apikey",
  "api_key",
  "access_token",
  "accesstoken",
  "refresh_token",
  "refreshtoken",
  "authorization",
  "password",
  "secret",
]);

const normalizeLevel = (level) =>
  typeof level === "string" && level.toLowerCase() in LEVELS
    ? level.toLowerCase()
    : "info";

const redact = (value) => {
  if (Array.isArray(value)) return value.map(redact);
  if (value === null || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value).map(([name, item]) => [
      name,
      SENSITIVE_KEYS.has(name.toLowerCase()) ? "[REDACTED]" : redact(item),
    ])
  );
};

const write = (level, message, meta) => {
  if (LEVELS[level] < LEVELS[normalizeLevel(config.logLevel)]) return;

  const entry = { timestamp: new Date().toISOString(), level, message };
  if (meta !== undefined) entry.meta = redact(meta);

  const file = resolve(PROJECT_ROOT, config.logFile);
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify(entry)}\n`, "utf8");
};

export const logger = {
  debug: (message, meta) => write("debug", message, meta),
  info: (message, meta) => write("info", message, meta),
  warn: (message, meta) => write("warn", message, meta),
  error: (message, meta) => write("error", message, meta),
};
