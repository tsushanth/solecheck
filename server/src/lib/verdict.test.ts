import { describe, expect, it } from "vitest";
import { computeVerdict } from "./verdict.js";
import type { Comp } from "../types.js";

function comp(price: number): Comp {
  return { source: "stockx", price, currency: "USD", condition: "new", observedAt: "now" };
}

describe("computeVerdict", () => {
  it("returns unknown with no comps", () => {
    const result = computeVerdict(150, []);
    expect(result.verdict).toBe("unknown");
    expect(result.resaleMedian).toBeNull();
  });

  it("returns unknown when currentPrice is missing but comps exist", () => {
    const result = computeVerdict(null, [comp(100), comp(120), comp(140)]);
    expect(result.verdict).toBe("unknown");
    expect(result.resaleMedian).toBe(120);
  });

  it("flags fair when well under median comp price", () => {
    const result = computeVerdict(100, [comp(120), comp(130), comp(140)]);
    expect(result.verdict).toBe("fair");
  });

  it("flags typical when close to median", () => {
    const result = computeVerdict(132, [comp(120), comp(130), comp(140)]);
    expect(result.verdict).toBe("typical");
  });

  it("flags high when well over median", () => {
    const result = computeVerdict(200, [comp(120), comp(130), comp(140)]);
    expect(result.verdict).toBe("high");
  });

  it("computes median correctly for even-length comp sets", () => {
    const result = computeVerdict(100, [comp(100), comp(200)]);
    expect(result.resaleMedian).toBe(150);
  });
});
