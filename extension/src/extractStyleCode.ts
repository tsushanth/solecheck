/**
 * Extracts a sneaker style code from a product page. Tries structured data first (JSON-LD,
 * meta tags), then falls back to regex over visible text. No LLM call here by design — this
 * covers the common cases cheaply; only pages where this returns null are candidates for an
 * LLM-fallback extraction pass (not built yet, see docs/scope.md).
 *
 * Style code formats covered: Nike (CW2288-111), Adidas (GY7570), Jordan (same as Nike),
 * New Balance (M990GL6). Not exhaustive — extend as real pages surface new formats.
 */

const STYLE_CODE_PATTERNS: RegExp[] = [
  /\b([A-Z]{2}\d{4}-\d{3})\b/, // Nike/Jordan: CW2288-111
  /\b([A-Z]{2}\d{4})\b/, // Adidas: GY7570
  /\b(M\d{3}[A-Z]{2}\d)\b/, // New Balance: M990GL6
];

export function extractFromText(text: string): string | null {
  for (const pattern of STYLE_CODE_PATTERNS) {
    const match = text.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function extractFromJsonLd(doc: Document): string | null {
  const scripts = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent ?? "");
      const candidates = [data.sku, data.mpn, data.gtin, data.productID].filter(Boolean);
      for (const candidate of candidates) {
        const found = extractFromText(String(candidate));
        if (found) return found;
      }
    } catch {
      // malformed JSON-LD on this page, skip it
    }
  }
  return null;
}

export function extractFromMeta(doc: Document): string | null {
  const metaSku = doc.querySelector('meta[property="product:retailer_item_id"], meta[itemprop="sku"]');
  const content = metaSku?.getAttribute("content");
  return content ? extractFromText(content) : null;
}

export function extractStyleCode(doc: Document): string | null {
  return (
    extractFromJsonLd(doc) ??
    extractFromMeta(doc) ??
    extractFromText(doc.title) ??
    extractFromText(doc.body?.innerText ?? "")
  );
}
