import { NextApiRequest, NextApiResponse } from 'next';

import { getLang } from '@/lib/locale';
import { getGrapevineRosesDetail } from '@/lib/seedlingDetail';

/**
 * Delegates to `@/lib/seedlingDetail` so this route and the server-rendered
 * detail page read the dataset the same way.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { fruit } = req.query;
  const lang = getLang(req.query.lang);

  if (!fruit) {
    return res.status(400).json({ error: 'Missing `fruit` query parameter' });
  }

  const selectedFruit = getGrapevineRosesDetail(
    lang,
    Array.isArray(fruit) ? fruit[0] : fruit
  );

  if (!selectedFruit) {
    return res.status(404).json({ error: 'Fruit not found' });
  }

  return res.status(200).json(selectedFruit);
}
