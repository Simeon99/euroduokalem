import { NextApiRequest, NextApiResponse } from 'next';

import blogData from '@/data/blogPosts.json';
import { getLang, parseIdList } from '@/lib/locale';

const blogs = blogData.blogPosts;

export type BlogPost = {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const selectedLang = getLang(req.query.lang);
  const ids = parseIdList(req.query.blogIds);

  const localized: BlogPost[] = blogs
    .filter((item) => ids.includes(item.id))
    .map((item) => ({
      id: item.id,
      title: item.title[selectedLang],
      description: item.text[selectedLang],
      imageUrl: item.imageUrl,
    }));

  res.status(200).json(localized);
}
