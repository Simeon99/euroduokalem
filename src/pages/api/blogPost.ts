import { NextApiRequest, NextApiResponse } from 'next';
import { getLang } from '@/lib/locale';
import { getBlogPost, type IBlogPost } from '@/lib/blogPosts';

export default function handler(req: NextApiRequest, res: NextApiResponse<IBlogPost | { error: string }>) {
  const { id, lang } = req.query;

  const postId = Number(id);

  if (!postId || isNaN(postId)) {
    return res.status(400).json({ error: 'Invalid or missing post ID' });
  }

  const post = getBlogPost(getLang(lang), postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  res.status(200).json(post);
}
