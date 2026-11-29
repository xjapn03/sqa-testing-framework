import fs from "node:fs";
import path from "node:path";

const DEFAULT_OUTPUT_FILE = "reports/html/index.html";

export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const extractCaseRecord = (testCase) => {
  const result = testCase?.result?.() ?? {};
  const errors = result.errors ?? [];
  const durationMs =
    testCase?.diagnostic?.()?.duration ?? result.duration ?? 0;

  return {
    file: testCase?.module?.moduleId || testCase?.file?.filepath || "unknown",
    fullName: testCase?.fullName || testCase?.name || "unnamed test",
    state: result.state || "unknown",
    durationMs,
    errors: errors.map((err) => err?.message || String(err)),
  };
};

export const summarizeCounts = (cases) =>
  cases.reduce(
    (acc, item) => ({
      total: acc.total + 1,
      passed: acc.passed + (item.state === "passed" ? 1 : 0),
      failed: acc.failed + (item.state === "failed" ? 1 : 0),
      skipped: acc.skipped + (item.state === "skipped" ? 1 : 0),
    }),
    { total: 0, passed: 0, failed: 0, skipped: 0 }
  );

export const groupCasesByFile = (cases) => {
  const groupedMap = cases.reduce((acc, item) => {
    const prev = acc.get(item.file) ?? {
      file: item.file,
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      durationMs: 0,
    };

    const next = new Map(acc);
    next.set(item.file, {
      ...prev,
      total: prev.total + 1,
      passed: prev.passed + (item.state === "passed" ? 1 : 0),
      failed: prev.failed + (item.state === "failed" ? 1 : 0),
      skipped: prev.skipped + (item.state === "skipped" ? 1 : 0),
      durationMs: prev.durationMs + item.durationMs,
    });
    return next;
  }, new Map());

  return Array.from(groupedMap.values());
};

export const renderFileRow = (row) => `
  <tr>
    <td>${escapeHtml(row.file)}</td>
    <td>${row.total}</td>
    <td>${row.passed}</td>
    <td>${row.failed}</td>
    <td>${row.skipped}</td>
    <td>${Math.round(row.durationMs)} ms</td>
  </tr>`;

export const renderFailureBlock = (item) => `
  <div class="failure">
    <h3>${escapeHtml(item.fullName)}</h3>
    <p class="file">${escapeHtml(item.file)}</p>
    <pre>${escapeHtml(item.errors.join("\n\n") || "Failed without error message")}</pre>
  </div>`;

export const buildHtmlReport = ({ cases, reason, totalDurationMs }) => {
  const counts = summarizeCounts(cases);
  const fileRowsHtml = groupCasesByFile(cases).map(renderFileRow).join("");
  const failureBlocksHtml = cases
    .filter((item) => item.state === "failed" || item.errors.length > 0)
    .map(renderFailureBlock)
    .join("");

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Vitest HTML Report</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; color: #1f2937; }
    .summary { display: flex; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
    .card { border: 1px solid #d1d5db; border-radius: 8px; padding: 12px 16px; min-width: 120px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; font-size: 14px; }
    th { background: #f9fafb; }
    .failure { border: 1px solid #fca5a5; background: #fef2f2; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
    pre { white-space: pre-wrap; word-break: break-word; margin: 8px 0 0; font-size: 12px; }
  </style>
</head>
<body>
  <h1>Vitest Continuous Testing Report</h1>
  <p>Motivo de cierre: <strong>${escapeHtml(reason || "passed")}</strong> · Duración total: <strong>${totalDurationMs} ms</strong></p>
  <div class="summary">
    <div class="card"><strong>Total:</strong> ${counts.total}</div>
    <div class="card"><strong>Passed:</strong> ${counts.passed}</div>
    <div class="card"><strong>Failed:</strong> ${counts.failed}</div>
    <div class="card"><strong>Skipped:</strong> ${counts.skipped}</div>
  </div>
  <h2>Resumen por archivo</h2>
  <table>
    <thead>
      <tr>
        <th>Archivo</th>
        <th>Total</th>
        <th>Passed</th>
        <th>Failed</th>
        <th>Skipped</th>
        <th>Duración</th>
      </tr>
    </thead>
    <tbody>${fileRowsHtml || '<tr><td colspan="6">Sin resultados</td></tr>'}</tbody>
  </table>
  <h2>Fallos y errores</h2>
  ${failureBlocksHtml || "<p>No se registraron fallos en esta corrida.</p>"}
</body>
</html>`;
};

export const writeReportFile = (outputFile, htmlContent, cwd = process.cwd()) => {
  const resolvedPath = path.resolve(cwd, outputFile);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  fs.writeFileSync(resolvedPath, htmlContent, "utf8");
  return resolvedPath;
};

export const createHtmlReporter = (options = {}) => {
  const outputFile = options.outputFile || DEFAULT_OUTPUT_FILE;
  let state = { cases: [], startTime: Date.now() };

  return {
    onInit() {
      state = { cases: [], startTime: Date.now() };
    },
    onTestCaseResult(testCase) {
      const nextCase = extractCaseRecord(testCase);
      state = { ...state, cases: [...state.cases, nextCase] };
    },
    onTestRunEnd(testModules, _unhandledErrors, reason) {
      const totalDurationMs = Date.now() - state.startTime;
      const seen = new Set(state.cases.map((c) => c.file));
      const failedModules = testModules
        .filter((m) => m.state() === "failed" && !seen.has(m.moduleId))
        .map((m) => ({
          file: m.moduleId,
          fullName: "Fallo a nivel de archivo (suite)",
          state: "failed",
          durationMs: 0,
          errors: m.errors().map((e) => e.message),
        }));
      const htmlContent = buildHtmlReport({
        cases: [...state.cases, ...failedModules],
        reason,
        totalDurationMs,
      });
      writeReportFile(outputFile, htmlContent);
    },
  };
};

export class HtmlReporter {
  constructor(options = {}) {
    const impl = createHtmlReporter(options);
    this.onInit = impl.onInit;
    this.onTestCaseResult = impl.onTestCaseResult;
    this.onTestRunEnd = impl.onTestRunEnd;
  }
}

export default HtmlReporter;