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

const STRONG_PRICING_PATTERNS = [
  /\bpricing\b/i,
  /\bpricing\s+plans?\b/i,
  /\bplans?\s*(?:&|and)\s*pricing\b/i,
  /\bpricing\s*(?:&|and)\s*plans?\b/i,
  /\bview\s+pricing\b/i,
  /\bsee\s+pricing\b/i,
  /\bcheck\s+pricing\b/i,
];

const MEDIUM_PRICING_PATTERNS = [
  /\bplans?\b/i,
  /\bview\s+plans?\b/i,
  /\bsee\s+plans?\b/i,
  /\bchoose\s+(?:a\s+)?plan\b/i,
];

const WEAK_PRICING_PATTERNS = [/\bsubscriptions?\b/i, /\bpackages?\b/i];

const NEGATIVE_PATTERNS = [
  /\bblog\b/i,
  /\bchangelog\b/i,
  /\bdocs?\b/i,
  /\bdocumentation\b/i,
  /\bnews\b/i,
  /\barticle\b/i,
  /\bcommunity\b/i,
  /\bforum\b/i,
  /\bcareers?\b/i,
  /\bhelp\b/i,
  /\bsupport\b/i,
];

function scoreUrl(url: string): number {
  try {
    const parsedUrl = new URL(url);

    const path = parsedUrl.pathname.toLowerCase();

    let score = 0;

    if (path === "/pricing") {
      score += 100;
    }

    if (path === "/plans") {
      score += 80;
    }

    if (path.includes("/pricing")) {
      score += 60;
    }

    if (path.includes("/plans")) {
      score += 50;
    }

    if (path.includes("/blog")) {
      score -= 100;
    }

    if (path.includes("/changelog")) {
      score -= 100;
    }

    if (path.includes("/docs")) {
      score -= 100;
    }

    return score;
  } catch {
    return 0;
  }
}

function scoreLink(anchor: HTMLAnchorElement): number {
  const text = normalizeText(anchor.textContent ?? "");
  const href = normalizeText(anchor.href);

  const combined = `${text} ${href}`;

  let score = scoreUrl(href);

  // Strong pricing signals
  for (const pattern of STRONG_PRICING_PATTERNS) {
    if (pattern.test(text)) {
      score += 100;
    }

    if (pattern.test(href)) {
      score += 60;
    }
  }

  // Medium pricing signals
  for (const pattern of MEDIUM_PRICING_PATTERNS) {
    if (pattern.test(text)) {
      score += 50;
    }

    if (pattern.test(href)) {
      score += 30;
    }
  }

  // Weak pricing signals
  for (const pattern of WEAK_PRICING_PATTERNS) {
    if (pattern.test(text)) {
      score += 10;
    }

    if (pattern.test(href)) {
      score += 10;
    }
  }

  // Negative signals
  for (const pattern of NEGATIVE_PATTERNS) {
    if (pattern.test(combined)) {
      score -= 100;
    }
  }

  return score;
}

function findPricingLinks(): PricingLink[] {
  const currentOrigin = window.location.origin;

  const anchors = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("a[href]"),
  );

  const results: PricingLink[] = anchors
    .filter((anchor) => {
      try {
        return new URL(anchor.href).origin === currentOrigin;
      } catch {
        return false;
      }
    })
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
