import { refreshDeals, getMeta } from '../server/aggregator.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    await refreshDeals();
    const meta = await getMeta();
    return res.status(200).json({ ok: true, meta });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Помилка оновлення даних' });
  }
}
