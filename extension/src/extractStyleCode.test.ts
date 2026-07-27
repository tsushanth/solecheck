import { describe, expect, it } from "vitest";
import { extractFromText, extractFromJsonLd } from "./extractStyleCode.js";

describe("extractFromText", () => {
  it("matches a Nike/Jordan style code", () => {
    expect(extractFromText("Air Jordan 1 Retro High OG - Style: CW2288-111")).toBe("CW2288-111");
  });

  it("matches an Adidas style code", () => {
    expect(extractFromText("Yeezy Boost 350 V2 - GY7570")).toBe("GY7570");
  });

  it("returns null when nothing matches", () => {
    expect(extractFromText("Just a regular sentence with no codes")).toBeNull();
  });
});

describe("extractFromJsonLd", () => {
  function docWithJsonLd(json: string): Document {
    const doc = document.implementation.createHTMLDocument();
    const script = doc.createElement("script");
    script.type = "application/ld+json";
    script.textContent = json;
    doc.head.appendChild(script);
    return doc;
  }

  it("extracts style code from a sku field", () => {
    const doc = docWithJsonLd(JSON.stringify({ "@type": "Product", sku: "CW2288-111" }));
    expect(extractFromJsonLd(doc)).toBe("CW2288-111");
  });

  it("returns null on malformed JSON-LD", () => {
    const doc = docWithJsonLd("{not valid json");
    expect(extractFromJsonLd(doc)).toBeNull();
  });

  it("returns null when no script tags present", () => {
    const doc = document.implementation.createHTMLDocument();
    expect(extractFromJsonLd(doc)).toBeNull();
  });
});
