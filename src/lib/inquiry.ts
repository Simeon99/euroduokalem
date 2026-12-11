/**
 * Qualifying fields shared by both inquiry forms (homepage contact and the
 * per-seedling modal) and by `/api/sendEmail`.
 *
 * A wholesale nursery needs two answers before anything else: where the
 * seedlings are going and roughly how many. Asking for them up front lets
 * every inquiry be prioritized the moment it arrives (A/B/C in the email
 * subject and in the Sheet) instead of after a round of back-and-forth.
 */

/** The six priority export markets, listed first in the country picker. */
export const TARGET_COUNTRIES = ['UZ', 'KZ', 'RU', 'BY', 'RO', 'UA'] as const;

/**
 * Everything else offered, in a fixed order (Serbia and the region first).
 * Not sorted at runtime: localized names sort differently on the server and
 * in each browser, which would make the rendered options disagree.
 */
export const OTHER_COUNTRIES = [
  'RS', 'BA', 'ME', 'MK', 'AL', 'HR', 'SI', 'BG', 'HU', 'GR', 'TR',
  'MD', 'GE', 'AM', 'AZ', 'KG', 'TJ', 'TM', 'PL', 'AT', 'DE', 'IT',
] as const;

/** Value for "a country not in the list". */
export const OTHER_COUNTRY = 'OTHER';

const ALL_COUNTRIES: readonly string[] = [...TARGET_COUNTRIES, ...OTHER_COUNTRIES, OTHER_COUNTRY];

export const QUANTITY_KEYS = ['lt10k', '10to20k', '20to50k', '50to100k', 'gt100k'] as const;
export type QuantityKey = (typeof QUANTITY_KEYS)[number];

export const isInquiryCountry = (v: unknown): v is string =>
  typeof v === 'string' && ALL_COUNTRIES.includes(v);

export const isQuantityKey = (v: unknown): v is QuantityKey =>
  typeof v === 'string' && (QUANTITY_KEYS as readonly string[]).includes(v);

/**
 * A = 20,000+ (the orders the business is built for), B = 10,000–20,000,
 * C = under 10,000. C is still received and answered, just later.
 */
export function inquiryPriority(q: QuantityKey): 'A' | 'B' | 'C' {
  if (q === 'lt10k') return 'C';
  if (q === '10to20k') return 'B';
  return 'A';
}

/**
 * Countries that border Serbia: the minimum order there is 5,000 seedlings.
 * Further away, orders are typically 30,000+ because freight rarely pays off
 * below that (management, December 2026). Also listed on the wholesale page.
 */
export const NEIGHBOR_COUNTRIES = ['HU', 'RO', 'BG', 'MK', 'ME', 'BA', 'HR'] as const;

/** Where small orders are normal: Serbia itself and its neighbours. */
const SMALL_ORDER_COUNTRIES: readonly string[] = ['RS', ...NEIGHBOR_COUNTRIES];

/**
 * True for a small order (under 20,000) to a country further away than
 * Serbia's neighbours, where orders are usually 30,000+. Not a block: the form
 * shows a note and the team's email flags it. "Other country" is unknown, so
 * it is never flagged.
 */
export function isBelowUsualForDistance(country: string, quantity: string): boolean {
  if (!country || country === OTHER_COUNTRY || SMALL_ORDER_COUNTRIES.includes(country)) return false;
  return quantity === 'lt10k' || quantity === '10to20k';
}

/** Intl locale for country names: the site's Serbian is Latin script. */
export const intlLocale = (lang: string) => (lang === 'sr' ? 'sr-Latn' : lang);

/** Localized country name for an ISO code; falls back to the code itself. */
export function countryName(code: string, lang: string): string {
  try {
    return new Intl.DisplayNames([intlLocale(lang)], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/**
 * True when the phone field holds nothing but a calling-code prefix ("+381 "),
 * i.e. the visitor has not typed a number. The prefix is prefilled, so an
 * untouched field is never literally empty.
 */
export const isPhonePrefixOnly = (phone: string) => /^\+?[\d\s-]{0,6}$/.test(phone.trim());
