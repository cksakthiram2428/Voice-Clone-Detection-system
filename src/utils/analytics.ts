/**
 * Lightweight, privacy-respecting client analytics helper.
 * Strictly gated behind the user's cookie consent choice (`vxs_cookie_consent_v2`)
 * and keeps zero audio data or PII.
 */

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, string | number | boolean>;
  timestamp: string;
}

const CONSENT_KEY = 'vxs_cookie_consent_v2';
const BUFFER_KEY = 'vxs_analytics_queue_v1';
const MAX_BUFFERED_EVENTS = 50;

function hasTelemetryConsent(): boolean {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { telemetry?: boolean };
    return Boolean(parsed.telemetry);
  } catch {
    return false;
  }
}

export function trackEvent(
  name: string,
  properties?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || !hasTelemetryConsent()) return;

  const event: AnalyticsEvent = {
    name,
    properties,
    timestamp: new Date().toISOString()
  };

  try {
    const existingRaw = sessionStorage.getItem(BUFFER_KEY);
    const queue: AnalyticsEvent[] = existingRaw ? JSON.parse(existingRaw) : [];
    queue.push(event);
    sessionStorage.setItem(
      BUFFER_KEY,
      JSON.stringify(queue.slice(-MAX_BUFFERED_EVENTS))
    );
  } catch {
    // Fail silently if storage is unavailable
  }
}

export function getAnalyticsQueue(): AnalyticsEvent[] {
  try {
    const raw = sessionStorage.getItem(BUFFER_KEY);
    return raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}
