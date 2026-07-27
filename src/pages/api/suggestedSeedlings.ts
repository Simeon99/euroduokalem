import { NextApiRequest, NextApiResponse } from 'next';

import seedlingsData from '@/data/seedlings.json';
import { getLang, parseIdList } from '@/lib/locale';

const seedlings = seedlingsData.seedlings;

export interface ISuggestedFruit {
  id: number;
  name: string;
  description: string[];
  url: string;
  imageUrl: string;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const selectedLang = getLang(req.query.lang);
  const ids = parseIdList(req.query.fruitIds);

  const localized: ISuggestedFruit[] = seedlings
    .filter((item) => ids.includes(item.id))
    .map((item) => ({
      id: item.id,
      name: item.name[selectedLang],
      description: item.description[selectedLang],
      imageUrl: item.imageUrl[1],
      url: item.url,
    }));

  res.status(200).json(localized);
}
