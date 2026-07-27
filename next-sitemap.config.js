/* eslint-disable @typescript-eslint/no-require-imports */
// Import your fruit datasets (apple.json, later pear.json, etc.)
const fruitDataApple = require('./src/data/apple.json');
// If you add more fruits later, require them here and add to DATASETS
// const fruitDataPear = require('./src/data/pear.json');
// const fruitDataPlum = require('./src/data/plum.json');

// Import blog posts JSON
const blogPostsData = require('./src/data/blogPosts.json');
/* eslint-enable @typescript-eslint/no-require-imports */

/** @type {import('next-sitemap').IConfig} */

// Base site URL (www is the canonical host — keep in sync with
// src/lib/structuredData.ts SITE_URL, robots.txt, and page metadata).
const ORIGIN = 'https://www.euroduokalem.com';

// Supported locales
const LOCALES = ['en', 'sr', 'ru'];

// Put all fruit datasets into one array for merging
const DATASETS = [
  fruitDataApple,
  // fruitDataPear,
  // fruitDataPlum,
];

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

// Helper: emit one sitemap entry per locale for a locale-less path.
const localizedEntries = (path, priority) =>
  LOCALES.map((lng) => ({
    loc: `${ORIGIN}/${lng}${path}`,
    changefreq: 'weekly',
    priority,
    lastmod: new Date().toISOString(),
    alternateRefs: buildAlternateRefs(path),
  }));

// Helper: merge multiple fruit JSONs for one locale into one object
function getLocaleFruitMap(locale) {
  return DATASETS.reduce((acc, ds) => {
    const src = ds?.[locale];
    if (src && typeof src === 'object') {
      Object.assign(acc, src);
    }
    return acc;
  }, {});
}

const config = {
  siteUrl: ORIGIN,
  generateRobotsTxt: true,
  sitemapSize: 5000,
  changefreq: 'weekly',
  priority: 0.7,

  transform: async (cfg, path) => {
    // Strip the leading locale so alternates resolve to the localized twin.
    const localeless = path.replace(
      new RegExp(`^/(${LOCALES.join('|')})(?=/|$)`),
      ''
    );
    return {
      loc: path,
      changefreq: cfg.changefreq,
      priority: cfg.priority,
      lastmod: new Date().toISOString(),
      alternateRefs: buildAlternateRefs(localeless),
    };
  },

  additionalPaths: async () => {
    const extra = [];

    // Home
    extra.push(...localizedEntries('', 1.0));

    // Static section pages
    extra.push(...localizedEntries('/seedlings', 0.9));
    extra.push(...localizedEntries('/about-us', 0.8));
    extra.push(...localizedEntries('/blog', 0.8));

    // Seedlings (fruit-level)
    const fruitKeys = new Set();
    LOCALES.forEach((lng) => {
      Object.keys(getLocaleFruitMap(lng)).forEach((k) => fruitKeys.add(k));
    });
    fruitKeys.forEach((fruitKey) => {
      extra.push(...localizedEntries(`/seedlings/${fruitKey}`, 0.85));
    });

    // Blog posts (by ID)
    const posts = Array.isArray(blogPostsData?.blogPosts)
      ? blogPostsData.blogPosts
      : [];
    posts.forEach((p) => {
      extra.push(...localizedEntries(`/blog/${p.id}`, 0.6));
    });

    return extra;
  },
};

module.exports = config;
