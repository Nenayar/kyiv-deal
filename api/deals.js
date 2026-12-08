import { getDeals, addCustomDeal } from '../server/aggregator.js';

async function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://localhost');
      const sp = url.searchParams;

      const deals = await getDeals({
        status: sp.get('status') || 'all',
        stores: sp.get('stores') ? sp.get('stores').split(',').filter(Boolean) : [],
        categories: sp.get('categories') ? sp.get('categories').split(',').filter(Boolean) : [],
        q: sp.get('q') || '',
        minDiscount: Number(sp.get('minDiscount') || 0),
        maxPrice: Number(sp.get('maxPrice') || 0),
        noLoyaltyOnly: sp.get('noLoyaltyOnly') === 'true',
        sort: sp.get('sort') || 'discount_desc',
      });

      return res.status(200).json({ count: deals.length, deals });
    }

    if (req.method === 'POST') {
      const body = await parseBody(req);
      const created = await addCustomDeal(body);
      return res.status(201).json({ deal: created });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    return res.status(400).json({ error: err?.message || 'Помилка обробки запиту' });
  }
}
