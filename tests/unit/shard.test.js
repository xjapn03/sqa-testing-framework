import { describe, it, expect } from "vitest";
import { computeShard } from "../../scripts/shard.js";

describe("computeShard", { tags: ["unit"] }, () => {
  it("mapea el job 1/2 a shard 1/2 y artifact 0", () => {
    expect(computeShard("1", "2")).toEqual({
      shard: 1,
      total: 2,
      shardIndex: 0,
    });
  });

  it("mapea el job 2/2 a shard 2/2 y artifact 1", () => {
    expect(computeShard("2", "2")).toEqual({
      shard: 2,
      total: 2,
      shardIndex: 1,
    });
  });

  it("rechaza CI_NODE_INDEX=0 (0-based)", () => {
    expect(() => computeShard("0", "2")).toThrow(/fuera de rango 1\.\.2/);
  });

  it("rechaza indices fuera del total", () => {
    expect(() => computeShard("3", "2")).toThrow(/fuera de rango 1\.\.2/);
  });

  it("rechaza valores no numericos", () => {
    expect(() => computeShard("x", "2")).toThrow(/fuera de rango/);
  });

  it("rechaza un total invalido", () => {
    expect(() => computeShard("1", "0")).toThrow(/CI_NODE_TOTAL/);
  });
});
