import { extractStyleCode } from "./extractStyleCode.js";
import type { LookupResponse } from "./types.js";

const SERVER_URL = "http://localhost:8787";

function findPriceOnPage(): number | null {
  // Cheap heuristic for v1: look for a common price meta tag first, then a $-prefixed number
  // in the page. Good enough for the MVP; retailer-specific extractors can be added as needed.
  const meta = document.querySelector('meta[property="product:price:amount"]');
  const metaContent = meta?.getAttribute("content");
  if (metaContent) return parseFloat(metaContent);

  const match = document.body.innerText.match(/\$(\d{2,4}(?:\.\d{2})?)/);
  return match ? parseFloat(match[1]) : null;
}

function renderOverlay(data: LookupResponse) {
  const existing = document.getElementById("solecheck-overlay");
  if (existing) existing.remove();

  const box = document.createElement("div");
  box.id = "solecheck-overlay";
  box.style.cssText = `
    position: fixed; bottom: 20px; right: 20px; z-index: 999999;
    background: #111; color: #fff; padding: 12px 16px; border-radius: 10px;
    font-family: -apple-system, sans-serif; font-size: 13px; max-width: 260px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
  `;

  const verdictColor =
    data.verdict === "fair" ? "#4ade80" : data.verdict === "high" ? "#f87171" : "#facc15";

  box.innerHTML = `
    <div style="font-weight:600;margin-bottom:4px;">solecheck · ${data.styleCode}</div>
    <div style="color:${verdictColor};font-weight:600;text-transform:capitalize;">${data.verdict}</div>
    ${data.resaleMedian ? `<div>resale median: $${data.resaleMedian.toFixed(0)}</div>` : ""}
    ${data.resaleLow ? `<div>range: $${data.resaleLow.toFixed(0)}–$${data.resaleHigh?.toFixed(0)}</div>` : ""}
    ${data.comps.length === 0 ? `<div style="opacity:0.6;">no comps found yet</div>` : ""}
  `;

  document.body.appendChild(box);
}

async function main() {
  const styleCode = extractStyleCode(document);
  if (!styleCode) return; // not a page we can identify — stay silent, don't guess

  const currentPrice = findPriceOnPage();
  const params = new URLSearchParams({ styleCode });
  if (currentPrice) params.set("currentPrice", String(currentPrice));

  try {
    const res = await fetch(`${SERVER_URL}/lookup?${params}`);
    if (!res.ok) return;
    const data: LookupResponse = await res.json();
    renderOverlay(data);
  } catch {
    // server unreachable — fail silent, don't break the page the user is shopping on
  }
}

main();
