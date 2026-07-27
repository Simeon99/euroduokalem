import { NextApiRequest, NextApiResponse } from 'next';
import { IBlogPost } from './blogPosts';
import blogPosts from '@/data/blogPosts.json';
import { getLang, FALLBACK_LANG } from '@/lib/locale';

const blogPostsData = blogPosts.blogPosts;

export default function handler(req: NextApiRequest, res: NextApiResponse<IBlogPost | { error: string }>) {
  const { id, lang } = req.query;

  const selectedLang = getLang(lang);
  const postId = Number(id);

  if (!postId || isNaN(postId)) {
    return res.status(400).json({ error: 'Invalid or missing post ID' });
  }

  const post = blogPostsData.find((p) => p.id === postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const localizedPost: IBlogPost = {
    id: post.id,
    title: post.title[selectedLang] || post.title[FALLBACK_LANG],
    text: post.text[selectedLang] || post.text[FALLBACK_LANG],
    markdown: post.markdown[selectedLang] || post.markdown[FALLBACK_LANG],
    imageUrl: post.imageUrl,
    primary: post.primary,
    recomended: post.recomended,
  };

  res.status(200).json(localizedPost);
}
