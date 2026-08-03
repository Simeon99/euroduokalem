/**
 * Detail-page reads for a single seedling.
 *
 * `apple.json` holds the 17 fruit species and `grapevineAndRoses.json` the two
 * vine/rose pages. Unlike the catalog, these two are keyed `[lang][slug]`
 * rather than carrying localized fields, so a lookup is a language pick
 * followed by a slug pick.
 *
 * The server page calls these so the heading, the first variety's photo and
 * its copy are in the initial HTML. They used to arrive from a `fetch` inside
 * a client component, which meant the page painted empty and then filled in.
 */

import fruitsData from '@/data/apple.json';
import grapevineRosesData from '@/data/grapevineAndRoses.json';
import { FALLBACK_LANG, type Lang } from '@/lib/locale';

export interface Characteristic {
  title: string;
  text: string;
}

export interface Subvariety {
  subvariety: string;
  about: string;
  main?: string[];
  characteristics?: Characteristic[];
  url?: string;
  suggested?: number[];
}

export interface FruitData {
  title: string;
  subvarietys: Subvariety[];
}

export interface SubSubvarietyRoseGrapevine {
  name: string;
  url: string;
}

export interface SubvarietyRoseGrapevine {
  name: string;
  about: string;
  subvarietys: SubSubvarietyRoseGrapevine[];
  suggested?: number[];
}

export interface FruitDataRoseGrapevine {
  title: string;
  subvarietys: SubvarietyRoseGrapevine[];
}

type Dataset = Record<string, Record<string, unknown>>;

const fruits = fruitsData as unknown as Dataset;
const grapevineRoses = grapevineRosesData as unknown as Dataset;

/** The slugs served from `grapevineAndRoses.json` rather than `apple.json`. */
export const GRAPEVINE_ROSES_SLUGS = ['grapevine', 'roses'];

export function isGrapevineOrRoses(slug: string): boolean {
  return GRAPEVINE_ROSES_SLUGS.includes(slug);
}

function lookup<T>(dataset: Dataset, lang: Lang, slug: string): T | null {
  const entry = dataset[lang]?.[slug] ?? dataset[FALLBACK_LANG]?.[slug];
  return (entry as T | undefined) ?? null;
}

export function getFruitDetail(lang: Lang, slug: string): FruitData | null {
  return lookup<FruitData>(fruits, lang, slug);
}

export function getGrapevineRosesDetail(
  lang: Lang,
  slug: string
): FruitDataRoseGrapevine | null {
  return lookup<FruitDataRoseGrapevine>(grapevineRoses, lang, slug);
}
