/**
 * Blog post reads.
 *
 * Shared by the `/api/blogPost*` routes and by the blog pages, which render the
 * first page of posts on the server so `/[lang]/blog` ships real links to every
 * `/[lang]/blog/[slug]` instead of an empty grid the crawler never fills in.
 */

import blogPostsData from '@/data/blogPosts.json';
import { FALLBACK_LANG, LOCALES, type Lang } from '@/lib/locale';

const posts = blogPostsData.blogPosts;

export interface IBlogPost {
  id: number;
  title: string;
  text: string;
  markdown: string;
  imageUrl: string;
  primary: boolean;
  recomended: number[];
  /** This post's URL segment in the requested language. See routeSlug below. */
  routeSlug: string;
}

/** Every routable blog post id. */
export const BLOG_POST_IDS = posts.map((post) => post.id);

/**
 * Every {lang, slug} pair the detail route prerenders.
 *
 * `routeSlug` in blogPosts.json is per-locale because the slug text is
 * translated, not just the number. Posts 2-7 were already indexed as bare
 * `/blog/<id>` before slugs existed, so their routeSlug keeps the id as a
 * literal prefix ("2-common-mistakes-...") — changing their URL outright
 * would have 404'd an already-ranking page. Post 8 onward never had a
 * numeric-only URL, so it gets a clean slug with no id in it.
 */
export const BLOG_ROUTE_PARAMS: { lang: Lang; slug: string }[] = LOCALES.flatMap((lang) =>
  posts.map((post) => ({ lang, slug: post.routeSlug[lang] }))
);

function localize(post: (typeof posts)[number], lang: Lang): IBlogPost {
  return {
    id: post.id,
    title: post.title[lang] || post.title[FALLBACK_LANG],
    text: post.text[lang] || post.text[FALLBACK_LANG],
    markdown: post.markdown[lang] || post.markdown[FALLBACK_LANG],
    imageUrl: post.imageUrl,
    primary: post.primary,
    recomended: post.recomended,
    routeSlug: post.routeSlug[lang] || post.routeSlug[FALLBACK_LANG],
  };
}

export function getBlogPosts(lang: Lang, offset = 0, limit = 5): IBlogPost[] {
  return posts.slice(offset, offset + limit).map((post) => localize(post, lang));
}

export function getBlogPost(lang: Lang, id: number): IBlogPost | null {
  const post = posts.find((item) => item.id === id);
  return post ? localize(post, lang) : null;
}

/** Resolves a `/[lang]/blog/[slug]` URL segment to its post, if it is the
 * current canonical slug for that language. */
export function getBlogPostByRouteSlug(lang: Lang, slug: string): IBlogPost | null {
  const post = posts.find((item) => item.routeSlug[lang] === slug);
  return post ? localize(post, lang) : null;
}

/**
 * A bare numeric segment ("2") used to BE the whole URL for every post before
 * slugs existed. If it still identifies a real post whose canonical slug has
 * since changed, this returns that canonical slug so the route can issue a
 * permanent redirect instead of 404ing a link/bookmark/search result that
 * predates this change. Returns null for anything that isn't a legacy id, or
 * whose canonical slug happens to equal the bare number already.
 */
export function getLegacyRedirectSlug(lang: Lang, maybeId: string): string | null {
  if (!/^\d+$/.test(maybeId)) return null;
  const id = Number(maybeId);
  const post = posts.find((item) => item.id === id);
  if (!post) return null;
  const canonical = post.routeSlug[lang];
  return canonical !== maybeId ? canonical : null;
}

/**
 * Translates a `/blog/[slug]` segment into its canonical slug for another
 * language — used by the language switcher, since each locale has its own
 * translated slug (not a shared path like most other pages). Matches the
 * segment against every locale's routeSlug, and against a bare legacy id, so
 * it works from a hybrid `2-...` URL, a clean slug, or an old bare number.
 * Returns null when the segment isn't a blog post at all.
 */
export function translateBlogRouteSlug(slug: string, to: Lang): string | null {
  const post = /^\d+$/.test(slug)
    ? posts.find((item) => item.id === Number(slug))
    : posts.find((item) => LOCALES.some((lang) => item.routeSlug[lang] === slug));
  return post ? post.routeSlug[to] : null;
}
