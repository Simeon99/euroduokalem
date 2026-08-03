/**
 * Shared locale helpers for the API layer.
 *
 * These utilities keep language handling in one place so every route parses
 * `?lang=` the same way instead of re-declaring the `Lang` type and an
 * `isValidLang` guard in each file.
 */

export const LOCALES = ['en', 'sr', 'ru'] as const;

export type Lang = (typeof LOCALES)[number];

export const DEFAULT_LANG: Lang = 'en';

/** Fallback language used when a translation is missing for the requested one. */
export const FALLBACK_LANG: Lang = 'sr';

export function isValidLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Reads a query value (string | string[] | undefined) and returns a valid Lang. */
export function getLang(value: unknown): Lang {
  if (Array.isArray(value)) value = value[0];
  return isValidLang(value) ? value : DEFAULT_LANG;
}

/**
 * The plural forms of one noun, keyed by CLDR plural category.
 *
 * Serbian and Russian each need three forms for integers (1 sorta / 2 sorte /
 * 5 sorti), and they do not agree on which category to use: Serbian selects
 * `other` from five upward, Russian selects `many`. English fills every slot
 * with the same two words. All four keys exist in every locale file because
 * `public/locales/en.json` defines the `Translation` type.
 */
export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

/**
 * Picks the right form for `count`. `Intl.PluralRules` already encodes each
 * language's rules — including the awkward ones, like Serbian treating 11 as
 * `other` but 21 as `one` — so there is nothing here to get wrong by hand.
 */
export function plural(lang: Lang, count: number, forms: PluralForms): string {
  const category = new Intl.PluralRules(lang).select(count);
  return forms[category as keyof PluralForms] ?? forms.other;
}

/** Parses a comma-separated `?ids=1,2,3` query value into a list of numbers. */
export function parseIdList(value: unknown): number[] {
  if (typeof value !== 'string') return [];
  return value
    .split(',')
    .map((id) => parseInt(id, 10))
    .filter((id) => !isNaN(id));
}
