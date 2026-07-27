export interface Comp {
  source: "stockx" | "goat" | "ebay";
  price: number;
  currency: string;
  condition: "new" | "used" | "unknown";
  observedAt: string;
  url?: string;
}

export type Verdict = "high" | "typical" | "fair" | "unknown";

export interface LookupResponse {
  styleCode: string;
  retailPrice: number | null;
  resaleLow: number | null;
  resaleMedian: number | null;
  resaleHigh: number | null;
  verdict: Verdict;
  currentPrice: number | null;
  comps: Comp[];
  cached: boolean;
}
