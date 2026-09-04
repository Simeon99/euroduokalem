import { NextApiRequest, NextApiResponse } from 'next';

import blogData from '@/data/blogPosts.json';
import { getLang, parseIdList } from '@/lib/locale';

const blogs = blogData.blogPosts;

export type BlogPost = {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  routeSlug: string;
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const selectedLang = getLang(req.query.lang);
  const ids = parseIdList(req.query.blogIds);

  // Preserve the order of `ids` (the caller's chosen display order) rather
  // than catalog order, so callers can request e.g. a specific post first.
  const localized: BlogPost[] = ids
    .map((id) => blogs.find((item) => item.id === id))
    .filter((item): item is (typeof blogs)[number] => item !== undefined)
    .map((item) => ({
      id: item.id,
      title: item.title[selectedLang],
      description: item.text[selectedLang],
      imageUrl: item.imageUrl,
      routeSlug: item.routeSlug[selectedLang],
    }));

  res.status(200).json(localized);
}
