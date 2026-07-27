import type { Comp, Provider } from "../types.js";

const TOKEN_URL = "https://api.ebay.com/identity/v1/oauth2/token";
const SEARCH_URL = "https://api.ebay.com/buy/browse/v1/item_summary/search";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAppToken(clientId: string, clientSecret: string): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: "https://api.ebay.com/oauth/api_scope",
    }),
  });

  if (!res.ok) {
    throw new Error(`eBay token request failed: ${res.status} ${await res.text()}`);
  }

  const json = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 - 60_000 };
  return cachedToken.value;
}

export function createEbayProvider(clientId: string, clientSecret: string): Provider {
  return {
    name: "ebay",

    async fetchComps(styleCode: string): Promise<Comp[]> {
      if (!clientId || !clientSecret) return [];

      const token = await getAppToken(clientId, clientSecret);
      const url = `${SEARCH_URL}?q=${encodeURIComponent(styleCode)}&filter=deliveryCountry:US`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
        },
      });

      if (!res.ok) {
        throw new Error(`eBay search failed: ${res.status} ${await res.text()}`);
      }

      const json = (await res.json()) as {
        itemSummaries?: Array<{ price?: { value: string; currency: string }; itemWebUrl?: string }>;
      };

      return (json.itemSummaries ?? [])
        .filter((item) => item.price)
        .map((item) => ({
          source: "ebay" as const,
          price: parseFloat(item.price!.value),
          currency: item.price!.currency,
          condition: "unknown" as const,
          observedAt: new Date().toISOString(),
          url: item.itemWebUrl,
        }));
    },
  };
}
