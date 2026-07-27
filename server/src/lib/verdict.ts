import type { Comp, Verdict } from "../types.js";

export interface VerdictResult {
  resaleLow: number | null;
  resaleMedian: number | null;
  resaleHigh: number | null;
  verdict: Verdict;
}

function median(nums: number[]): number {
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/** Pure function, no LLM involved — this is just percentile comparison against comps. */
export function computeVerdict(currentPrice: number | null, comps: Comp[]): VerdictResult {
  const prices = comps.map((c) => c.price).filter((p) => p > 0);

  if (prices.length === 0) {
    return { resaleLow: null, resaleMedian: null, resaleHigh: null, verdict: "unknown" };
  }

  const resaleLow = Math.min(...prices);
  const resaleHigh = Math.max(...prices);
  const resaleMedian = median(prices);

  if (currentPrice === null) {
    return { resaleLow, resaleMedian, resaleHigh, verdict: "unknown" };
  }

  let verdict: Verdict;
  if (currentPrice <= resaleMedian * 0.95) {
    verdict = "fair";
  } else if (currentPrice <= resaleMedian * 1.1) {
    verdict = "typical";
  } else {
    verdict = "high";
  }

  return { resaleLow, resaleMedian, resaleHigh, verdict };
}
