import { logger } from "../core/logger.js";

export default class FileReporter {
  constructor() {
    this.startedAt = 0;
    this.totals = { total: 0, passed: 0, failed: 0, skipped: 0 };
  }

  onTestRunStart(specifications) {
    this.startedAt = Date.now();
    this.totals = { total: 0, passed: 0, failed: 0, skipped: 0 };
    logger.info("suite:start", { files: specifications.length });
  }

  onTestCaseResult(testCase) {
    const result = testCase.result();
    const duration = testCase.diagnostic()?.duration ?? 0;

    this.totals.total += 1;
    if (result.state === "passed") this.totals.passed += 1;
    if (result.state === "failed") this.totals.failed += 1;
    if (result.state === "skipped") this.totals.skipped += 1;

    const meta = {
      file: testCase.module?.relativeModuleId ?? "unknown",
      name: testCase.fullName,
      state: result.state,
      duration,
    };
    logger.info("test:result", meta);

    if (result.state === "failed") {
      logger.error("test:failure", {
        ...meta,
        errors: (result.errors ?? []).map((error) => error.message),
      });
    }
  }

  onTestRunEnd(testModules, unhandledErrors, reason) {
    logger.info("suite:end", {
      files: testModules.length,
      ...this.totals,
      unhandledErrors: unhandledErrors.length,
      reason: reason ?? "unknown",
      duration: Date.now() - this.startedAt,
    });

    for (const error of unhandledErrors) {
      logger.error("suite:error", { message: error.message });
    }
  }
}
