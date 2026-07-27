import type { Comp, Provider } from "../types.js";

/**
 * StockX has no official public product-search API. The community-documented approach hits
 * their internal catalog search endpoint used by the web app. That endpoint is unofficial and
 * drifts — verify current shape before relying on this in production, and expect to need the
 * self-healing/repair approach here specifically if it breaks often (see docs/scope.md).
 */
export const stockxProvider: Provider = {
  name: "stockx",

  async fetchComps(styleCode: string): Promise<Comp[]> {
    // TODO: wire real StockX endpoint. Stubbed so the rest of the pipeline (caching,
    // normalization, verdict calc) can be built and tested against fixtures now.
    void styleCode;
    return [];
  },
};
