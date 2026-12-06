import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const projectRoot = process.cwd();
const tempTest = path.join(projectRoot, "tests/unit/tmp-fail-fast.test.js");
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "ct-failfast-"));

const testSource = `import { describe, it, expect } from "vitest";

describe("fail-fast demo", () => {
  it("falla primero", () => {
    expect(1).toBe(2);
  });

  it("no deberia ejecutarse con bail", () => {
    expect(1).toBe(1);
  });
});
`;

const run = (bail) => {
  const outputFile = path.join(tempDir, `results-bail-${bail}.json`);

  try {
    execFileSync(
      "npx",
      [
        "vitest",
        "run",
        tempTest,
        `--bail=${bail}`,
        "--reporter=json",
        `--outputFile=${outputFile}`,
      ],
      { cwd: projectRoot, stdio: "pipe" }
    );
  } catch {
    // El primer test falla a proposito; el JSON se escribe igual.
  }

  if (!fs.existsSync(outputFile)) {
    throw new Error(`No se genero el reporte JSON para --bail=${bail}`);
  }

  return JSON.parse(fs.readFileSync(outputFile, "utf8"));
};

try {
  fs.writeFileSync(tempTest, testSource);

  const withBail = run(1);
  const withoutBail = run(0);

  const states = (data) =>
    (data.testResults ?? [])
      .flatMap((result) => result.assertionResults ?? [])
      .map((assertion) => assertion.status);

  const withBailStates = states(withBail);
  const withoutBailStates = states(withoutBail);

  console.log(`[fail-fast] --bail=1 estados: ${withBailStates.join(", ")}`);
  console.log(`[fail-fast] --bail=0 estados: ${withoutBailStates.join(", ")}`);

  const ok =
    withBail.numFailedTests === 1 &&
    withBail.numPassedTests === 0 &&
    withBailStates.includes("pending") &&
    withoutBail.numFailedTests === 1 &&
    withoutBail.numPassedTests === 1 &&
    withoutBailStates.includes("passed");

  console.log(ok ? "[fail-fast] OK: se detiene al primer fallo y se puede deshabilitar" : "[fail-fast] ERROR: comportamiento inesperado");

  if (!ok) {
    process.exitCode = 1;
  }
} finally {
  fs.rmSync(tempTest, { force: true });
  fs.rmSync(tempDir, { recursive: true, force: true });
}
