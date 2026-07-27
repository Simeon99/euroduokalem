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

/** Parses a comma-separated `?ids=1,2,3` query value into a list of numbers. */
export function parseIdList(value: unknown): number[] {
  if (typeof value !== 'string') return [];
  return value
    .split(',')
    .map((id) => parseInt(id, 10))
    .filter((id) => !isNaN(id));
}
