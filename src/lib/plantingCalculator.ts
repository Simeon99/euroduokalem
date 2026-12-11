/**
 * The planting-density calculator's data joins and arithmetic.
 *
 * Kept out of the client component so the route can build its option lists on
 * the server (the species and variety names are in the initial HTML, which is
 * the same reason the catalog was moved server-side) and so the arithmetic can
 * be reasoned about without a browser.
 *
 * Variety names are NOT duplicated here. They come from `apple.json` /
 * `grapevineAndRoses.json` through `@/lib/seedlingDetail`, the same source the
 * catalog and the detail pages read, so the calculator always offers exactly
 * what the nursery sells and can never drift from the catalog. `spacing.ts`
 * supplies only the agronomy.
 */

import {
  M2_PER_HECTARE,
  SPACING_MAX_M,
  SPACING_MIN_M,
  SPECIES_SPACING,
  defaultSpacingFor,
  getVigor,
  type SpacingOption,
  type SpeciesSpacing,
  type Vigor,
} from '@/data/spacing';
import calculatorSlugs from '@/data/calculatorSlugs.json';
import { LOCALES, isValidLang, type Lang } from '@/lib/locale';
import {
  getFruitDetail,
  getGrapevineRosesDetail,
  isGrapevineOrRoses,
} from '@/lib/seedlingDetail';
import { getSeedlingBySlug } from '@/lib/seedlings';
import { translateBlogRouteSlug } from '@/lib/blogPosts';
import { WHOLESALE_SLUGS } from '@/lib/wholesale';

/* ─── Routing ──────────────────────────────────────────────────────────── */

/**
 * The page's slug in each language.
 *
 * Read from JSON rather than declared here because `next-sitemap.config.js` is
 * CommonJS and cannot import this module — it reads the same file, the way it
 * already reads `seedlings.json`, so the sitemap can never advertise a slug the
 * app does not serve.
 *
 * The one copy that JSON cannot own is the route folder names: App Router
 * folders are literal strings, so `src/app/[lang]/kalkulator-sadnica/` has to
 * spell it out. Renaming a slug means renaming its folder too — the build
 * fails loudly if you forget, because `generateStaticParams` would prerender a
 * path the router has no folder for.
 */
export const CALCULATOR_SLUGS = calculatorSlugs as Record<Lang, string>;

/** Locale-prefixed paths, for hreflang and the sitemap. */
export const CALCULATOR_PATHS: Record<Lang, string> = LOCALES.reduce(
  (acc, lang) => {
    acc[lang] = `/${CALCULATOR_SLUGS[lang]}`;
    return acc;
  },
  {} as Record<Lang, string>
);

/**
 * Every page whose slug differs per language, as one slug map per page: the
 * calculator and the wholesale & export page.
 */
const LOCALIZED_PAGE_SLUGS: Record<Lang, string>[] = [CALCULATOR_SLUGS, WHOLESALE_SLUGS];

/**
 * Rewrites a path into another language.
 *
 * The language switcher used to do this by swapping the locale segment and
 * keeping the rest, which is correct for every page whose slug is the same in
 * all three languages — that was every page until this one. On the calculator
 * it produced `/sr/planting-calculator`, a URL that deliberately 404s, so
 * switching language stranded the visitor.
 *
 * Slugs are translated by looking the segment up in the set of ALL calculator
 * slugs, so it works no matter which language you are switching from.
 *
 * Blog posts have the same problem — each locale has its own translated
 * slug — so this also rewrites `/blog/[slug]` via `translateBlogRouteSlug`.
 * This function has outgrown its "calculator" name; it is the one place the
 * language switcher rewrites ANY per-locale-slug path.
 */
export function switchLocalePath(pathname: string, to: Lang): string {
  const parts = (pathname || '/').split('/');

  if (isValidLang(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);

  const page = parts[2]
    ? LOCALIZED_PAGE_SLUGS.find((slugs) => Object.values(slugs).includes(parts[2]))
    : undefined;
  if (page) parts[2] = page[to];

  if (parts[2] === 'blog' && parts[3]) {
    const translated = translateBlogRouteSlug(parts[3], to);
    if (translated) parts[3] = translated;
  }

  return parts.join('/') || `/${to}`;
}

/* ─── Option lists ─────────────────────────────────────────────────────── */

export interface VarietyOption {
  id: string;
  /** Shown to the visitor, in their language. */
  name: string;
  /** Vigour resolved from `spacing.ts` at build time. */
  vigor: Vigor;
  /**
   * Which option group this variety belongs to, for the species whose second
   * select filters the variety list (roses). `undefined` means "shown for
   * every option".
   */
  groupIndex?: number;
}

export interface CalculatorSpecies {
  slug: string;
  /** Localized species name, from the catalog. */
  name: string;
  axis: SpeciesSpacing['axis'];
  options: SpacingOption[];
  varieties: VarietyOption[];
}

/**
 * Variety names in the requested language paired with their English name.
 *
 * The vigour table in `spacing.ts` is keyed by the English cultivar name, but
 * the visitor must see their own language — so both lists are read and joined
 * by index. Index alignment holds because every species has the same number of
 * varieties in all three locale blocks of `apple.json`; a variety that ever
 * falls out of alignment resolves to 'medium' rather than throwing.
 */
function varietiesFor(lang: Lang, species: SpeciesSpacing): VarietyOption[] {
  if (isGrapevineOrRoses(species.slug)) {
    const localized = getGrapevineRosesDetail(lang, species.slug);
    const english = getGrapevineRosesDetail('en', species.slug);
    if (!localized || !english) return [];

    // Roses' option groups name an English group from the dataset; resolve
    // each to its index so the localized list can be filtered without
    // comparing translated strings.
    const groupIndexFor = (name?: string) =>
      name === undefined
        ? undefined
        : english.subvarietys.findIndex((g) => g.name === name);

    const optionGroupIndexes = species.options.map((o) => groupIndexFor(o.group));

    return localized.subvarietys.flatMap((group, groupIdx) =>
      (group.subvarietys ?? []).map((variety, varietyIdx) => {
        const nameEn =
          english.subvarietys[groupIdx]?.subvarietys?.[varietyIdx]?.name ??
          variety.name;
        return {
          id: `${groupIdx}-${varietyIdx}`,
          name: variety.name,
          vigor: getVigor(species, nameEn),
          // Only tag a group when some option actually filters on it;
          // otherwise every variety stays visible for every option.
          groupIndex: optionGroupIndexes.includes(groupIdx) ? groupIdx : undefined,
        };
      })
    );
  }

  const localized = getFruitDetail(lang, species.slug);
  const english = getFruitDetail('en', species.slug);
  if (!localized || !english) return [];

  return localized.subvarietys.map((variety, i) => ({
    id: String(i),
    name: variety.subvariety,
    vigor: getVigor(species, english.subvarietys[i]?.subvariety ?? variety.subvariety),
  }));
}

/** Every species the calculator offers, in catalog order, localized. */
export function getCalculatorSpecies(lang: Lang): CalculatorSpecies[] {
  return SPECIES_SPACING.map((species) => ({
    slug: species.slug,
    name: getSeedlingBySlug(lang, species.slug)?.name ?? species.slug,
    axis: species.axis,
    options: species.options,
    varieties: varietiesFor(lang, species),
  })).filter((species) => species.varieties.length > 0);
}

/**
 * The varieties selectable for one option. Only roses narrow the list — a
 * climbing rose is not available as a mini rose — so everything else returns
 * the full list untouched.
 */
export function varietiesForOption(
  species: CalculatorSpecies,
  optionIndex: number
): VarietyOption[] {
  if (species.axis !== 'type') return species.varieties;
  const group = species.options[optionIndex]?.group;
  if (group === undefined) return species.varieties;
  return species.varieties.filter((v) => v.groupIndex === optionIndex);
}

/** The recommended spacing for a species/option/variety combination. */
export function recommendedSpacing(
  option: SpacingOption,
  variety: VarietyOption | undefined
): { rowSpacing: number; inRowSpacing: number } {
  return defaultSpacingFor(option, variety?.vigor ?? 'medium');
}

/* ─── Validation ───────────────────────────────────────────────────────── */

/** Dictionary keys under `calculator.errors`. */
export type FieldError = 'required' | 'notNumber' | 'notPositive';
/** Dictionary keys under `calculator.warnings`. */
export type SpacingWarning = 'belowMin' | 'aboveMax';

/**
 * Parses a raw input string. Returns the number, or which error to show.
 *
 * `Number('')` is 0 and `Number(' ')` is 0, so the empty check has to come
 * first or a blank field would read as a valid zero.
 */
export function parseNumeric(raw: string): { value: number } | { error: FieldError } {
  const trimmed = raw.trim();
  if (trimmed === '') return { error: 'required' };

  // Growers type "3,5" as readily as "3.5" in all three of these locales.
  const value = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(value)) return { error: 'notNumber' };
  if (value <= 0) return { error: 'notPositive' };
  return { value };
}

/**
 * Spacing outside 0.3–12 m is almost certainly a misplaced decimal point, but
 * it is a warning rather than a block: a grower with an unusual training
 * system should not be stopped by our idea of normal, and the results stay
 * computed from what they actually typed so the numbers always match the
 * inputs.
 */
export function spacingWarning(value: number): SpacingWarning | null {
  if (value < SPACING_MIN_M) return 'belowMin';
  if (value > SPACING_MAX_M) return 'aboveMax';
  return null;
}

/* ─── Calculation ──────────────────────────────────────────────────────── */

export type AreaUnit = 'ha' | 'm2';

export interface CalculationInput {
  area: number;
  unit: AreaUnit;
  rowSpacing: number;
  inRowSpacing: number;
}

export interface CalculationResult {
  areaM2: number;
  plants: number;
  plantsPerHectare: number;
  rows: number;
  plantsPerRow: number;
}

export function calculate({
  area,
  unit,
  rowSpacing,
  inRowSpacing,
}: CalculationInput): CalculationResult {
  const areaM2 = unit === 'ha' ? area * M2_PER_HECTARE : area;
  const perPlant = rowSpacing * inRowSpacing;

  const plants = Math.floor(areaM2 / perPlant);
  const plantsPerHectare = Math.floor(M2_PER_HECTARE / perPlant);

  // `plants` above is a pure density figure — area divided by the area one
  // plant occupies. Rows and plants-per-row are a different question: they
  // describe a layout, and a layout needs a plot shape. A square plot is the
  // only assumption available without asking for plot dimensions, and it is
  // stated in the disclaimer under the results.
  //
  // Because whole rows and whole plants have to fit, rows × plantsPerRow comes
  // out slightly below `plants`. That gap is real — it is the space lost to
  // partial rows — not a rounding bug.
  const side = Math.sqrt(areaM2);
  const rows = Math.floor(side / rowSpacing);
  const plantsPerRow = Math.floor(side / inRowSpacing);

  return { areaM2, plants, plantsPerHectare, rows, plantsPerRow };
}
