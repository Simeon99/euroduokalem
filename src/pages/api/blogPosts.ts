import { NextApiRequest, NextApiResponse } from 'next';

import blogPosts from '@/data/blogPosts.json';
import { getLang, FALLBACK_LANG } from '@/lib/locale';

export interface IBlogPost {
  id: number;
  title: string;
  text: string;
  markdown: string;
  imageUrl: string;
  primary: boolean;
  recomended: number[];
}

const blogPostsData = blogPosts.blogPosts;

export default function handler(req: NextApiRequest, res: NextApiResponse<IBlogPost[]>) {
  const { lang, offset, limit } = req.query;

  const selectedLang = getLang(lang);
  const offsetNum = parseInt(offset as string) || 0;
  const limitNum = parseInt(limit as string) || 5;

  const localized = blogPostsData.map((i) => ({
    id: i.id,
    title: i.title[selectedLang] || i.title[FALLBACK_LANG],
    text: i.text[selectedLang] || i.text[FALLBACK_LANG],
    markdown: i.markdown[selectedLang] || i.markdown[FALLBACK_LANG],
    imageUrl: i.imageUrl,
    primary: i.primary,
    recomended: i.recomended,
  }));

  const paginated = localized.slice(offsetNum, offsetNum + limitNum);

  res.status(200).json(paginated);
}
