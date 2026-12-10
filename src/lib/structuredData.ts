// Central Schema.org / JSON-LD builders and site constants.
// Keep the canonical host in ONE place so metadata, sitemap, and structured
// data never disagree. The site is served on the www host (see robots.txt +
// next-sitemap.config.js), so www is the single source of truth.

import type { Locale } from '@/app/[lang]/dictionaries';

export const SITE_URL = 'https://www.euroduokalem.com';

/** Verified NAP + social profiles (see Footer/Contact). */
export const ORG = {
  name: 'Euro Duo Kalem',
  legalName: 'Euro Duo Kalem',
  telephone: '+38163684953', // +381 63 684 953
  email: 'info@euroduokalem.com',
  logo: `${SITE_URL}/images/home/20y_EDK_final.png`,
  image: `${SITE_URL}/images/seo/thumbnail.jpg`,
  // Registry data from the company (Serbian Business Registers Agency).
  foundingDate: '2006-02-04',
  taxID: '104270136', // PIB
  registrationNumber: '20125900', // MB (matični broj)
  sameAs: [
    'https://www.instagram.com/euroduokalem/',
    'https://www.facebook.com/profile.php?id=61566524104473',
    'https://www.youtube.com/@Euroduokalem',
  ],
  address: {
    streetAddress: 'Lazarevac',
    addressLocality: 'Kruševac',
    addressRegion: 'Rasina District',
    addressCountry: 'RS',
  },
} as const;

const localeToOgLocale: Record<Locale, string> = {
  en: 'en_US',
  sr: 'sr_RS',
  ru: 'ru_RU',
};

export const ogLocale = (lang: Locale) => localeToOgLocale[lang] ?? 'en_US';

/**
 * Build the `alternates` block for a page path (without locale prefix, e.g.
 * "/about-us" or "" for the home page). Always uses absolute www URLs and
 * includes an x-default pointing at the English version.
 */
export function buildAlternates(lang: Locale, path: string) {
  const clean = path && !path.startsWith('/') ? `/${path}` : path;
  const url = (l: string) => `${SITE_URL}/${l}${clean}`;
  return {
    canonical: url(lang),
    languages: {
      en: url('en'),
      sr: url('sr'),
      ru: url('ru'),
      'x-default': url('en'),
    },
  };
}

/**
 * `buildAlternates` above assumes one path shared by every locale, which is
 * true for `/seedlings`, `/blog`, `/about-us` and the rest. A page with a
 * LOCALIZED slug — `/sr/kalkulator-sadnica` vs `/en/planting-calculator` —
 * cannot be expressed that way, so it passes the whole map instead.
 */
export function buildAlternatesFor(lang: Locale, paths: Record<Locale, string>) {
  const url = (l: Locale) => `${SITE_URL}/${l}${paths[l]}`;
  return {
    canonical: url(lang),
    languages: {
      en: url('en'),
      sr: url('sr'),
      ru: url('ru'),
      'x-default': url('en'),
    },
  };
}

type JsonLdObject = Record<string, unknown>;

export function organizationSchema(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: ORG.name,
    legalName: ORG.legalName,
    url: SITE_URL,
    logo: ORG.logo,
    image: ORG.image,
    email: ORG.email,
    telephone: ORG.telephone,
    foundingDate: ORG.foundingDate,
    taxID: ORG.taxID,
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'MB (Serbian company registration number)',
      value: ORG.registrationNumber,
    },
    sameAs: [...ORG.sameAs],
    address: {
      '@type': 'PostalAddress',
      streetAddress: ORG.address.streetAddress,
      addressLocality: ORG.address.addressLocality,
      addressRegion: ORG.address.addressRegion,
      addressCountry: ORG.address.addressCountry,
    },
    areaServed: 'Worldwide',
    knowsAbout: [
      'Fruit tree seedlings',
      'Grafted grapevines',
      'Rose seedlings',
      'Fruit nursery production',
    ],
  };
}

export function websiteSchema(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: ORG.name,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: ['en', 'sr', 'ru'],
  };
}

export function breadcrumbSchema(
  items: { name: string; url: string }[]
): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * A species page as an OfferCatalog from the organization.
 *
 * It used to be a `Product`, but Google only accepts a Product that carries
 * `offers`, `review` or `aggregateRating`, and this wholesale catalog has no
 * public per-unit price and no reviews to show — so every species page was
 * reported as an invalid Product snippet. Inventing a price or a rating to
 * satisfy it would be a structured-data violation; an OfferCatalog says what
 * is actually true: this company offers these seedlings, price on request.
 */
export function seedlingCatalogSchema(input: {
  name: string;
  description: string;
  image: string;
  url: string;
  category?: string;
}): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: input.name,
    description: input.description,
    image: input.image,
    url: input.url,
    ...(input.category ? { about: input.category } : {}),
    provider: { '@id': `${SITE_URL}/#organization` },
  };
}

export function blogPostingSchema(input: {
  headline: string;
  description: string;
  image: string;
  url: string;
  inLanguage: string;
}): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.headline,
    description: input.description,
    image: input.image,
    url: input.url,
    mainEntityOfPage: input.url,
    inLanguage: input.inLanguage,
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}
