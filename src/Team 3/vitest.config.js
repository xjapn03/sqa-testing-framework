import { defineConfig } from "vitest/config";
import { createHtmlReporter } from "./shared/reporters/html-reporter.js";

export default defineConfig({
  test: {
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
    setupFiles: ["./shared/support/setup.js"],
    tags: [
      { name: "smoke" },
      { name: "regression" },
      { name: "functional" },
      { name: "negative" },
      { name: "acceptance" },
      { name: "unit" },
    ],
    strictTags: true,
    reporters: [
      "default",
      "junit",
      "./shared/reporters/file-reporter.js",
      createHtmlReporter({ outputFile: "reports/html/index.html" }),
    ],
    outputFile: {
      junit: "reports/junit.xml",
    },
  },
});