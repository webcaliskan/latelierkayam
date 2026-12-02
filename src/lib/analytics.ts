import type { Analytics } from "firebase/analytics";
import { getFirebaseApp } from "./firebase";

const CONSENT_KEY = "kayam-analytics-consent";

export type Consent = "granted" | "denied";

export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(CONSENT_KEY);
  return value === "granted" || value === "denied" ? value : null;
}

export function setConsent(value: Consent | null) {
  if (value) window.localStorage.setItem(CONSENT_KEY, value);
  else window.localStorage.removeItem(CONSENT_KEY);
  if (value === "granted") {
    void loadAnalytics().then(async (analytics) => {
      if (!analytics) return;
      const { setAnalyticsCollectionEnabled } = await import("firebase/analytics");
      await setAnalyticsCollectionEnabled(analytics, true);
    });
    return;
  }
  if (analyticsPromise) {
    void analyticsPromise.then(async (analytics) => {
      if (!analytics) return;
      const { setAnalyticsCollectionEnabled } = await import("firebase/analytics");
      await setAnalyticsCollectionEnabled(analytics, false);
    });
  }
}

let analyticsPromise: Promise<Analytics | null> | null = null;

function loadAnalytics(): Promise<Analytics | null> {
  analyticsPromise ??= (async () => {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    if (!(await isSupported())) return null;
    return getAnalytics(getFirebaseApp());
  })().catch(() => null);
  return analyticsPromise;
}

export function initAnalyticsIfConsented() {
  if (getConsent() === "granted") void loadAnalytics();
}

export async function track(event: string, params?: Record<string, string | number | boolean>) {
  if (getConsent() !== "granted") return;
  const analytics = await loadAnalytics();
  if (!analytics) return;
  const { logEvent } = await import("firebase/analytics");
  logEvent(analytics, event, params);
}
