/**
 * The wholesale & export page's routing.
 *
 * Like the planting calculator, this page has a different slug in each
 * language, so the slugs live in JSON that the app, the middleware and
 * `next-sitemap.config.js` all read. Renaming a slug means renaming its route
 * folder under `src/app/[lang]/` too.
 */

import wholesaleSlugs from '@/data/wholesaleSlugs.json';
import { LOCALES, type Lang } from '@/lib/locale';

export const WHOLESALE_SLUGS = wholesaleSlugs as Record<Lang, string>;

/** Locale-less paths, for links, hreflang and the sitemap. */
export const WHOLESALE_PATHS: Record<Lang, string> = LOCALES.reduce(
  (acc, lang) => {
    acc[lang] = `/${WHOLESALE_SLUGS[lang]}`;
    return acc;
  },
  {} as Record<Lang, string>
);

/**
 * The fruits whose rootstocks the page lists, in display order. Each is also
 * a catalog slug, so the row links to that fruit's page. The rootstock names
 * themselves are in the dictionary (`wholesale.rootstocks.rows`), because some
 * of them ("own roots", "mahaleb") are translated.
 */
export const ROOTSTOCK_FRUITS = ['apple', 'pear', 'sweet-cherry', 'sour-cherry'] as const;

/** Serbia's neighbours, for the "which countries?" box on the 5,000 minimum. */
export { NEIGHBOR_COUNTRIES } from '@/lib/inquiry';
