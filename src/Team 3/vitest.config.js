import { defineConfig } from "vitest/config";
import { createHtmlReporter } from "./shared/reporters/html-reporter.js";

export default defineConfig({
  test: {
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
    setupFiles: ["./shared/support/setup.js"],
    reporters: ["default", "./shared/reporters/file-reporter.js"],
  },
});