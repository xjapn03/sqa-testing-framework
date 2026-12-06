import { describe, it, expect } from "vitest";
import {
  buildInventory,
  computeCoverage,
  normalizePath,
  parseRequestLog,
  pathToRegex,
} from "../../scripts/api-coverage.js";

const collection = {
  item: [
    {
      name: "Get a Board",
      request: { method: "GET", url: { path: "{{basePath}}boards/:id" } },
    },
    {
      name: "Get Board Lists",
      request: {
        method: "GET",
        url: { path: "{{basePath}}boards/:id/lists" },
      },
    },
    {
      name: "Delete a Board",
      request: { method: "DELETE", url: { path: "{{basePath}}boards/:id" } },
    },
    {
      name: "Get Card Attachments",
      request: {
        method: "GET",
        url: { path: "{{basePath}}cards/:id/attachments" },
      },
    },
    {
      name: "Get an Action",
      request: { method: "GET", url: { path: "{{basePath}}actions/:id" } },
    },
  ],
};

describe("api-coverage", { tags: ["unit"] }, () => {
  it("normaliza el path de la coleccion", () => {
    expect(normalizePath("{{basePath}}boards/:id/lists?fields=all")).toBe(
      "boards/{id}/lists"
    );
  });

  it("construye el inventario con el alcance focused", () => {
    const inventory = buildInventory(collection, "focused");

    expect(inventory.total).toBe(3);
    expect(inventory.operations.map((operation) => `${operation.method} ${operation.path}`)).toEqual([
      "DELETE boards/{id}",
      "GET boards/{id}",
      "GET boards/{id}/lists",
    ]);
  });

  it("construye el inventario broad sin filtrar recursos", () => {
    const inventory = buildInventory(collection, "broad");

    expect(inventory.total).toBe(5);
  });

  it("parsea solo las peticiones del log", () => {
    const log = [
      '{"message":"request","meta":{"method":"GET","path":"boards/abc/lists"}}',
      '{"message":"request","meta":{"method":"GET","path":"boards/abc"}}',
      '{"message":"other","meta":{}}',
      "no es json",
    ].join("\n");

    expect(parseRequestLog(log)).toEqual([
      { method: "GET", path: "boards/abc" },
      { method: "GET", path: "boards/abc/lists" },
    ]);
  });

  it("convierte un template en regex", () => {
    expect(pathToRegex("members/{id}/boards").test("members/me/boards")).toBe(
      true
    );
    expect(pathToRegex("members/{id}/boards").test("members/me/cards")).toBe(
      false
    );
  });

  it("calcula operation coverage y TCL", () => {
    const inventory = buildInventory(collection, "focused");
    const executed = [
      { method: "GET", path: "boards/123" },
      { method: "GET", path: "boards/123/lists" },
      { method: "POST", path: "boards" },
    ];

    const result = computeCoverage(inventory, executed);

    expect(result.coveredOperations).toBe(2);
    expect(result.totalOperations).toBe(3);
    expect(result.coveredPaths).toBe(2);
    expect(result.totalPaths).toBe(2);
    expect(result.pathCoverage).toBe(100);
    expect(result.tcl).toBe("TCL1");
    expect(result.unknown).toEqual([{ method: "POST", path: "boards" }]);
  });

  it("alcanza TCL2 cuando cubre todas las operaciones", () => {
    const inventory = buildInventory(collection, "focused");
    const executed = [
      { method: "GET", path: "boards/123" },
      { method: "GET", path: "boards/123/lists" },
      { method: "DELETE", path: "boards/123" },
    ];

    const result = computeCoverage(inventory, executed);

    expect(result.operationCoverage).toBe(100);
    expect(result.tcl).toBe("TCL2");
  });
});
