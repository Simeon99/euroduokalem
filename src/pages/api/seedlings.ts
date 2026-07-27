import { NextApiRequest, NextApiResponse } from 'next';

import seedlingsData from '@/data/seedlings.json';
import { getLang } from '@/lib/locale';

const seedlings = seedlingsData.seedlings;

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const selectedLang = getLang(req.query.lang);

  const localized = seedlings.map((item) => ({
    id: item.id,
    name: item.name[selectedLang],
    description: item.description[selectedLang],
    imageUrl: item.imageUrl,
    url: item.url,
  }));

  res.status(200).json(localized);
}
