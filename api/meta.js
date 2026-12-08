import { getMeta } from '../server/aggregator.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const meta = await getMeta();
    return res.status(200).json(meta);
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Помилка завантаження метаданих' });
  }
}
