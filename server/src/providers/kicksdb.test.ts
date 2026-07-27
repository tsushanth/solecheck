import { describe, expect, it } from "vitest";
import { mapStockxDetailToComps, mapGoatDetailToComps } from "./kicksdb.js";
import type { StockxProductDetail, GoatProductDetail } from "./kicksdb.js";

describe("mapStockxDetailToComps", () => {
  it("returns [] for null detail", () => {
    expect(mapStockxDetailToComps(null)).toEqual([]);
  });

  it("returns [] when detail has no variants", () => {
    expect(mapStockxDetailToComps({ id: "x", sku: "ABC-123" })).toEqual([]);
  });

  it("prefers the standard delivery price when present", () => {
    const detail: StockxProductDetail = {
      id: "x",
      sku: "ABC-123",
      variants: [
        {
          id: "v1",
          size: "10",
          lowest_ask: 300,
          prices: [
            { price: 250, asks: 3, type: "standard" },
            { price: 400, asks: 1, type: "express_expedited" },
          ],
        },
      ],
    };
    const comps = mapStockxDetailToComps(detail);
    expect(comps).toHaveLength(1);
    expect(comps[0]).toMatchObject({ source: "stockx", price: 250, currency: "USD" });
  });

  it("falls back to lowest_ask when no standard price entry exists", () => {
    const detail: StockxProductDetail = {
      id: "x",
      sku: "ABC-123",
      variants: [{ id: "v1", size: "10", lowest_ask: 194 }],
    };
    const comps = mapStockxDetailToComps(detail);
    expect(comps[0].price).toBe(194);
  });

  it("skips variants with no price data at all", () => {
    const detail: StockxProductDetail = {
      id: "x",
      sku: "ABC-123",
      variants: [{ id: "v1", size: "10" }],
    };
    expect(mapStockxDetailToComps(detail)).toEqual([]);
  });
});

describe("mapGoatDetailToComps", () => {
  it("returns [] for null detail", () => {
    expect(mapGoatDetailToComps(null)).toEqual([]);
  });

  it("maps variants with a lowest_ask to comps", () => {
    const detail: GoatProductDetail = {
      id: 1381901,
      sku: "CT8012 104",
      variants: [
        { product_id: 1381901, size: "10", lowest_ask: 202, currency: "USD", available: true },
        { product_id: 1381901, size: "10.5", lowest_ask: 230, currency: "USD", available: true },
      ],
    };
    const comps = mapGoatDetailToComps(detail);
    expect(comps).toHaveLength(2);
    expect(comps.map((c) => c.price)).toEqual([202, 230]);
    expect(comps[0].source).toBe("goat");
  });

  it("skips variants with no lowest_ask (out of stock)", () => {
    const detail: GoatProductDetail = {
      id: 1,
      sku: "X",
      variants: [{ product_id: 1, size: "9", currency: "USD", available: false }],
    };
    expect(mapGoatDetailToComps(detail)).toEqual([]);
  });
});
