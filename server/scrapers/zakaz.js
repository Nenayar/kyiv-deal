/**
 * Live connector for Zakaz.ua public storefront API (Novus, Varus, Auchan in Kyiv).
 * Classifies only into the 7 supported target categories.
 */

const ZAKAZ_STORES = {
  novus: { storeId: '48201070', name: 'Novus' },
  auchan: { storeId: '48246401', name: 'Ашан' },
  varus: { storeId: '48280214', name: 'Varus' },
};

function guessCategory(title = '') {
  const t = title.toLowerCase();
  if (/(ікр|икр)/.test(t)) return 'caviar';
  if (/(масл|олі[яюї]|оливков)/.test(t)) return 'oils_butter';
  if (/(сік|сок|нектар|фреш)/.test(t)) return 'juices';
  if (/(круп|греч|рис\b|вівсян|булгур|пшоно|манн|перлов|кускус|кіноа)/.test(t)) return 'grains';
  if (/(сир|молок|йогурт|кефір|сметан|творог|вершк|ряжанк)/.test(t)) return 'dairy';
  if (/(кур|філе|свин|ялови|індич|м'яс|стегн|гомілк|крил|фарш|стейк)/.test(t)) return 'meat';
  if (/(риб|лосос|кревет|скумбр|оселед|тунец|форел|хек|дорадо|кальмар|міді)/.test(t)) return 'fish';
  return null;
}

export async function fetchZakazLiveDeals(chainKey) {
  const cfg = ZAKAZ_STORES[chainKey];
  if (!cfg) return { ok: false, reason: 'Немає конфігурації', deals: [] };

  const url = `https://stores-api.zakaz.ua/stores/${cfg.storeId}/products/promotion/?page=1&per_page=40`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'uk',
        'User-Agent': 'KyivDealsAggregator/1.0 (+local-mvp)',
      },
      signal: AbortSignal.timeout(3500),
    });

    if (!response.ok) {
      return { ok: false, reason: `HTTP ${response.status}`, deals: [] };
    }

    const payload = await response.json();
    const results = Array.isArray(payload?.results) ? payload.results : [];
    const today = new Date().toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10);

    const deals = results
      .map((item) => ({ item, category: guessCategory(item.title) }))
      .filter(({ item, category }) => category && item.discount?.status && item.discount?.old_price > item.price)
      .slice(0, 6)
      .map(({ item, category }) => {
        const oldPrice = Number((item.discount.old_price / 100).toFixed(2));
        const newPrice = Number((item.price / 100).toFixed(2));
        const discountPercent =
          item.discount.value || Math.round(((oldPrice - newPrice) / oldPrice) * 100);

        const imageUrl =
          item.img?.s350x350 || item.img?.s200x200 || item.img?.s150x150 || null;
        const productUrl = item.web_url || null;

        return {
          id: `${chainKey}-live-${item.ean || item.sku}`,
          title: item.title || `Акційний товар ${cfg.name}`,
          brand: item.producer?.trademark || cfg.name,
          storeId: chainKey,
          storeName: cfg.name,
          category,
          imageUrl,
          productUrl,
          oldPrice,
          newPrice,
          discountPercent,
          savings: Number((oldPrice - newPrice).toFixed(2)),
          unit: item.weight ? `${item.weight} г` : '1 шт',
          pricePerBaseUnit: `${newPrice.toFixed(2)} ₴`,
          startDate: today,
          endDate: item.discount?.due_date?.slice(0, 10) || nextWeek,
          promoType: `Live-акція ${cfg.name}`,
          loyaltyRequired: false,
          conditions: [
            `Дані отримано з відкритого каталогу ${cfg.name} (Київ, Zakaz.ua).`,
            'Акція діє за наявності товару у вибраному київському супермаркеті.',
          ],
          source: 'live',
        };
      });

    if (deals.length === 0) {
      return { ok: false, reason: 'Немає акцій за обраними категоріями у live-відповіді', deals: [] };
    }

    return { ok: true, reason: `Отримано ${deals.length} позицій`, deals };
  } catch (err) {
    return {
      ok: false,
      reason: err?.name === 'TimeoutError' ? 'Таймаут запиту' : 'Джерело недоступне / обмежено',
      deals: [],
    };
  }
}
