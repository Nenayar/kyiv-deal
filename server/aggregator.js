import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  STORES,
  CATEGORIES,
  buildSeedDeals,
  getFallbackImage,
  buildStoreProductUrl,
} from './data/seedDeals.js';
import { fetchSilpoLiveDeals } from './scrapers/silpo.js';
import { fetchZakazLiveDeals } from './scrapers/zakaz.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CUSTOM_DEALS_PATH = process.env.VERCEL
  ? path.join('/tmp', 'customDeals.json')
  : path.join(__dirname, 'data', 'customDeals.json');

let cachedDeals = [];
let syncReport = {
  lastUpdated: null,
  stores: {},
};

function computeStatus(startDate, endDate) {
  const today = new Date().toISOString().slice(0, 10);
  if (startDate > today) return 'upcoming';
  if (endDate < today) return 'expired';
  return 'active';
}

function enrichDeal(deal) {
  const status = computeStatus(deal.startDate, deal.endDate);
  const todayMs = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const startMs = new Date(deal.startDate).getTime();
  const endMs = new Date(deal.endDate).getTime();

  const daysUntilStart = Math.max(0, Math.round((startMs - todayMs) / 86400000));
  const daysLeft = Math.max(0, Math.round((endMs - todayMs) / 86400000));

  const fallbackImage = getFallbackImage(deal.category, deal.title);
  const productUrl = deal.productUrl || buildStoreProductUrl(deal.storeId, deal.title);

  return {
    ...deal,
    imageUrl: deal.imageUrl || fallbackImage,
    fallbackImage,
    productUrl,
    status,
    daysUntilStart,
    daysLeft,
  };
}

async function readCustomDeals() {
  try {
    const raw = await fs.readFile(CUSTOM_DEALS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveCustomDeals(deals) {
  await fs.writeFile(CUSTOM_DEALS_PATH, JSON.stringify(deals, null, 2), 'utf8');
}

export async function refreshDeals() {
  const seedDeals = buildSeedDeals();
  const customDeals = await readCustomDeals();

  const connectors = {
    silpo: () => fetchSilpoLiveDeals(),
    novus: () => fetchZakazLiveDeals('novus'),
    varus: () => fetchZakazLiveDeals('varus'),
    auchan: () => fetchZakazLiveDeals('auchan'),
    atb: async () => ({
      ok: false,
      reason: 'Публічне API відсутнє — використано демо-каталог',
      deals: [],
    }),
    fora: async () => ({
      ok: false,
      reason: 'Публічне API відсутнє — використано демо-каталог',
      deals: [],
    }),
    roshen: async () => ({
      ok: false,
      reason: 'Публічне API відсутнє — використано фірмовий демо-каталог',
      deals: [],
    }),
  };

  const results = await Promise.all(
    STORES.map(async (store) => {
      const fn = connectors[store.id];
      const res = fn ? await fn() : { ok: false, reason: 'Немає конектора', deals: [] };
      return [store.id, res];
    })
  );

  const combined = [];
  const storeStatuses = {};

  for (const [storeId, res] of results) {
    const storeSeed = seedDeals.filter((d) => d.storeId === storeId);

    if (res.ok && res.deals.length > 0) {
      // Keep live active deals AND preserve upcoming seed deals so upcoming tab is always rich
      const upcomingSeed = storeSeed.filter((d) => computeStatus(d.startDate, d.endDate) === 'upcoming');
      combined.push(...res.deals, ...upcomingSeed);
      storeStatuses[storeId] = {
        mode: 'live',
        liveCount: res.deals.length,
        fallbackCount: upcomingSeed.length,
        message: res.reason,
      };
    } else {
      combined.push(...storeSeed);
      storeStatuses[storeId] = {
        mode: 'fallback',
        liveCount: 0,
        fallbackCount: storeSeed.length,
        message: res.reason,
      };
    }
  }

  combined.push(...customDeals);

  const allowedCategories = new Set(CATEGORIES.map((c) => c.id));
  cachedDeals = combined
    .map(enrichDeal)
    .filter((d) => d.status !== 'expired' && allowedCategories.has(d.category));
  syncReport = {
    lastUpdated: new Date().toISOString(),
    stores: storeStatuses,
  };

  return { deals: cachedDeals, syncReport };
}

export async function getDeals(filters = {}) {
  if (cachedDeals.length === 0) {
    await refreshDeals();
  }

  let items = [...cachedDeals];

  if (filters.status && filters.status !== 'all') {
    items = items.filter((d) => d.status === filters.status);
  }

  if (filters.stores && filters.stores.length > 0) {
    const set = new Set(filters.stores);
    items = items.filter((d) => set.has(d.storeId));
  }

  if (filters.categories && filters.categories.length > 0) {
    const set = new Set(filters.categories);
    items = items.filter((d) => set.has(d.category));
  }

  if (filters.q) {
    const q = filters.q.trim().toLowerCase();
    items = items.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.brand.toLowerCase().includes(q) ||
        d.storeName.toLowerCase().includes(q) ||
        d.promoType.toLowerCase().includes(q)
    );
  }

  if (filters.minDiscount > 0) {
    items = items.filter((d) => d.discountPercent >= filters.minDiscount);
  }

  if (filters.maxPrice > 0) {
    items = items.filter((d) => d.newPrice <= filters.maxPrice);
  }

  if (filters.noLoyaltyOnly) {
    items = items.filter((d) => !d.loyaltyRequired);
  }

  switch (filters.sort) {
    case 'price_asc':
      items.sort((a, b) => a.newPrice - b.newPrice);
      break;
    case 'price_desc':
      items.sort((a, b) => b.newPrice - a.newPrice);
      break;
    case 'savings_desc':
      items.sort((a, b) => b.savings - a.savings);
      break;
    case 'ending_soon':
      items.sort((a, b) => a.endDate.localeCompare(b.endDate));
      break;
    case 'starting_soon':
      items.sort((a, b) => a.startDate.localeCompare(b.startDate));
      break;
    case 'discount_desc':
    default:
      items.sort((a, b) => b.discountPercent - a.discountPercent || b.savings - a.savings);
      break;
  }

  return items;
}

export async function getMeta() {
  if (cachedDeals.length === 0) {
    await refreshDeals();
  }

  const storeCounts = {};
  const categoryCounts = {};
  let activeCount = 0;
  let upcomingCount = 0;

  for (const deal of cachedDeals) {
    storeCounts[deal.storeId] = (storeCounts[deal.storeId] || 0) + 1;
    categoryCounts[deal.category] = (categoryCounts[deal.category] || 0) + 1;
    if (deal.status === 'active') activeCount += 1;
    if (deal.status === 'upcoming') upcomingCount += 1;
  }

  return {
    stores: STORES.map((s) => ({
      ...s,
      count: storeCounts[s.id] || 0,
      sync: syncReport.stores[s.id] || { mode: 'fallback', message: '' },
    })),
    categories: CATEGORIES.map((c) => ({
      ...c,
      count: categoryCounts[c.id] || 0,
    })),
    totals: {
      all: cachedDeals.length,
      active: activeCount,
      upcoming: upcomingCount,
    },
    lastUpdated: syncReport.lastUpdated,
  };
}

export async function addCustomDeal(input) {
  const store = STORES.find((s) => s.id === input.storeId);
  if (!store) throw new Error('Невідома мережа супермаркетів');

  const oldPrice = Number(input.oldPrice);
  const newPrice = Number(input.newPrice);
  if (!input.title || !oldPrice || !newPrice || newPrice >= oldPrice) {
    throw new Error('Перевірте назву товару та ціни (нова ціна має бути нижчою за стару)');
  }

  const deal = {
    id: `custom-${Date.now()}`,
    title: String(input.title).trim(),
    brand: String(input.brand || store.name).trim(),
    storeId: store.id,
    storeName: store.name,
    category: CATEGORIES.some((c) => c.id === input.category) ? input.category : CATEGORIES[0].id,
    oldPrice,
    newPrice,
    discountPercent: Math.round(((oldPrice - newPrice) / oldPrice) * 100),
    savings: Number((oldPrice - newPrice).toFixed(2)),
    unit: String(input.unit || '1 шт').trim(),
    pricePerBaseUnit: `${newPrice.toFixed(2)} ₴`,
    startDate: input.startDate || new Date().toISOString().slice(0, 10),
    endDate: input.endDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    promoType: String(input.promoType || 'Додано користувачем').trim(),
    loyaltyRequired: Boolean(input.loyaltyRequired),
    conditions: Array.isArray(input.conditions) && input.conditions.length > 0
      ? input.conditions
      : ['Додано вручну користувачем. Перевірте умови в магазині.'],
    source: 'custom',
  };

  const existing = await readCustomDeals();
  existing.unshift(deal);
  await saveCustomDeals(existing);

  const enriched = enrichDeal(deal);
  cachedDeals.unshift(enriched);
  return enriched;
}
