import type { PricingLink } from "../types/pricing";

console.log("[PriceLens] Content script loaded.");

const PRICING_KEYWORDS = [
  "pricing",
  "price",
  "plans",
  "plan",
  "subscriptions",
  "subscription",
  "packages",
  "package",
];

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function scoreLink(anchor: HTMLAnchorElement): number {
  const text = normalizeText(anchor.textContent ?? "");
  const href = normalizeText(anchor.href);

  let score = 0;

  for (const keyword of PRICING_KEYWORDS) {
    if (text === keyword) {
      score += 100;
    } else if (text.includes(keyword)) {
      score += 50;
    }

    if (href.includes(`/${keyword}`)) {
      score += 40;
    }

    if (href.includes(keyword)) {
      score += 20;
    }
  }

  return score;
}

function findPricingLinks(): PricingLink[] {
  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("a[href]"),
  );

  const results = anchors
    .map((anchor) => ({
      url: anchor.href,
      text: anchor.textContent?.trim() || anchor.href,
      score: scoreLink(anchor),
    }))
    .filter((link) => link.score > 0);

  return results.sort((a, b) => b.score - a.score).slice(0, 5);
}

chrome.runtime.onMessage.addListener(
  (message: { type?: string }, _sender, sendResponse) => {
    if (message.type !== "FIND_PRICING_LINKS") {
      return;
    }

    const links = findPricingLinks();

    sendResponse({
      success: true,
      links,
    });
  },
);
