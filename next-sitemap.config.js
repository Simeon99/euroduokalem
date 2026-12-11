/* eslint-disable @typescript-eslint/no-require-imports */
// `seedlings.json` is what the catalog and the router actually use, so its
// `url` values ARE the set of /seedlings/* routes. Deriving the sitemap from
// anything else drifts: this used to read apple.json's keys, which omitted
// `grapevine` and `roses` and left those 6 URLs out of the sitemap entirely.
const seedlingsData = require('./src/data/seedlings.json');

// Import blog posts JSON
const blogPostsData = require('./src/data/blogPosts.json');

// The planting calculator is the one page whose slug differs per locale, so it
// cannot go through `localizedEntries` below. Read from the same JSON that
// `src/lib/plantingCalculator.ts` reads, so the sitemap can never advertise a
// slug the app does not serve.
const calculatorSlugs = require('./src/data/calculatorSlugs.json');
// Same for the wholesale & export page (src/lib/wholesale.ts).
const wholesaleSlugs = require('./src/data/wholesaleSlugs.json');
/* eslint-enable @typescript-eslint/no-require-imports */

/** @type {import('next-sitemap').IConfig} */

// Base site URL (www is the canonical host — keep in sync with
// src/lib/structuredData.ts SITE_URL, robots.txt, and page metadata).
const ORIGIN = 'https://www.euroduokalem.com';

// Supported locales
const LOCALES = ['en', 'sr', 'ru'];

// Every routable seedling slug, in catalog order.
const SEEDLING_SLUGS = (seedlingsData.seedlings ?? []).map((s) => s.url);

// Helper: build correct per-path hreflang alternates (one URL per locale plus
// an x-default) for a locale-LESS path such as '' (home), '/seedlings', or
// '/blog/2'. Every localized URL in the sitemap advertises the full set.
const buildAlternateRefs = (path) => {
  const clean = path === '' || path.startsWith('/') ? path : `/${path}`;
  // hrefIsAbsolute: our href is already a full URL — without this flag
  // next-sitemap resolves it against the entry's loc and every alternate
  // collapses onto the same (loc) URL.
  const refs = LOCALES.map((lng) => ({
    href: `${ORIGIN}/${lng}${clean}`,
    hreflang: lng,
    hrefIsAbsolute: true,
  }));
  refs.push({ href: `${ORIGIN}/en${clean}`, hreflang: 'x-default', hrefIsAbsolute: true });
  return refs;
};

// Same as `buildAlternateRefs`, but for a page whose PATH differs per locale
// (the planting calculator). `paths` is { en, sr, ru } -> locale-less path.
const buildAlternateRefsFor = (paths) => {
  const refs = LOCALES.map((lng) => ({
    href: `${ORIGIN}/${lng}${paths[lng]}`,
    hreflang: lng,
    hrefIsAbsolute: true,
  }));
  refs.push({ href: `${ORIGIN}/en${paths.en}`, hreflang: 'x-default', hrefIsAbsolute: true });
  return refs;
};

// Helper: emit one entry per locale for a page with per-locale slugs.
const localizedSlugEntries = (paths, priority) =>
  LOCALES.map((lng) => ({
    loc: `${ORIGIN}/${lng}${paths[lng]}`,
    changefreq: 'monthly',
    priority,
    alternateRefs: buildAlternateRefsFor(paths),
  }));

// Helper: emit one sitemap entry per locale for a locale-less path.
const localizedEntries = (path, priority) =>
  LOCALES.map((lng) => ({
    loc: `${ORIGIN}/${lng}${path}`,
    changefreq: 'weekly',
    priority,
    alternateRefs: buildAlternateRefs(path),
  }));

const config = {
  siteUrl: ORIGIN,
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [
      // /_next/image URLs were showing up in Google's web index as pages.
      // Images stay indexable through the <img> tags on the pages themselves.
      { userAgent: '*', allow: '/', disallow: ['/_next/image'] },
    ],
    // next-sitemap always writes a `Host:` line; Yandex dropped that directive
    // in 2018 and Google never used it, so strip it.
    transformRobotsTxt: async (_cfg, robotsTxt) =>
      robotsTxt.replace(/# Host\nHost: .*\n\n?/, ''),
  },
  sitemapSize: 5000,
  // No lastmod: it used to be the build time on every URL, so each deploy
  // claimed every page had just changed and search engines learn to ignore a
  // date that is always "now". Add a real per-page date here if one exists.
  autoLastmod: false,
  changefreq: 'weekly',
  priority: 0.7,

  // Every URL comes from `additionalPaths` below, which knows the per-locale
  // slugs and gives each page its full hreflang set. The routes next-sitemap
  // discovers in the build are dropped here: it de-duplicates by `loc`, but it
  // discovers them as relative paths (`/en/about-us`) while additionalPaths
  // uses absolute URLs, so they never matched and every page was listed twice.
  // Discovery also picked up icon.png and apple-icon.png. A new page must be
  // added to additionalPaths to appear in the sitemap.
  transform: async () => null,

  additionalPaths: async () => {
    const extra = [];

    // Home
    extra.push(...localizedEntries('', 1.0));

    // Static section pages
    extra.push(...localizedEntries('/seedlings', 0.9));
    extra.push(...localizedEntries('/about-us', 0.8));
    extra.push(...localizedEntries('/blog', 0.8));

    // Planting calculator — per-locale slugs, so it gets its own helper.
    extra.push(
      ...localizedSlugEntries(
        {
          en: `/${calculatorSlugs.en}`,
          sr: `/${calculatorSlugs.sr}`,
          ru: `/${calculatorSlugs.ru}`,
        },
        0.7
      )
    );

    // Wholesale & export — the B2B landing page, per-locale slugs.
    extra.push(
      ...localizedSlugEntries(
        {
          en: `/${wholesaleSlugs.en}`,
          sr: `/${wholesaleSlugs.sr}`,
          ru: `/${wholesaleSlugs.ru}`,
        },
        0.9
      )
    );

    // Seedlings (fruit-level)
    SEEDLING_SLUGS.forEach((slug) => {
      extra.push(...localizedEntries(`/seedlings/${slug}`, 0.85));
    });

    // Blog posts — by localized slug (see routeSlug in src/lib/blogPosts.ts:
    // old posts keep their numeric id as a slug prefix since they were
    // already indexed at /blog/<id>; new posts get a clean slug). The slug
    // text differs per locale, so this needs the per-locale-path helper
    // rather than `localizedEntries`.
    const posts = Array.isArray(blogPostsData?.blogPosts)
      ? blogPostsData.blogPosts
      : [];
    posts.forEach((p) => {
      extra.push(
        ...localizedSlugEntries(
          {
            en: `/blog/${p.routeSlug.en}`,
            sr: `/blog/${p.routeSlug.sr}`,
            ru: `/blog/${p.routeSlug.ru}`,
          },
          0.6
        )
      );
    });

    return extra;
  },
};

module.exports = config;
