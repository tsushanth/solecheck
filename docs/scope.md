# Scope rationale

## Why sneakers first

Phia's general problem (any fashion item, any of 40K+ retail sites, 150+ resale sites) has
three hard parts: page extraction, cross-marketplace entity matching, and data acquisition at
scale. Sneakers make the second one — entity matching — nearly free:

- Sneakers have a manufacturer style code (e.g. `CW2288-111`) that uniquely identifies a
  model+colorway, printed on the box and usually in the product page's title, JSON-LD, or a
  spec table.
- StockX and GOAT both key their catalogs by style code. Rather than scraping either site
  directly, this project uses [KicksDB](https://kicks.dev), a third-party API that aggregates
  both with documented endpoints, to get live bid/ask + recent sales for a given style code.
- eBay's Browse API supports searching sold listings by style code / GTIN.

So instead of building embeddings-based fuzzy matching across marketplaces (Phia's actual hard
problem), v1 just needs: extract style code → look it up in three places → done.

## What's explicitly out of scope for v1

- **Apparel, bags, generic fashion** — no reliable structured ID, would need the fuzzy
  text/image matching this scope deliberately avoids. Revisit only after sneakers prove the
  extension mechanics work.
- **Poshmark, ThredUp, Vestiaire, The RealReal** — no official APIs, aggressive anti-bot, and
  weak style-code surfacing. Low value for the scraping cost in this category specifically
  (StockX/GOAT already cover most resale sneaker volume).
- **iOS app** — Phia's real product is mobile-first; we're starting with the extension because
  it's faster to iterate on and doesn't require App Store review cycles while validating the
  core mechanic.
- **Self-healing scraper / LLM selector repair** — only the retail-side extraction (parsing
  style code off Nike/Adidas/Foot Locker-type pages) is scraping at all; StockX/GOAT/eBay are
  API calls. Don't build the repair pipeline speculatively — instrument extraction failures
  first (`server/src/lib/extraction-log.ts` placeholder), see what actually breaks, then decide
  if an LLM-repair layer is worth it for that specific surface.

## Expansion path (if this validates)

1. More retail sites in the style-code extractor
2. Basketball/running/lifestyle beyond just "sneakers" broadly (already covered by style-code
   approach, mostly a matter of QA)
3. Only then: apparel/bags with fuzzy matching, which is the Phia-hard problem — revisit the
   self-healing scraper research at that point since it becomes load-bearing rather than
   optional.
