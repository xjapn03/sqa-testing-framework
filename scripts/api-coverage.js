import fs from "node:fs";
import { pathToFileURL } from "node:url";

const RESOURCES = new Set([
  "boards",
  "lists",
  "cards",
  "checklists",
  "customFields",
  "members",
  "labels",
]);

const EXCLUDED_SEGMENTS = new Set([
  "attachments",
  "stickers",
  "exports",
  "plugins",
  "boardPlugins",
  "savedSearches",
  "customEmoji",
  "customStickers",
  "notificationChannelSettings",
  "notifications",
  "organizations",
  "organizationsInvited",
  "tokens",
  "memberships",
  "myPrefs",
  "calendarKey",
  "emailKey",
  "idTags",
  "markAsViewed",
  "markAssociatedNotificationsRead",
  "membersVoted",
  "cardsInvited",
  "boardsInvited",
  "customBoardBackgrounds",
]);

export function normalizePath(value) {
  if (!value) return "";

  let normalized = String(value).split("?")[0];
  normalized = normalized.replace(/\{\{basePath\}\}/g, "");
  normalized = normalized.replace(/\{\{[^}]+\}\}/g, "{id}");
  normalized = normalized.replace(/:[A-Za-z0-9_]+/g, "{id}");
  normalized = normalized.replace(/(?<=\/)[0-9a-fA-F]{24}(?=\/|$)/g, "{id}");
  normalized = normalized.replace(/\/+/g, "/");

  return normalized.replace(/^\/+|\/+$/g, "");
}

function collectRequests(collection) {
  const requests = [];

  const walk = (node) => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }

    if (!node || typeof node !== "object") return;

    if (node.request) {
      requests.push(node);
    }

    if (Array.isArray(node.item)) {
      node.item.forEach(walk);
    }
  };

  walk(collection?.item ?? []);
  return requests;
}

function isFocusedPath(path) {
  const segments = path.split("/");
  if (!RESOURCES.has(segments[0])) return false;
  if (segments.some((segment) => EXCLUDED_SEGMENTS.has(segment))) return false;
  if (
    segments.length >= 2 &&
    segments[segments.length - 1] === "{id}" &&
    segments[segments.length - 2] === "{id}"
  ) {
    return false;
  }
  return true;
}

export function buildInventory(collection, scope = "focused") {
  const operations = new Map();

  for (const item of collectRequests(collection)) {
    const request = item.request;
    const url = request?.url;
    const rawPath = typeof url === "object" ? url?.path : "";
    const path = normalizePath(rawPath);
    if (!path) continue;
    if (scope === "focused" && !isFocusedPath(path)) continue;

    const operation = `${(request.method || "GET").toUpperCase()} ${path}`;
    if (!operations.has(operation)) {
      operations.set(operation, {
        method: (request.method || "GET").toUpperCase(),
        path,
        names: new Set(),
      });
    }
    if (item.name) operations.get(operation).names.add(item.name);
  }

  const result = [...operations.values()]
    .map((operation) => ({
      method: operation.method,
      path: operation.path,
      names: [...operation.names].sort(),
    }))
    .sort((a, b) => `${a.path} ${a.method}`.localeCompare(`${b.path} ${b.method}`));

  return { scope, total: result.length, operations: result };
}

export function parseRequestLog(content) {
  const requests = new Map();

  for (const line of content.split("\n")) {
    if (!line.trim()) continue;

    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }

    if (!entry || typeof entry !== "object" || entry.message !== "request") {
      continue;
    }

    const meta = entry.meta ?? {};
    if (!meta.method || !meta.path) continue;

    const method = String(meta.method).toUpperCase();
    const path = normalizePath(meta.path);
    if (!path) continue;
    requests.set(`${method} ${path}`, { method, path });
  }

  return [...requests.values()].sort((a, b) =>
    `${a.path} ${a.method}`.localeCompare(`${b.path} ${b.method}`)
  );
}

export function pathToRegex(template) {
  const parts = template.split("/").map((segment) =>
    segment === "{id}"
      ? "[^/]+"
      : segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  return new RegExp(`^${parts.join("/")}$`);
}

export function computeCoverage(inventory, executed) {
  const operations = inventory.operations.map((operation) => ({
    ...operation,
    regex: pathToRegex(operation.path),
  }));

  const uniqueExecuted = [
    ...new Map(
      executed.map((request) => [`${request.method} ${request.path}`, request])
    ).values(),
  ];

  const matched = new Map();
  const unknown = [];
  const ambiguous = [];

  for (const request of uniqueExecuted) {
    const hits = operations.filter(
      (operation) =>
        operation.method === request.method && operation.regex.test(request.path)
    );

    if (hits.length === 1) {
      matched.set(`${hits[0].method} ${hits[0].path}`, hits[0]);
    } else if (hits.length > 1) {
      ambiguous.push({
        request,
        matches: hits.map((hit) => `${hit.method} ${hit.path}`),
      });
    } else {
      unknown.push(request);
    }
  }

  const covered = [...matched.values()];
  const totalPaths = new Set(operations.map((operation) => operation.path));
  const coveredPaths = new Set(covered.map((operation) => operation.path));

  const operationCoverage = inventory.total
    ? (covered.length / inventory.total) * 100
    : 0;
  const pathCoverage = totalPaths.size
    ? (coveredPaths.size / totalPaths.size) * 100
    : 0;

  let tcl = "TCL0";
  if (pathCoverage === 100) tcl = "TCL1";
  if (operationCoverage === 100) tcl = "TCL2";

  const byResource = {};
  for (const operation of operations) {
    const resource = operation.path.split("/")[0];
    byResource[resource] ??= { total: 0, covered: 0 };
    byResource[resource].total += 1;
    if (matched.has(`${operation.method} ${operation.path}`)) {
      byResource[resource].covered += 1;
    }
  }

  const uncovered = operations
    .filter((operation) => !matched.has(`${operation.method} ${operation.path}`))
    .map(({ method, path }) => ({ method, path }));

  return {
    operationCoverage,
    pathCoverage,
    tcl,
    totalOperations: inventory.total,
    coveredOperations: covered.length,
    totalPaths: totalPaths.size,
    coveredPaths: coveredPaths.size,
    executedOperations: uniqueExecuted.length,
    byResource,
    covered: covered.map(({ method, path }) => ({ method, path })),
    uncovered,
    unknown,
    ambiguous,
  };
}

export function formatMarkdown(result, { inventory, logPath }) {
  const lines = [];
  const pct = (value) => `${value.toFixed(2)}%`;

  lines.push("# API coverage - operacion");
  lines.push("");
  lines.push(`- Fuente de operaciones: ${inventory.source ?? "inventario local"}`);
  lines.push(`- Alcance: ${inventory.scope} (${result.totalOperations} operaciones, ${result.totalPaths} paths)`);
  lines.push(`- Log ejecutado: ${logPath}`);
  lines.push(`- Operaciones ejecutadas unicas: ${result.executedOperations}`);
  lines.push(
    `- **Operation coverage: ${result.coveredOperations}/${result.totalOperations} (${pct(result.operationCoverage)})**`
  );
  lines.push(
    `- Path coverage: ${result.coveredPaths}/${result.totalPaths} (${pct(result.pathCoverage)})`
  );
  lines.push(`- **TCL: ${result.tcl}**`);
  lines.push("");
  lines.push("## Cobertura por recurso");
  lines.push("");
  lines.push("| Recurso | Cubiertas | Total | % |");
  lines.push("|---|---:|---:|---:|");
  for (const [resource, value] of Object.entries(result.byResource).sort()) {
    lines.push(
      `| ${resource} | ${value.covered} | ${value.total} | ${pct((value.covered / value.total) * 100)} |`
    );
  }
  lines.push("");
  lines.push(`## Operaciones no cubiertas (${result.uncovered.length})`);
  lines.push("");
  for (const operation of result.uncovered) {
    lines.push(`- ${operation.method} ${operation.path}`);
  }
  if (result.unknown.length) {
    lines.push("");
    lines.push(`## Operaciones ejecutadas fuera del inventario (${result.unknown.length})`);
    lines.push("");
    for (const operation of result.unknown) {
      lines.push(`- ${operation.method} ${operation.path}`);
    }
  }
  if (result.ambiguous.length) {
    lines.push("");
    lines.push(`## Operaciones ambiguas (${result.ambiguous.length})`);
    lines.push("");
    for (const item of result.ambiguous) {
      lines.push(
        `- ${item.request.method} ${item.request.path} -> ${item.matches.join(", ")}`
      );
    }
  }

  return `${lines.join("\n")}\n`;
}

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = value;
      index += 1;
    }
  }
  return args;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const args = parseArgs(process.argv.slice(2));

  try {
    let inventory;

    if (args.collection) {
      const collection = JSON.parse(fs.readFileSync(args.collection, "utf8"));
      inventory = buildInventory(collection, args.scope ?? "focused");
      inventory.source = args.collection;

      if (args["dump-inventory"]) {
        fs.writeFileSync(
          args["dump-inventory"],
          `${JSON.stringify(inventory, null, 2)}\n`
        );
        console.log(
          `Inventory: ${args["dump-inventory"]} (${inventory.total} operaciones)`
        );
        process.exit(0);
      }
    } else {
      const inventoryPath =
        args.inventory ?? "docs/coverage/operations.json";
      inventory = JSON.parse(fs.readFileSync(inventoryPath, "utf8"));
      inventory.source ??= inventoryPath;
    }

    if (!args.log) {
      console.error(
        "[coverage] Falta --log <archivo>. Usa el log JSON Lines generado por el framework (por ejemplo logs/test-run.log)."
      );
      process.exit(1);
    }

    const logPath = args.log;
    const executed = parseRequestLog(fs.readFileSync(logPath, "utf8"));
    const result = computeCoverage(inventory, executed);

    const output =
      args.format === "json"
        ? `${JSON.stringify({ inventory: { scope: inventory.scope, total: inventory.total }, log: logPath, ...result }, null, 2)}\n`
        : formatMarkdown(result, { inventory, logPath });

    if (args.out) {
      fs.writeFileSync(args.out, output);
      console.log(`Reporte: ${args.out}`);
    } else {
      console.log(output);
    }
  } catch (error) {
    console.error(`[api-coverage] ${error.message}`);
    process.exit(1);
  }
}
