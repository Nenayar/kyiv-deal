/**
 * Live connector for Silpo public storefront API (Kyiv).
 * Classifies only into the 7 supported target categories.
 */

const SILPO_API_URL =
  'https://sf-ecom-api.silpo.ua/v1/uk/branches/1edb7c0a-4784-6a82-9a1e-1d0c6d3716f7/products?limit=40&offset=0&deliveryType=DeliveryHome&sortBy=popularity&sortDirection=desc&inStock=true&mustHavePromotion=true';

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

export async function fetchSilpoLiveDeals() {
  try {
    const response = await fetch(SILPO_API_URL, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'KyivDealsAggregator/1.0 (+local-mvp)',
      },
      signal: AbortSignal.timeout(3500),
    });

    if (!response.ok) {
      return { ok: false, reason: `HTTP ${response.status}`, deals: [] };
    }

    const payload = await response.json();
    const items = Array.isArray(payload?.items) ? payload.items : [];
    const today = new Date().toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10);

    const deals = items
      .map((item) => ({ item, category: guessCategory(item.title) }))
      .filter(({ item, category }) => category && item.oldPrice && item.price && item.oldPrice > item.price)
      .slice(0, 8)
      .map(({ item, category }) => {
        const oldPrice = Number(item.oldPrice);
        const newPrice = Number(item.price);
        const discountPercent = Math.round(((oldPrice - newPrice) / oldPrice) * 100);
        const rawIcon = item.icon || item.mainImage || '';
        const imageUrl = rawIcon
          ? rawIcon.startsWith('http')
            ? rawIcon
            : `https://images.silpo.ua/products/300x300/webp/${rawIcon}`
          : null;
        const productUrl = item.slug ? `https://silpo.ua/product/${item.slug}` : null;

        return {
          id: `silpo-live-${item.id}`,
          title: item.title || 'Акційний товар Сільпо',
          brand: item.brandTitle || 'Сільпо',
          storeId: 'silpo',
          storeName: 'Сільпо',
          category,
          imageUrl,
          productUrl,
          oldPrice,
          newPrice,
          discountPercent,
          savings: Number((oldPrice - newPrice).toFixed(2)),
          unit: item.displayRatio || '1 шт',
          pricePerBaseUnit: `${newPrice.toFixed(2)} ₴`,
          startDate: today,
          endDate: nextWeek,
          promoType: 'Live-акція Сільпо',
          loyaltyRequired: false,
          conditions: [
            'Дані отримано напряму з відкритого каталогу Сільпо (Київ).',
            'Наявність та фінальна ціна можуть залежати від конкретного супермаркету.',
          ],
          source: 'live',
        };
      });

    if (deals.length === 0) {
      return { ok: false, reason: 'Немає відповідних категорій у live-відповіді', deals: [] };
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
