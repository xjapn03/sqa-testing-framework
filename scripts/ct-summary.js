import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);

const flag = (name, fallback = "") => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const has = (name) => args.includes(`--${name}`);

const resultsPath = path.resolve(flag("json", "reports/results.json"));
const coveragePath = path.resolve(
  flag("coverage-file", "coverage/coverage-summary.json")
);

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

let results;
try {
  results = readJson(resultsPath);
} catch (error) {
  console.error(`No se pudo leer ${resultsPath}: ${error.message}`);
  process.exit(1);
}

const total = results.numTotalTests ?? 0;
const passed = results.numPassedTests ?? 0;
const failed = results.numFailedTests ?? 0;
const skipped = (results.numPendingTests ?? 0) + (results.numTodoTests ?? 0);
const passRate = total === 0 ? 0 : (passed / total) * 100;

const startTimes = (results.testResults ?? [])
  .map((result) => result.startTime)
  .filter(Number.isFinite);
const endTimes = (results.testResults ?? [])
  .map((result) => result.endTime)
  .filter(Number.isFinite);
const durationMs =
  startTimes.length && endTimes.length
    ? Math.max(...endTimes) - Math.min(...startTimes)
    : 0;

let coverage = flag("coverage", "");
if (!coverage) {
  try {
    const summary = readJson(coveragePath);
    const pct = summary?.total?.statements?.pct ?? summary?.total?.lines?.pct;
    coverage = typeof pct === "number" ? `${pct.toFixed(2)}%` : "—";
  } catch {
    coverage = "—";
  }
}

const date = flag("date", new Date().toISOString().slice(0, 10));
const owner = flag("owner", "—");
const rawPipeline = flag("pipeline", "—");
const pipeline = /^\d+$/.test(rawPipeline) ? `#${rawPipeline}` : rawPipeline;
const commit = flag("commit", "—");
const notes = flag("notes", "").replaceAll("|", "\\|");
const duration = flag("duration", `${(durationMs / 1000).toFixed(1)} s`);

const header = [
  "| Fecha | Owner | Pipeline | Commit | Total | Passed | Failed | Skipped | Pass rate | Duracion | Coverage | Notas |",
  "|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|",
].join("\n");

const row = `| ${date} | ${owner} | ${pipeline} | ${commit} | ${total} | ${passed} | ${failed} | ${skipped} | ${passRate.toFixed(2)}% | ${duration} | ${coverage} | ${notes} |`;

if (has("header")) {
  console.log(header);
}

console.log(row);
