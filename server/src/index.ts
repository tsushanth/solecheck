import "dotenv/config";
import express from "express";
import { openCache } from "./lib/cache.js";
import { computeVerdict } from "./lib/verdict.js";
import { createStockxProvider } from "./providers/stockx.js";
import { createGoatProvider } from "./providers/goat.js";
import { createEbayProvider } from "./providers/ebay.js";
import type { Comp, LookupResponse, Provider } from "./types.js";

const PORT = Number(process.env.PORT ?? 8787);
const CACHE_TTL_HOURS = Number(process.env.CACHE_TTL_HOURS ?? 6);
const DB_PATH = process.env.DB_PATH ?? "./solecheck.db";
const KICKSDB_API_KEY = process.env.KICKSDB_API_KEY ?? "";

const providers: Provider[] = [
  createStockxProvider(KICKSDB_API_KEY),
  createGoatProvider(KICKSDB_API_KEY),
  createEbayProvider(process.env.EBAY_CLIENT_ID ?? "", process.env.EBAY_CLIENT_SECRET ?? ""),
];

const cache = openCache(DB_PATH);
const app = express();
app.use(express.json());

async function fetchAllComps(styleCode: string): Promise<Comp[]> {
  const results = await Promise.allSettled(providers.map((p) => p.fetchComps(styleCode)));
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

app.get("/lookup", async (req, res) => {
  const styleCode = String(req.query.styleCode ?? "").trim();
  const retailPriceParam = req.query.retailPrice;
  const currentPriceParam = req.query.currentPrice;

  if (!styleCode) {
    return res.status(400).json({ error: "styleCode query param is required" });
  }

  const cached = cache.get(styleCode, CACHE_TTL_HOURS);
  const comps = cached ? cached.comps : await fetchAllComps(styleCode);
  if (!cached) cache.set(styleCode, comps);

  const currentPrice = currentPriceParam ? Number(currentPriceParam) : null;
  const retailPrice = retailPriceParam ? Number(retailPriceParam) : null;
  const { resaleLow, resaleMedian, resaleHigh, verdict } = computeVerdict(currentPrice, comps);

  const response: LookupResponse = {
    styleCode,
    retailPrice,
    resaleLow,
    resaleMedian,
    resaleHigh,
    verdict,
    currentPrice,
    comps,
    cached: Boolean(cached),
  };

  res.json(response);
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`solecheck server listening on :${PORT}`);
});
