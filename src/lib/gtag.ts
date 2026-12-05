declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initializedTagId = "";

export function initGoogleTag(tagId?: string): void {
  const cleanId = tagId?.trim();
  if (!cleanId || typeof document === "undefined") return;
  if (initializedTagId === cleanId) return;

  if (!/^(G|AW|GT)-[A-Z0-9]+$/i.test(cleanId)) return;

  initializedTagId = cleanId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", cleanId);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanId)}`;
  document.head.appendChild(script);
}

export function sendGoogleTagEvent(eventName: string, params?: Record<string, unknown>): void {
  if (typeof window !== "undefined" && typeof window.gtag === "function" && initializedTagId) {
    window.gtag("event", eventName, params);
  }
}
