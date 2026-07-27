export interface Comp {
  source: "stockx" | "goat" | "ebay";
  price: number;
  currency: string;
  condition: "new" | "used" | "unknown";
  observedAt: string; // ISO timestamp
  url?: string;
}

export interface StyleCodeLookup {
  styleCode: string;
  retailPrice?: number;
  comps: Comp[];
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

export interface Provider {
  name: Comp["source"];
  fetchComps(styleCode: string): Promise<Comp[]>;
}
