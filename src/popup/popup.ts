import "./popup.css";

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

scanButton?.addEventListener("click", () => {
  statusElement!.textContent = "Pricing detection coming soon...";
});

initialize();
