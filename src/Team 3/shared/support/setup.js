import { beforeAll, afterAll, expect } from "vitest";
import { logger } from "../core/logger.js";

const currentFile = () => expect.getState().testPath;

beforeAll(() => {
  logger.info("file:start", { file: currentFile() });
});

afterAll(() => {
  logger.info("file:end", { file: currentFile() });
});