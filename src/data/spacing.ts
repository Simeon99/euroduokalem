/**
 * PENDING AGRONOMIC REVIEW — all values must be confirmed by the
 * nursery before this page goes live.
 *
 * Planting distances for the planting-density calculator, covering every
 * variety in the catalog.
 *
 * ── Why this is not one number per variety ────────────────────────────────
 *
 * Planting distance is set by the ROOTSTOCK and the training system, not by
 * the cultivar. Fuji and Idared on M9 are both planted at roughly 3.5 × 0.9 m;
 * that same Fuji on a seedling rootstock needs 5 × 4 m. There is no published
 * "distance for Fuji" that means anything without naming the rootstock.
 *
 * What the literature does give per cultivar is a VIGOUR rating, which shifts
 * the in-row distance by roughly ±15%. So a variety's default spacing here is
 * derived:
 *
 *     rowSpacing   = option.rowSpacing                        (unchanged)
 *     inRowSpacing = option.inRowSpacing × VIGOR_FACTOR[vigor]
 *
 * Row spacing is deliberately NOT modified by vigour: row width is dictated by
 * the tractor and the sprayer, and growers do not re-space rows per cultivar.
 *
 * This keeps the review burden honest. Instead of confirming 342 invented
 * numbers, the nursery confirms ~40 rootstock baselines and 171 one-word
 * vigour ratings — each of which is a claim an agronomist can actually check.
 *
 * ── What lives here ───────────────────────────────────────────────────────
 *
 * Variety NAMES are not repeated in this file. They are read from
 * `apple.json` / `grapevineAndRoses.json` — the same source the catalog and the
 * detail pages use — so the calculator always offers exactly what the nursery
 * sells, in the visitor's language, and can never drift from the catalog.
 * This file holds only the agronomy: baselines, vigour, and the bounds.
 *
 * Every `source` is "" until the nursery fills it in.
 *
 * Rootstocks use their international trade designation (M9, MM106, Gisela 5)
 * or, for a generic seedling rootstock, the botanical name (Prunus mahaleb).
 * Both read the same in Serbian, English and Russian, which is why they are
 * plain strings rather than translated.
 */

/** Square meters in one hectare. */
export const M2_PER_HECTARE = 10_000;

/**
 * Spacing outside this range is almost certainly a typo — a decimal point in
 * the wrong place. The calculator warns and keeps calculating rather than
 * blocking: a grower with a genuinely unusual training system should not be
 * stopped by our idea of normal.
 */
export const SPACING_MIN_M = 0.3;
export const SPACING_MAX_M = 12;

/** What the area field starts at, in hectares. */
export const DEFAULT_AREA_HA = 1;

export type Vigor = 'low' | 'medium' | 'high';

/**
 * How much a cultivar's vigour moves the in-row distance off the baseline.
 * The baseline itself is calibrated for a medium-vigour cultivar, so `medium`
 * is exactly 1.
 */
export const VIGOR_FACTOR: Record<Vigor, number> = {
  low: 0.85,
  medium: 1,
  high: 1.15,
};

/**
 * One choice in the second select. For almost every species this is a
 * rootstock. For roses it is the rose type — a climbing rose and a mini rose
 * are not separated by a rootstock (both are budded on Rosa canina) but by
 * habit, and the difference is 1.5 m versus 0.3 m, far too large to express as
 * a vigour nudge.
 */
export type SpacingOption = {
  id: string;
  /** Locale-neutral: a trade designation, a botanical name, or a rose type. */
  name: string;
  rowSpacing: number;
  /** Baseline for a MEDIUM-vigour cultivar; `VIGOR_FACTOR` adjusts it. */
  inRowSpacing: number;
  source: string;
  /**
   * Only used when `axis` is 'type': the group name in
   * `grapevineAndRoses.json` whose varieties this option offers. Lets the
   * variety select show only the roses that are actually of the chosen type.
   */
  group?: string;
};

export type SpeciesSpacing = {
  /** Matches the `url` slug in `seedlings.json`. */
  slug: string;
  /**
   * What the second select means, so the UI can label it correctly:
   * 'rootstock' → "Podloga / Rootstock / Подвой"
   * 'type'      → "Tip / Type / Тип"  (roses)
   */
  axis: 'rootstock' | 'type';
  options: SpacingOption[];
  /**
   * Cultivar vigour, keyed by the ENGLISH cultivar name as written in
   * `apple.json` / `grapevineAndRoses.json`. Anything not listed falls back to
   * 'medium' — a missing entry degrades to the baseline rather than breaking.
   */
  vigor: Record<string, Vigor>;
};

export const SPECIES_SPACING: SpeciesSpacing[] = [
  {
    slug: 'apple',
    axis: 'rootstock',
    options: [
      { id: 'm9', name: 'M9', rowSpacing: 3.5, inRowSpacing: 0.9, source: '' },
      { id: 'm26', name: 'M26', rowSpacing: 4, inRowSpacing: 1.5, source: '' },
      { id: 'mm106', name: 'MM106', rowSpacing: 4.5, inRowSpacing: 2.5, source: '' },
      { id: 'antonovka', name: 'Antonovka', rowSpacing: 5, inRowSpacing: 4, source: '' },
    ],
    vigor: {
      Ajdared: 'high',
      Breburn: 'medium',
      Fuji: 'high',
      Gala: 'medium',
      Gloster: 'high',
      'Granny Smith': 'high',
      Jonagold: 'high',
      'Red Spur Delicious': 'low',
      'Summer red': 'medium',
      'Top Red': 'medium',
      'Golden Delicious': 'medium',
    },
  },
  {
    slug: 'columnar-apple',
    axis: 'rootstock',
    options: [
      { id: 'm9', name: 'M9', rowSpacing: 3, inRowSpacing: 0.5, source: '' },
      { id: 'm26', name: 'M26', rowSpacing: 3.5, inRowSpacing: 0.6, source: '' },
    ],
    // Columnar apples are compact by definition — that is the whole point of
    // the type — so none of them carries a vigour premium.
    vigor: {
      Đerdan: 'low',
      'Kraljica Čardaša': 'low',
      'Rumeno vreteno': 'low',
      Smaragd: 'low',
      Vesna: 'low',
    },
  },
  {
    slug: 'pear',
    axis: 'rootstock',
    options: [
      { id: 'quince-a', name: 'Quince A', rowSpacing: 3.5, inRowSpacing: 1.2, source: '' },
      { id: 'ba29', name: 'BA29', rowSpacing: 4, inRowSpacing: 2, source: '' },
      { id: 'seedling', name: 'Pyrus communis', rowSpacing: 5, inRowSpacing: 3.5, source: '' },
    ],
    vigor: {
      'Abate Fetel': 'high',
      'Beurre Hardy': 'high',
      'Bosc Pear': 'high',
      Butira: 'medium',
      'June Beauty': 'medium',
      Kaludjerka: 'high',
      Conference: 'medium',
      'Santa Maria': 'medium',
      Starkrimson: 'medium',
      Williams: 'medium',
    },
  },
  {
    slug: 'plum',
    axis: 'rootstock',
    options: [
      { id: 'st-julien-a', name: 'St. Julien A', rowSpacing: 4, inRowSpacing: 2.5, source: '' },
      { id: 'wavit', name: 'Wavit', rowSpacing: 4.5, inRowSpacing: 3, source: '' },
      { id: 'myrobalan', name: 'Prunus cerasifera', rowSpacing: 5, inRowSpacing: 4, source: '' },
    ],
    vigor: {
      'Čačanska lepotica': 'medium',
      'Čačanska najbolja': 'high',
      'Čačanska rana': 'medium',
      'Čačanska rodna': 'low',
      'Grosse Di Felicio': 'medium',
      President: 'high',
      Stanley: 'medium',
    },
  },
  {
    slug: 'sweet-cherry',
    axis: 'rootstock',
    options: [
      { id: 'gisela-5', name: 'Gisela 5', rowSpacing: 4, inRowSpacing: 2, source: '' },
      { id: 'gisela-6', name: 'Gisela 6', rowSpacing: 4.5, inRowSpacing: 2.5, source: '' },
      { id: 'colt', name: 'Colt', rowSpacing: 5, inRowSpacing: 3.5, source: '' },
      { id: 'mazzard', name: 'Prunus avium', rowSpacing: 6, inRowSpacing: 5, source: '' },
    ],
    vigor: {
      Bing: 'high',
      'Bigarreau Burlat': 'high',
      'Early Lyons (Lionska Rana)': 'high',
      Ferrovia: 'high',
      'Grosse Germersdorfer': 'high',
      Hedelfingen: 'high',
      Kordia: 'medium',
      Regina: 'medium',
      Sunburst: 'medium',
      Summit: 'medium',
      'Starking Hardy Giant': 'high',
    },
  },
  {
    slug: 'sour-cherry',
    axis: 'rootstock',
    options: [
      { id: 'gisela-5', name: 'Gisela 5', rowSpacing: 4, inRowSpacing: 2, source: '' },
      { id: 'gisela-6', name: 'Gisela 6', rowSpacing: 4.5, inRowSpacing: 2.5, source: '' },
      { id: 'mahaleb', name: 'Prunus mahaleb', rowSpacing: 4.5, inRowSpacing: 3, source: '' },
    ],
    vigor: {
      'Heimann’s Processing Cherry': 'medium',
      'Kelleris 14': 'medium',
      'Kelleris 16': 'medium',
      Montmorency: 'high',
      // Oblačinska is a small bush cherry and is routinely planted far denser
      // than the rest of the group.
      Oblačinska: 'low',
      Šumadinka: 'medium',
    },
  },
  {
    slug: 'apricot',
    axis: 'rootstock',
    options: [
      { id: 'st-julien-a', name: 'St. Julien A', rowSpacing: 4.5, inRowSpacing: 3, source: '' },
      { id: 'myrobalan', name: 'Prunus cerasifera', rowSpacing: 5, inRowSpacing: 4, source: '' },
    ],
    vigor: {
      'Hungary Best': 'high',
      'Kečkemetska ruža': 'medium',
      'New Jersey 19': 'medium',
      'Novosadska rodna': 'medium',
      'NS 4': 'medium',
      'NS 6': 'medium',
      'NS Kasnocvetna': 'medium',
      Rocsana: 'medium',
    },
  },
  {
    slug: 'peach',
    axis: 'rootstock',
    options: [
      { id: 'seedling', name: 'Prunus persica', rowSpacing: 4.5, inRowSpacing: 3.5, source: '' },
      { id: 'st-julien-a', name: 'St. Julien A', rowSpacing: 4, inRowSpacing: 3, source: '' },
    ],
    vigor: {
      Dixired: 'medium',
      'Early Redhaven': 'medium',
      Fayette: 'high',
      Flavorcrest: 'medium',
      'J. H. Hale': 'high',
      Redhaven: 'medium',
      'Red Top': 'medium',
      Springcrest: 'low',
      Suncrest: 'high',
    },
  },
  {
    slug: 'nectarine',
    axis: 'rootstock',
    options: [
      { id: 'seedling', name: 'Prunus persica', rowSpacing: 4.5, inRowSpacing: 3.5, source: '' },
      { id: 'st-julien-a', name: 'St. Julien A', rowSpacing: 4, inRowSpacing: 3, source: '' },
    ],
    vigor: {
      'Caldesi 2020': 'medium',
      Fantasia: 'high',
      Flavortop: 'medium',
      Independence: 'medium',
      'Nectared 4': 'medium',
      'Stark Redgold': 'medium',
    },
  },
  {
    slug: 'quince',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Cydonia oblonga', rowSpacing: 4, inRowSpacing: 3, source: '' },
    ],
    vigor: { Champion: 'medium', Leskovačka: 'high', Vranjska: 'high' },
  },
  {
    slug: 'medlar',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Mespilus germanica', rowSpacing: 4.5, inRowSpacing: 4, source: '' },
    ],
    vigor: { Domaća: 'medium', Royal: 'medium' },
  },
  {
    slug: 'hazelnut',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Corylus avellana', rowSpacing: 4.5, inRowSpacing: 3.5, source: '' },
    ],
    vigor: {
      Cosfort: 'medium',
      'Hall’s Giant': 'high',
      'Istarski dugi': 'medium',
      'Istarski okrugli': 'medium',
      'Ludolphs Zellernus': 'medium',
      'Römische Zellernus': 'medium',
      'Tonda Gentile Romana': 'medium',
      'Tonda Gentile delle Langhe': 'medium',
    },
  },
  {
    slug: 'walnut',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Juglans regia', rowSpacing: 8, inRowSpacing: 8, source: '' },
    ],
    vigor: {
      Champion: 'medium',
      Chandler: 'medium',
      'Geinsehem 139': 'high',
      'Junglans regia - local': 'high',
      Lara: 'medium',
      Mire: 'medium',
      'Novosadski kasni': 'high',
      Rasna: 'medium',
      Šejnovo: 'high',
    },
  },
  {
    slug: 'grapevine',
    axis: 'rootstock',
    options: [
      { id: 'so4', name: 'SO4', rowSpacing: 2.8, inRowSpacing: 1, source: '' },
      { id: 'kober-5bb', name: 'Kober 5BB', rowSpacing: 3, inRowSpacing: 1.1, source: '' },
      { id: 'richter-110', name: 'Richter 110', rowSpacing: 3, inRowSpacing: 1.2, source: '' },
    ],
    // Table grapes carry more wood and are trained wider than wine grapes.
    vigor: {
      'Afus Ali': 'high',
      Moldava: 'high',
      Victoria: 'high',
      Ribier: 'high',
      Cardinal: 'high',
      'Muscat Italy': 'high',
      'Michele Parlieri': 'high',
      'Muscat de Hambourg': 'medium',
      // Listed twice in `grapevineAndRoses.json` with two different
      // capitalisations — once under table grapes, once under the
      // autochthonous group. Both spellings are keyed so neither silently
      // falls back to the baseline.
      'Beogradska Besemena': 'medium',
      'Beogradska besemena': 'medium',
    },
  },
  {
    slug: 'raspberry',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Rubus idaeus', rowSpacing: 2.8, inRowSpacing: 0.4, source: '' },
    ],
    vigor: { Meeker: 'medium', Willamette: 'medium' },
  },
  {
    slug: 'blackberry',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Rubus fruticosus', rowSpacing: 3, inRowSpacing: 1.5, source: '' },
    ],
    vigor: {
      'Čačanska bestrna': 'high',
      'Loch Ness': 'medium',
      Thornfree: 'high',
      'Triple Crown': 'high',
    },
  },
  {
    slug: 'currant',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Ribes rubrum', rowSpacing: 3, inRowSpacing: 0.8, source: '' },
    ],
    vigor: {
      'Beli Biser - White Pearl': 'medium',
      'Jonkheer van Tets': 'medium',
      Rolan: 'medium',
      Rovada: 'high',
      Triton: 'high',
      Titana: 'high',
    },
  },
  {
    slug: 'gooseberry',
    axis: 'rootstock',
    options: [
      { id: 'own', name: 'Ribes uva-crispa', rowSpacing: 3, inRowSpacing: 1, source: '' },
    ],
    vigor: {
      Achilles: 'medium',
      'Hinnonmäki Grün': 'medium',
      'Hinnonmäki Gul': 'medium',
      'Hinnonmäki Röd': 'medium',
      Invicta: 'high',
      'Whinham’s Industry': 'high',
    },
  },
  {
    slug: 'roses',
    axis: 'type',
    // Roses are the one species where the second select is not a rootstock —
    // they are all budded on Rosa canina. What separates a mini rose from a
    // climbing rose is habit, and 0.3 m versus 1.2 m is far too big a gap to
    // express as a vigour nudge. Each option names the group in
    // `grapevineAndRoses.json` it draws its varieties from.
    options: [
      {
        id: 'hybrid-tea',
        name: 'Hybrid Tea',
        group: 'Hybrid Tea Roses',
        rowSpacing: 0.8,
        inRowSpacing: 0.4,
        source: '',
      },
      {
        id: 'climbing',
        name: 'Climbing',
        group: 'Climbing Roses',
        rowSpacing: 1.5,
        inRowSpacing: 1.2,
        source: '',
      },
      {
        id: 'mini',
        name: 'Mini',
        group: 'Mini Roses',
        rowSpacing: 0.5,
        inRowSpacing: 0.3,
        source: '',
      },
      {
        id: 'polyantha',
        name: 'Polyantha',
        group: 'Polyantha Roses',
        rowSpacing: 0.8,
        inRowSpacing: 0.4,
        source: '',
      },
    ],
    vigor: {},
  },
];

/** The species the calculator offers, in catalog order. */
export const SPACING_SLUGS = SPECIES_SPACING.map((s) => s.slug);

export function getSpeciesSpacing(slug: string): SpeciesSpacing | null {
  return SPECIES_SPACING.find((s) => s.slug === slug) ?? null;
}

/** Vigour for a cultivar, defaulting to the baseline when unrated. */
export function getVigor(species: SpeciesSpacing, varietyNameEn: string): Vigor {
  return species.vigor[varietyNameEn] ?? 'medium';
}

/**
 * The default spacing for one cultivar on one rootstock. Rounded to 0.1 m —
 * the precision a grower actually marks out in the field, and enough to keep
 * `0.9 × 1.15` from surfacing as 1.0349999999999999.
 */
export function defaultSpacingFor(
  option: SpacingOption,
  vigor: Vigor
): { rowSpacing: number; inRowSpacing: number } {
  return {
    rowSpacing: option.rowSpacing,
    inRowSpacing: Math.round(option.inRowSpacing * VIGOR_FACTOR[vigor] * 10) / 10,
  };
}
