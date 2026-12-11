/**
 * GA4 events. `gtag` is loaded by the root layout; before it loads (or with
 * an ad blocker) this does nothing rather than throwing.
 *
 * Mark `generate_lead`, `qualified_lead` (a 20,000+ inquiry) and
 * `contact_click` as key events in GA4
 * (Admin → Events) so they count as conversions.
 */
type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

export function trackEvent(name: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === 'undefined') return;
  (window as GtagWindow).gtag?.('event', name, params);
}

/** A click on a direct contact channel: WhatsApp, Telegram or the phone link. */
export const trackContactClick = (method: 'whatsapp' | 'telegram' | 'phone', location: string) =>
  trackEvent('contact_click', { method, location });
