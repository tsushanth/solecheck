import type { Comp } from "../types.js";

/**
 * KicksDB (kicks.dev) is a third-party aggregator that provides a real, documented API over
 * StockX and GOAT data — this is what actually backs both providers below, rather than us
 * scraping stockx.com/goat.com directly. Free tier: 1,000 requests/month, no card required.
 * Docs: https://docs.kicks.dev
 */

const BASE_URL = "https://api.kicks.dev";

export interface StockxSearchResult {
  id: string;
  sku: string;
  min_price?: number;
  max_price?: number;
  avg_price?: number;
}

export interface StockxVariantPrice {
  price: number;
  asks: number;
  type: "standard" | "express_standard" | "express_expedited";
}

export interface StockxVariant {
  id: string;
  size: string;
  lowest_ask?: number;
  prices?: StockxVariantPrice[];
}

export interface StockxProductDetail {
  id: string;
  sku: string;
  variants?: StockxVariant[];
}

export interface GoatSearchResult {
  id: number;
  sku: string;
}

export interface GoatVariant {
  product_id: number;
  size: string;
  lowest_ask?: number;
  currency: string;
  available: boolean;
}

export interface GoatProductDetail {
  id: number;
  sku: string;
  variants?: GoatVariant[];
}

async function kicksGet<T>(apiKey: string, path: string): Promise<T | null> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`KicksDB request failed: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as T;
}

export async function fetchStockxComps(apiKey: string, styleCode: string): Promise<Comp[]> {
  const search = await kicksGet<{ data: StockxSearchResult[] }>(
    apiKey,
    `/v3/stockx/products?query=${encodeURIComponent(styleCode)}`
  );
  const match = search?.data?.[0];
  if (!match) return [];

  const detail = await kicksGet<{ data: StockxProductDetail }>(
    apiKey,
    `/v3/stockx/products/${match.id}?display[variants]=true&display[prices]=true`
  );

  return mapStockxDetailToComps(detail?.data ?? null);
}

export function mapStockxDetailToComps(detail: StockxProductDetail | null): Comp[] {
  if (!detail?.variants) return [];

  const now = new Date().toISOString();
  const comps: Comp[] = [];
  for (const variant of detail.variants) {
    const standard = variant.prices?.find((p) => p.type === "standard");
    const price = standard?.price ?? variant.lowest_ask;
    if (price) {
      comps.push({ source: "stockx", price, currency: "USD", condition: "unknown", observedAt: now });
    }
  }
  return comps;
}

export async function fetchGoatComps(apiKey: string, styleCode: string): Promise<Comp[]> {
  const search = await kicksGet<{ data: GoatSearchResult[] }>(
    apiKey,
    `/v3/goat/products?query=${encodeURIComponent(styleCode)}`
  );
  const match = search?.data?.[0];
  if (!match) return [];

  const detail = await kicksGet<{ data: GoatProductDetail }>(
    apiKey,
    `/v3/goat/products/${match.id}`
  );

  return mapGoatDetailToComps(detail?.data ?? null);
}

export function mapGoatDetailToComps(detail: GoatProductDetail | null): Comp[] {
  if (!detail?.variants) return [];

  const now = new Date().toISOString();
  return detail.variants
    .filter((v) => v.lowest_ask)
    .map((v) => ({
      source: "goat" as const,
      price: v.lowest_ask as number,
      currency: v.currency ?? "USD",
      condition: "unknown" as const,
      observedAt: now,
    }));
}
