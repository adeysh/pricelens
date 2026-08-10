import "./popup.css";

import type { PricingLink } from "../types/pricing";

const hostnameElement =
  document.querySelector<HTMLParagraphElement>("#hostname");

const statusElement = document.querySelector<HTMLParagraphElement>("#status");

const scanButton = document.querySelector<HTMLButtonElement>("#scanButton");

async function getCurrentTab(): Promise<chrome.tabs.Tab | undefined> {
  const tabs = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  return tabs[0];
}

async function initialize(): Promise<void> {
  const tab = await getCurrentTab();

  if (!tab?.url) {
    hostnameElement!.textContent = "Unknown";
    return;
  }

  try {
    const url = new URL(tab.url);

    hostnameElement!.textContent = url.hostname;
  } catch {
    hostnameElement!.textContent = "Unknown";
  }
}

async function findPricing(): Promise<void> {
  const tab = await getCurrentTab();

  if (!tab?.id) {
    statusElement!.textContent = "Could not find the current tab.";

    return;
  }

  statusElement!.textContent = "Looking for pricing...";

  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "FIND_PRICING_LINKS",
    });

    if (!response?.success) {
      statusElement!.textContent = "Could not scan this page.";

      return;
    }

    const links = response.links as PricingLink[];

    if (links.length === 0) {
      statusElement!.textContent = "No pricing page found.";
      return;
    }

    const bestLink = links[0];

    const sourceText =
      bestLink.source === "page-link"
        ? "Found on this page"
        : "Discovered automatically";

    statusElement!.innerHTML = `
      <strong>Potential pricing page</strong>
      <br />
      <span>${sourceText}</span>
      <br />
      <a
        href="${bestLink.url}"
        target="_blank"
        rel="noopener noreferrer"
      >
        ${bestLink.text}
      </a>
    `;
  } catch (error) {
    console.error("[PriceLens] Failed to scan page:", error);

    statusElement!.textContent =
      "Couldn't access this page. Try refreshing it.";
  }
}

scanButton?.addEventListener("click", findPricing);

initialize();
