import { NextApiRequest, NextApiResponse } from 'next';

import { getLang, parseIdList } from '@/lib/locale';
import { getSuggestedSeedlings, type SuggestedSeedling } from '@/lib/seedlings';

/** @deprecated Import `SuggestedSeedling` from `@/lib/seedlings` instead. */
export type ISuggestedFruit = SuggestedSeedling;

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const lang = getLang(req.query.lang);
  const ids = parseIdList(req.query.fruitIds);

  res.status(200).json(getSuggestedSeedlings(lang, ids));
}
