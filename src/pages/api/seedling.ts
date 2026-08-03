import { NextApiRequest, NextApiResponse } from 'next';

import { getLang } from '@/lib/locale';
import { getFruitDetail } from '@/lib/seedlingDetail';

/**
 * Delegates to `@/lib/seedlingDetail` so this route and the server-rendered
 * detail page read the dataset the same way.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { fruit, subvariety } = req.query;
  const lang = getLang(req.query.lang);

  if (!fruit) {
    return res.status(400).json({ error: 'Missing `fruit` query parameter' });
  }

  const selectedFruit = getFruitDetail(lang, Array.isArray(fruit) ? fruit[0] : fruit);

  if (!selectedFruit) {
    return res.status(404).json({ error: 'Fruit not found' });
  }

  if (subvariety) {
    const querySub = Array.isArray(subvariety) ? subvariety[0] : subvariety;
    const found = selectedFruit.subvarietys.find(
      (item) => item.subvariety.toLowerCase() === querySub.toLowerCase()
    );

    if (!found) {
      return res.status(404).json({ error: 'Subvariety not found' });
    }

    return res.status(200).json(found);
  }

  return res.status(200).json(selectedFruit);
}
