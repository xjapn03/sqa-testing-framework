import os from "node:os";
import { defineConfig } from "vitest/config";
import { createHtmlReporter } from "./shared/reporters/html-reporter.js";

const shard = process.env.CT_SHARD_INDEX;
const suffix = shard === undefined || shard === "" ? "" : `-${shard}`;
const failFast = process.env.FAIL_FAST === "1" ? 1 : 0;

export default defineConfig({
  test: {
    fileParallelism: false,
    bail: failFast,
    testTimeout: 45000,
    hookTimeout: 45000,
    setupFiles: ["./shared/support/setup.js", "allure-vitest/setup"],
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
      "json",
      "./shared/reporters/file-reporter.js",
      createHtmlReporter({ outputFile: `reports/html/index${suffix}.html` }),
      [
        "allure-vitest/reporter",
        {
          resultsDir: "allure-results",
          environmentInfo: {
            os_platform: os.platform(),
            os_release: os.release(),
            node_version: process.version,
          },
        },
      ],
    ],
    outputFile: {
      junit: `reports/junit${suffix}.xml`,
      json: `reports/results${suffix}.json`,
    },
    coverage: {
      provider: "v8",
      include: ["shared/api/**/*.js", "shared/core/**/*.js", "shared/support/**/*.js"],
      exclude: [
        "**/*.test.js",
        "shared/support/setup.js",
        "shared/reporters/**",
        "shared/fixtures/**",
      ],
      reporter: ["text", "html", "cobertura", "json-summary"],
      reportsDirectory: "coverage",
    },
  },
});
