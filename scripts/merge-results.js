import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback = "") => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const reportsDir = path.resolve(flag("dir", "reports"));
const outputPath = path.resolve(flag("out", path.join(reportsDir, "results.json")));

const countKeys = [
  "numTotalTestSuites",
  "numPassedTestSuites",
  "numFailedTestSuites",
  "numPendingTestSuites",
  "numTotalTests",
  "numPassedTests",
  "numFailedTests",
  "numPendingTests",
  "numTodoTests",
];

const shardFiles = fs.existsSync(reportsDir)
  ? fs
      .readdirSync(reportsDir)
      .filter((file) => /^results-\d+\.json$/.test(file))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
  : [];

if (shardFiles.length === 0) {
  console.log(`[merge] No hay results-*.json en ${reportsDir}; se conserva ${outputPath}`);
  process.exit(0);
}

const totals = Object.fromEntries(countKeys.map((key) => [key, 0]));
let success = true;
let startTime = Number.POSITIVE_INFINITY;
const testResults = [];

for (const file of shardFiles) {
  const filePath = path.join(reportsDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

  for (const key of countKeys) {
    totals[key] += data[key] ?? 0;
  }

  success = success && data.success !== false;
  if (Number.isFinite(data.startTime)) {
    startTime = Math.min(startTime, data.startTime);
  }
  if (Array.isArray(data.testResults)) {
    testResults.push(...data.testResults);
  }

  console.log(`[merge] ${file}: ${data.numTotalTests ?? 0} tests`);
}

const merged = {
  ...totals,
  snapshot: {},
  startTime: Number.isFinite(startTime) ? startTime : Date.now(),
  success,
  testResults,
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(merged, null, 2));
console.log(
  `[merge] ${outputPath}: ${merged.numTotalTests} tests, ${merged.numPassedTests} passed, ${merged.numFailedTests} failed`
);
