/**
 * Blog post reads.
 *
 * Shared by the `/api/blogPost*` routes and by the blog pages, which render the
 * first page of posts on the server so `/[lang]/blog` ships real links to every
 * `/[lang]/blog/[blogId]` instead of an empty grid the crawler never fills in.
 */

import blogPostsData from '@/data/blogPosts.json';
import { FALLBACK_LANG, type Lang } from '@/lib/locale';

const posts = blogPostsData.blogPosts;

export interface IBlogPost {
  id: number;
  title: string;
  text: string;
  markdown: string;
  imageUrl: string;
  primary: boolean;
  recomended: number[];
}

/** Every routable blog post id. */
export const BLOG_POST_IDS = posts.map((post) => post.id);

function localize(post: (typeof posts)[number], lang: Lang): IBlogPost {
  return {
    id: post.id,
    title: post.title[lang] || post.title[FALLBACK_LANG],
    text: post.text[lang] || post.text[FALLBACK_LANG],
    markdown: post.markdown[lang] || post.markdown[FALLBACK_LANG],
    imageUrl: post.imageUrl,
    primary: post.primary,
    recomended: post.recomended,
  };
}

export function getBlogPosts(lang: Lang, offset = 0, limit = 5): IBlogPost[] {
  return posts.slice(offset, offset + limit).map((post) => localize(post, lang));
}

export function getBlogPost(lang: Lang, id: number): IBlogPost | null {
  const post = posts.find((item) => item.id === id);
  return post ? localize(post, lang) : null;
}
