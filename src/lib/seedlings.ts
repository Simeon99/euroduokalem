/**
 * Seedling catalog reads.
 *
 * `seedlings.json` is the routing source of truth: every `url` here is a real
 * `/[lang]/seedlings/[seedling]` page. These helpers exist so the server pages
 * and the `/api/seedlings*` routes flatten the localized JSON exactly the same
 * way — the catalog is rendered on the server (so crawlers see the links) and
 * still refetched on the client when the language changes.
 */

import seedlingsData from '@/data/seedlings.json';
import type { Lang } from '@/lib/locale';

const seedlings = seedlingsData.seedlings;

export interface Seedling {
  id: number;
  name: string;
  description: string[];
  category: string;
  varieties: number;
  url: string;
  imageUrl: string[];
}

export interface SuggestedSeedling {
  id: number;
  name: string;
  description: string[];
  url: string;
  imageUrl: string;
}

/** Every routable seedling slug, in catalog order. */
export const SEEDLING_SLUGS = seedlings.map((item) => item.url);

export function isSeedlingSlug(value: string): boolean {
  return SEEDLING_SLUGS.includes(value);
}

/** The whole catalog, flattened to plain strings for the requested language. */
export function getSeedlings(lang: Lang): Seedling[] {
  return seedlings.map((item) => ({
    id: item.id,
    name: item.name[lang],
    description: item.description[lang],
    // `category` groups the catalog into the filter chips on /seedlings;
    // `varieties` is the same number the first description line spells out,
    // exposed as a number so the UI can sum and count without parsing copy.
    category: item.category,
    varieties: item.varieties,
    imageUrl: item.imageUrl,
    url: item.url,
  }));
}

/**
 * A single catalog entry. The detail page reads its `varieties` count from
 * here so the number in the hero is the same one the catalog card advertises.
 */
export function getSeedlingBySlug(lang: Lang, slug: string): Seedling | null {
  return getSeedlings(lang).find((item) => item.url === slug) ?? null;
}

/** The catalog entries with the given ids, flattened for the suggestion rail. */
export function getSuggestedSeedlings(lang: Lang, ids: number[]): SuggestedSeedling[] {
  return seedlings
    .filter((item) => ids.includes(item.id))
    .map((item) => ({
      id: item.id,
      name: item.name[lang],
      description: item.description[lang],
      imageUrl: item.imageUrl[1],
      url: item.url,
    }));
}

/**
 * Three sibling seedlings to link to from a detail page. Deterministic (a
 * rotation through the catalog rather than `Math.random`) so the server HTML
 * and the client render agree, and so every seedling is linked from some other
 * seedling instead of a random subset being reachable on any given crawl.
 */
export function getSuggestedFor(lang: Lang, slug: string, count = 3): SuggestedSeedling[] {
  const index = seedlings.findIndex((item) => item.url === slug);
  const start = index === -1 ? 0 : index;
  const ids: number[] = [];

  for (let step = 1; ids.length < count && step < seedlings.length; step++) {
    ids.push(seedlings[(start + step) % seedlings.length].id);
  }

  // `getSuggestedSeedlings` filters, so it returns catalog order; re-sort into
  // the rotation order the ids were picked in.
  const picked = getSuggestedSeedlings(lang, ids);
  return ids
    .map((id) => picked.find((item) => item.id === id))
    .filter((item): item is SuggestedSeedling => Boolean(item));
}
