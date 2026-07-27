import type { Comp, Provider } from "../types.js";
import { fetchStockxComps } from "./kicksdb.js";

export function createStockxProvider(apiKey: string): Provider {
  return {
    name: "stockx",
    async fetchComps(styleCode: string): Promise<Comp[]> {
      if (!apiKey) return [];
      return fetchStockxComps(apiKey, styleCode);
    },
  };
}
