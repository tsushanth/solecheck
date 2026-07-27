import type { Comp, Provider } from "../types.js";
import { fetchGoatComps } from "./kicksdb.js";

export function createGoatProvider(apiKey: string): Provider {
  return {
    name: "goat",
    async fetchComps(styleCode: string): Promise<Comp[]> {
      if (!apiKey) return [];
      return fetchGoatComps(apiKey, styleCode);
    },
  };
}
