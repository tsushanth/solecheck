# solecheck

A "should I buy this?" browser extension scoped to sneakers only. On any shoe product page,
it resolves the item to its style code and shows retail vs. resale comps (StockX, GOAT, eBay
sold listings) so you know if the price is high, typical, or fair.

This is a deliberately narrow slice of what [Phia](https://phia.com) does generally — sneakers
have a structured identifier (style code / SKU) that most fashion items don't, which turns the
hard "is this the same item across 5 different marketplaces" problem into an exact-key lookup
instead of fuzzy text/image matching. See `docs/scope.md` for why this category was picked first.

## Architecture

```
┌──────────────────────┐        ┌───────────────────────┐
│  Browser Extension    │        │  Server                │
│  (extension/)          │        │  (server/)              │
│                        │        │                         │
│  content script:       │  style │  /lookup?styleCode=...  │
│  - detects shoe page   │  code  │  - queries StockX,      │
│  - extracts style code │───────▶│    GOAT, eBay providers │
│    (JSON-LD / regex /  │        │  - normalizes + caches  │
│    LLM fallback)       │◀───────│    comps                │
│  - renders price       │  comps │  - returns              │
│    overlay             │        │    {retail, resale,     │
│                        │        │     verdict}            │
└──────────────────────┘        └───────────────────────┘
```

The extension never talks to StockX/GOAT/eBay directly — everything goes through the server so
API keys stay server-side and responses can be cached (comps don't need to be re-fetched more
than every few hours per style code).

## Why a server at all (vs. extension-only)

- eBay's Browse API requires an OAuth token — can't ship that in a public extension.
- StockX/GOAT's product-search endpoints are unofficial and rate-limit by IP; centralizing
  requests through one server + cache is far less likely to get blocked than thousands of
  individual extension installs hammering them directly.
- Server-side caching means repeat lookups of the same shoe (e.g. a popular release) are free
  and instant instead of re-querying three providers every time.

## Scope (v1)

- Chrome extension only (MV3), no iOS app yet
- Style-code extraction: JSON-LD / meta tags / regex first; LLM fallback only when those miss
- Providers: StockX, GOAT, eBay sold listings
- No self-healing scraper layer yet — ship with plain extraction, add repair once real
  breakage is observed on real retailer pages (see `docs/scope.md`)

## Repo layout

- `extension/` — MV3 Chrome extension (TypeScript)
- `server/` — Express API that resolves style codes to price comps (TypeScript)
- `docs/scope.md` — category rationale and what's explicitly out of scope for v1

## Setup

```bash
# server
cd server && npm install && cp .env.example .env   # fill in EBAY_CLIENT_ID/SECRET
npm run dev

# extension
cd extension && npm install && npm run build
# then chrome://extensions -> Load unpacked -> extension/dist
```

## Status

Early scaffold — provider clients are stubbed with the request shape defined but need real
StockX/GOAT endpoint details filled in (they're unofficial and drift; check current community
docs before wiring live calls). Not affiliated with StockX, GOAT, eBay, or Phia.

## License

MIT
