import { NextApiRequest, NextApiResponse } from 'next';

import { getLang } from '@/lib/locale';
import { getSeedlings } from '@/lib/seedlings';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json(getSeedlings(getLang(req.query.lang)));
}
