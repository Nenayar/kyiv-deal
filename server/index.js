import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDeals, getMeta, refreshDeals, addCustomDeal } from './aggregator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PORT = Number(process.env.PORT || 3080);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function serveStatic(reqPath, res) {
  const safePath = reqPath === '/' ? '/index.html' : reqPath;
  const fullPath = path.normalize(path.join(PUBLIC_DIR, safePath));

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const content = await fs.readFile(fullPath);
    const ext = path.extname(fullPath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const { pathname, searchParams } = url;

  try {
    if (pathname === '/api/deals' && req.method === 'GET') {
      const deals = await getDeals({
        status: searchParams.get('status') || 'all',
        stores: searchParams.get('stores') ? searchParams.get('stores').split(',').filter(Boolean) : [],
        categories: searchParams.get('categories')
          ? searchParams.get('categories').split(',').filter(Boolean)
          : [],
        q: searchParams.get('q') || '',
        minDiscount: Number(searchParams.get('minDiscount') || 0),
        maxPrice: Number(searchParams.get('maxPrice') || 0),
        noLoyaltyOnly: searchParams.get('noLoyaltyOnly') === 'true',
        sort: searchParams.get('sort') || 'discount_desc',
      });
      return sendJson(res, 200, { count: deals.length, deals });
    }

    if (pathname === '/api/deals' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const created = await addCustomDeal(body);
      return sendJson(res, 201, { deal: created });
    }

    if (pathname === '/api/meta' && req.method === 'GET') {
      const meta = await getMeta();
      return sendJson(res, 200, meta);
    }

    if (pathname === '/api/refresh' && req.method === 'POST') {
      await refreshDeals();
      const meta = await getMeta();
      return sendJson(res, 200, { ok: true, meta });
    }

    if (req.method === 'GET') {
      return await serveStatic(pathname, res);
    }

    res.writeHead(405);
    res.end('Method Not Allowed');
  } catch (err) {
    console.error('[API Error]', err);
    sendJson(res, 400, { error: err?.message || 'Помилка обробки запиту' });
  }
});

// Warm up cache on startup
refreshDeals()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`KyivDeals server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Startup aggregation error:', err);
    server.listen(PORT, () => {
      console.log(`KyivDeals server running at http://localhost:${PORT}`);
    });
  });
