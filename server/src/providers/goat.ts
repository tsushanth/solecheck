import type { Comp, Provider } from "../types.js";

/**
 * Same situation as StockX: no official public API, community-documented internal search
 * endpoint. Stub until wired — see stockx.ts for the same caveat.
 */
export const goatProvider: Provider = {
  name: "goat",

  async fetchComps(styleCode: string): Promise<Comp[]> {
    void styleCode;
    return [];
  },
};
