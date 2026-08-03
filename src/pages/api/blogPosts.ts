import { NextApiRequest, NextApiResponse } from 'next';

import { getLang } from '@/lib/locale';
import { getBlogPosts, type IBlogPost } from '@/lib/blogPosts';

export type { IBlogPost };

export default function handler(req: NextApiRequest, res: NextApiResponse<IBlogPost[]>) {
  const { lang, offset, limit } = req.query;

  const offsetNum = parseInt(offset as string) || 0;
  const limitNum = parseInt(limit as string) || 5;

  res.status(200).json(getBlogPosts(getLang(lang), offsetNum, limitNum));
}
