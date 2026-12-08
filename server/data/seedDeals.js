export const STORES = [
  {
    id: 'silpo',
    name: 'Сільпо',
    color: '#FF6B00',
    bgSoft: '#FFF3E8',
    loyaltyName: 'Власний Рахунок',
    kyivStoresCount: 112,
    delivery: {
      service: 'silpo.ua / Glovo',
      short: 'Кур’єр по Києву від 49 ₴ · безкошт. від 1500 ₴',
      details:
        'Кур’єрська доставка по Києву від 1 год через застосунок Сільпо або Glovo (від 49 ₴, безкоштовно від 1500 ₴). Самовивіз із магазину — безкоштовно.',
    },
  },
  {
    id: 'atb',
    name: 'АТБ',
    color: '#0057B8',
    bgSoft: '#EBF3FF',
    loyaltyName: 'Картка АТБ',
    kyivStoresCount: 185,
    delivery: {
      service: 'АТБ Доставка',
      short: 'Швидка доставка по Києву за 60 хв від 49 ₴',
      details:
        'Адресна доставка по Києву за 60 хв через zakaz.atbmarket.com (від 49 ₴). Також доступний безкоштовний самовивіз у вибраному магазині АТБ.',
    },
  },
  {
    id: 'novus',
    name: 'Novus',
    color: '#2E8B57',
    bgSoft: '#EAF7EF',
    loyaltyName: 'NOVUS Plus',
    kyivStoresCount: 68,
    delivery: {
      service: 'Zakaz.ua / Glovo',
      short: 'Доставка по Києву (Zakaz.ua / Glovo) · від 69 ₴',
      details:
        'Планова доставка по Києву через Zakaz.ua (від 69 ₴, безкоштовно від 1500 ₴) та експрес-доставка через Glovo. Самовивіз Drive — безкоштовно.',
    },
  },
  {
    id: 'fora',
    name: 'Фора',
    color: '#00A651',
    bgSoft: '#E8F8EE',
    loyaltyName: 'Фора Club',
    kyivStoresCount: 124,
    delivery: {
      service: 'fora.ua / Glovo',
      short: 'Доставка по Києву від 49 ₴ · безкошт. від 1200 ₴',
      details:
        'Доставка по Києву від 60 хв через застосунок «Фора» або Glovo (від 49 ₴, безкоштовно від 1200 ₴). Самовивіз із найближчого магазину — безкоштовно.',
    },
  },
  {
    id: 'varus',
    name: 'Varus',
    color: '#E63946',
    bgSoft: '#FDECEC',
    loyaltyName: 'VARUS PERFECT',
    kyivStoresCount: 34,
    delivery: {
      service: 'varus.ua / Zakaz.ua',
      short: 'Доставка по Києву від 59 ₴ · безкошт. від 1500 ₴',
      details:
        'Планова кур’єрська доставка по Києву з інтервалом 2 години через varus.ua або Zakaz.ua (від 59 ₴, безкоштовно від 1500 ₴).',
    },
  },
  {
    id: 'auchan',
    name: 'Ашан',
    color: '#D62828',
    bgSoft: '#FCEAEA',
    loyaltyName: 'Мій Ашан',
    kyivStoresCount: 11,
    delivery: {
      service: 'Zakaz.ua / Pick Up',
      short: 'Доставка по Києву (Zakaz.ua) + Pick Up Point',
      details:
        'Доставка по всьому Києву через Zakaz.ua (від 69 ₴, безкоштовно від 1800 ₴), а також безкоштовний самовивіз із гіпермаркетів та точок Pick Up Point.',
    },
  },
  {
    id: 'roshen',
    name: 'Рошен',
    color: '#9F1239',
    bgSoft: '#FFF1F2',
    loyaltyName: 'Клуб Roshen',
    kyivStoresCount: 42,
    delivery: {
      service: 'ROSHEN / Glovo',
      short: 'Доставка по Києву через Glovo · самовивіз із 42 магазинів',
      details:
        'Швидка доставка по Києву через Glovo (від 49 ₴) та безкоштовний самовивіз із фірмових магазинів ROSHEN у Києві (понад 40 точок).',
    },
  },
];

export const CATEGORIES = [
  { id: 'oils_butter', name: 'Масло та Олія', icon: '🌻' },
  { id: 'dairy', name: 'Молочні продукти', icon: '🧀' },
  { id: 'grains', name: 'Крупи', icon: '🌾' },
  { id: 'meat', name: "М'ясо та птиця", icon: '🍗' },
  { id: 'fish', name: 'Риба та морепродукти', icon: '🐟' },
  { id: 'caviar', name: 'Ікра', icon: '🍣' },
  { id: 'juices', name: 'Соки', icon: '🍊' },
];

export function getFallbackImage(category, title = '') {
  const t = String(title).toLowerCase();
  if (category === 'oils_butter') {
    return t.includes('масл') ? '/images/butter.svg' : '/images/oil.svg';
  }
  if (category === 'dairy') {
    return t.includes('сир') ? '/images/cheese.svg' : '/images/milk.svg';
  }
  if (category === 'grains') return '/images/grains.svg';
  if (category === 'meat') return '/images/meat.svg';
  if (category === 'fish') return '/images/fish.svg';
  if (category === 'caviar') return '/images/caviar.svg';
  if (category === 'juices') return '/images/juice.svg';
  return '/images/grains.svg';
}

export function buildStoreProductUrl(storeId, title = '') {
  const q = encodeURIComponent(String(title).trim());
  switch (storeId) {
    case 'silpo':
      return `https://silpo.ua/search?find=${q}`;
    case 'atb':
      return `https://www.atbmarket.com/sch?lang=uk&query=${q}`;
    case 'novus':
      return `https://novus.zakaz.ua/uk/search/?q=${q}`;
    case 'fora':
      return `https://fora.ua/search?find=${q}`;
    case 'varus':
      return `https://varus.ua/uk/search?q=${q}`;
    case 'auchan':
      return `https://auchan.zakaz.ua/uk/search/?q=${q}`;
    case 'roshen':
      return `https://roshenstores.com/search?q=${q}`;
    default:
      return `https://www.google.com/search?q=${q}`;
  }
}

function offsetDate(daysFromToday) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

export function buildSeedDeals() {
  const raw = [
    // --- МАСЛО ТА ОЛІЯ ---
    {
      id: 'atb-oil-1',
      title: 'Олія соняшникова рафінована Олейна Традиційна',
      brand: 'Олейна',
      storeId: 'atb',
      category: 'oils_butter',
      oldPrice: 74.9,
      newPrice: 56.9,
      unit: '850 мл',
      pricePerBaseUnit: '66.94 ₴/л',
      startOffset: -4,
      endOffset: 2,
      promoType: 'Економія',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх дискаунтерах АТБ-Маркет у Києві та області.',
        'Додаткова знижка -5% при оплаті кобрендовою «Карткою АТБ».',
      ],
    },
    {
      id: 'atb-butter-1',
      title: 'Масло солодковершкове Селянське 73%',
      brand: 'Селянське',
      storeId: 'atb',
      category: 'oils_butter',
      oldPrice: 108.5,
      newPrice: 79.9,
      unit: '180 г',
      pricePerBaseUnit: '443.89 ₴/кг',
      startOffset: -2,
      endOffset: 4,
      promoType: '7 днів',
      loyaltyRequired: false,
      conditions: [
        'Акційна ціна в межах щотижневої акції «7 днів».',
        'Не більше 4 пачок в один чек за акційною ціною.',
      ],
    },
    {
      id: 'novus-oil-1',
      title: 'Оливкова олія Extra Virgin Monini Classico',
      brand: 'Monini',
      storeId: 'novus',
      category: 'oils_butter',
      oldPrice: 449.0,
      newPrice: 289.0,
      unit: '500 мл',
      pricePerBaseUnit: '578.00 ₴/л',
      startOffset: 2,
      endOffset: 10,
      promoType: 'Скоро: Італійський тиждень',
      loyaltyRequired: true,
      conditions: [
        'Спеціальна пропозиція для власників картки NOVUS Plus.',
        'Максимум 2 пляшки в одному чеку у магазинах Києва.',
      ],
    },
    {
      id: 'silpo-butter-1',
      title: 'Масло вершкове Ферма Екстра 82.5%',
      brand: 'Ферма',
      storeId: 'silpo',
      category: 'oils_butter',
      oldPrice: 119.0,
      newPrice: 84.9,
      unit: '180 г',
      pricePerBaseUnit: '471.67 ₴/кг',
      startOffset: -1,
      endOffset: 5,
      promoType: 'Ціна тижня',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах «Сільпо» в м. Київ за наявності товару.',
        'Максимум 5 пачок в один чек.',
      ],
    },

    // --- МОЛОЧНІ ПРОДУКТИ ---
    {
      id: 'fora-dairy-1',
      title: 'Молоко ультрапастеризоване Яготинське 2.6%',
      brand: 'Яготинське',
      storeId: 'fora',
      category: 'dairy',
      oldPrice: 54.5,
      newPrice: 39.9,
      unit: '900 г',
      pricePerBaseUnit: '44.33 ₴/кг',
      startOffset: -3,
      endOffset: 3,
      promoType: 'Товар тижня',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах «Фора» в м. Київ.',
        'Акційна ціна вказана за упаковку Tetra Pak 900 г.',
      ],
    },
    {
      id: 'novus-dairy-1',
      title: 'Сир твердий Комо Тенеро 50%',
      brand: 'Комо',
      storeId: 'novus',
      category: 'dairy',
      oldPrice: 92.9,
      newPrice: 64.9,
      unit: '150 г',
      pricePerBaseUnit: '432.67 ₴/кг',
      startOffset: -1,
      endOffset: 6,
      promoType: 'Знижка тижня',
      loyaltyRequired: false,
      conditions: [
        'Доступно в торговельних залах Києва та при замовленні через Zakaz.ua.',
        'Нараховуються стандартні 1% бонусів на картку NOVUS Plus.',
      ],
    },
    {
      id: 'silpo-dairy-1',
      title: 'Сир брі President м’який 60%',
      brand: 'President',
      storeId: 'silpo',
      category: 'dairy',
      oldPrice: 164.0,
      newPrice: 109.0,
      unit: '200 г',
      pricePerBaseUnit: '545.00 ₴/кг',
      startOffset: 2,
      endOffset: 9,
      promoType: 'Майбутня «Ціна тижня»',
      loyaltyRequired: false,
      conditions: [
        'Акція стартує з найближчого четверга з 08:00 у всіх київських магазинах мережі.',
        'Кількість акційного товару обмежена складськими запасами.',
      ],
    },
    {
      id: 'varus-dairy-1',
      title: 'Йогурт грецький Молокія білий 2.5%',
      brand: 'Молокія',
      storeId: 'varus',
      category: 'dairy',
      oldPrice: 52.9,
      newPrice: 36.9,
      unit: '300 г',
      pricePerBaseUnit: '123.00 ₴/кг',
      startOffset: 3,
      endOffset: 10,
      promoType: 'Скоро: Тиждень молочки',
      loyaltyRequired: true,
      conditions: [
        'Знижка активується автоматично при пред’явленні картки VARUS PERFECT.',
        'Діє на всю лінійку білих йогуртів Молокія 300 г.',
      ],
    },

    // --- КРУПИ ---
    {
      id: 'auchan-grains-1',
      title: 'Рис басматі пропарений Auchan',
      brand: 'Auchan',
      storeId: 'auchan',
      category: 'grains',
      oldPrice: 119.0,
      newPrice: 79.9,
      unit: '1 кг',
      pricePerBaseUnit: '79.90 ₴/кг',
      startOffset: -3,
      endOffset: 5,
      promoType: 'Червоний цінник',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх гіпермаркетах Ашан у Києві (Почайна, Біличі, Лісова, Сосніних, Rive Gauche).',
        'Також доступно для самовивозу через Pick Up Point.',
      ],
    },
    {
      id: 'atb-grains-1',
      title: 'Крупа гречана ядриця Розумний Вибір',
      brand: 'Розумний Вибір',
      storeId: 'atb',
      category: 'grains',
      oldPrice: 44.9,
      newPrice: 31.9,
      unit: '1 кг',
      pricePerBaseUnit: '31.90 ₴/кг',
      startOffset: -2,
      endOffset: 4,
      promoType: 'Економія',
      loyaltyRequired: false,
      conditions: [
        'Діє в усіх магазинах АТБ у м. Київ.',
        'Максимум 5 кг в один чек за акційною ціною.',
      ],
    },
    {
      id: 'fora-grains-1',
      title: 'Крупа булгур Хуторок добірний',
      brand: 'Хуторок',
      storeId: 'fora',
      category: 'grains',
      oldPrice: 69.9,
      newPrice: 47.9,
      unit: '800 г',
      pricePerBaseUnit: '59.88 ₴/кг',
      startOffset: 1,
      endOffset: 8,
      promoType: 'Скоро: Товар тижня',
      loyaltyRequired: false,
      conditions: [
        'Акція стартує завтра в усіх супермаркетах «Фора» в Києві.',
        'Без обмежень на кількість упаковок у чеку.',
      ],
    },
    {
      id: 'varus-grains-1',
      title: 'Пластівці вівсяні Nordic цільнозернові',
      brand: 'Nordic',
      storeId: 'varus',
      category: 'grains',
      oldPrice: 129.0,
      newPrice: 89.9,
      unit: '600 г',
      pricePerBaseUnit: '149.83 ₴/кг',
      startOffset: -1,
      endOffset: 5,
      promoType: 'Різномаїжжя знижок',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах VARUS м. Києва та на varus.ua.',
      ],
    },

    // --- М'ЯСО ТА ПТИЦЯ ---
    {
      id: 'silpo-meat-1',
      title: 'Філе куряче охолоджене Наша Ряба',
      brand: 'Наша Ряба',
      storeId: 'silpo',
      category: 'meat',
      oldPrice: 219.0,
      newPrice: 159.0,
      unit: '1 кг',
      pricePerBaseUnit: '159.00 ₴/кг',
      startOffset: -2,
      endOffset: 4,
      promoType: 'Ціна тижня',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах «Сільпо» в м. Київ за наявності акційного товару.',
        'Максимум 5 кг в один чек на одного покупця.',
      ],
    },
    {
      id: 'novus-meat-1',
      title: 'Стейк зі свинячого ошийка охолоджений',
      brand: 'Майстри Смаку Novus',
      storeId: 'novus',
      category: 'meat',
      oldPrice: 289.0,
      newPrice: 219.0,
      unit: '1 кг',
      pricePerBaseUnit: '219.00 ₴/кг',
      startOffset: -3,
      endOffset: 4,
      promoType: 'Вигідна пропозиція',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах та гіпермаркетах NOVUS м. Києва, окрім формату Мі Маркет.',
        'Акція поширюється на вагове охолоджене м’ясо власного розрубу.',
      ],
    },
    {
      id: 'varus-meat-1',
      title: 'Гомілка індича охолоджена',
      brand: 'Індичка України',
      storeId: 'varus',
      category: 'meat',
      oldPrice: 179.9,
      newPrice: 129.9,
      unit: '1 кг',
      pricePerBaseUnit: '129.90 ₴/кг',
      startOffset: -2,
      endOffset: 4,
      promoType: 'Різномаїжжя знижок',
      loyaltyRequired: false,
      conditions: [
        'Діє у супермаркетах VARUS в Києві та при онлайн-замовленні на varus.ua.',
        'Максимальна кількість за акційною ціною — 4 кг на чек.',
      ],
    },

    // --- РИБА ТА МОРЕПРОДУКТИ ---
    {
      id: 'silpo-fish-1',
      title: 'Лосось слабосолоний філе-шматок Norven',
      brand: 'Norven',
      storeId: 'silpo',
      category: 'fish',
      oldPrice: 289.0,
      newPrice: 199.0,
      unit: '180 г',
      pricePerBaseUnit: '1105.56 ₴/кг',
      startOffset: -1,
      endOffset: 5,
      promoType: 'Ціна тижня',
      loyaltyRequired: false,
      conditions: [
        'Діє при купівлі в торговельному залі та на самовивіз у Києві.',
        'Знижка автоматично застосовується на касі.',
      ],
    },
    {
      id: 'fora-fish-1',
      title: 'Креветки варено-морожені королівські 40/60',
      brand: 'Водний Світ',
      storeId: 'fora',
      category: 'fish',
      oldPrice: 439.0,
      newPrice: 299.0,
      unit: '1 кг',
      pricePerBaseUnit: '299.00 ₴/кг',
      startOffset: -1,
      endOffset: 5,
      promoType: 'Суперціна',
      loyaltyRequired: true,
      conditions: [
        'Лише для учасників програми «Фора Club» при скануванні мобільного застосунку.',
        'Глазур не більше 20%, ваговий товар.',
      ],
    },
    {
      id: 'auchan-fish-1',
      title: 'Скумбрія атлантична свіжоморожена непатрана',
      brand: 'Ашан Риба',
      storeId: 'auchan',
      category: 'fish',
      oldPrice: 199.0,
      newPrice: 139.0,
      unit: '1 кг',
      pricePerBaseUnit: '139.00 ₴/кг',
      startOffset: -1,
      endOffset: 6,
      promoType: 'Ціна гіпермаркету',
      loyaltyRequired: false,
      conditions: [
        'Ваговий товар, ціна за 1 кг.',
        'Кількість акційної риби обмежена щоденною поставкою.',
      ],
    },

    // --- ІКРА ---
    {
      id: 'silpo-caviar-1',
      title: 'Ікра лососева зерниста горбуші Lemberg',
      brand: 'Lemberg',
      storeId: 'silpo',
      category: 'caviar',
      oldPrice: 549.0,
      newPrice: 369.0,
      unit: '100 г',
      pricePerBaseUnit: '3690.00 ₴/кг',
      startOffset: -2,
      endOffset: 5,
      promoType: 'Власний імпорт',
      loyaltyRequired: true,
      conditions: [
        'Спеціальна ціна за карткою «Власний Рахунок» або QR-кодом у застосунку Сільпо.',
        'Максимум 3 банки в один чек. Охолоджений продукт (Аляска).',
      ],
    },
    {
      id: 'novus-caviar-1',
      title: 'Ікра червона лососева Шаланда Преміум ж/б',
      brand: 'Шаланда',
      storeId: 'novus',
      category: 'caviar',
      oldPrice: 489.0,
      newPrice: 329.0,
      unit: '100 г',
      pricePerBaseUnit: '3290.00 ₴/кг',
      startOffset: -1,
      endOffset: 6,
      promoType: 'Святкова пропозиція',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах NOVUS у Києві за наявності в холодильній вітрині.',
        'Сорт 1, без додавання консервантів.',
      ],
    },
    {
      id: 'auchan-caviar-1',
      title: 'Ікра червона форелі Norven склобанка',
      brand: 'Norven',
      storeId: 'auchan',
      category: 'caviar',
      oldPrice: 389.0,
      newPrice: 259.0,
      unit: '80 г',
      pricePerBaseUnit: '3237.50 ₴/кг',
      startOffset: 2,
      endOffset: 11,
      promoType: 'Скоро: Великий каталог',
      loyaltyRequired: true,
      conditions: [
        'Діє за карткою «Мій Ашан» у всіх гіпермаркетах Києва.',
        'Додатково нараховується 5% бонусами на картку лояльності.',
      ],
    },
    {
      id: 'atb-caviar-1',
      title: 'Ікра тріски делікатесна Водний Світ',
      brand: 'Водний Світ',
      storeId: 'atb',
      category: 'caviar',
      oldPrice: 89.9,
      newPrice: 59.9,
      unit: '120 г',
      pricePerBaseUnit: '499.17 ₴/кг',
      startOffset: 1,
      endOffset: 8,
      promoType: 'Скоро: Акція «7 днів»',
      loyaltyRequired: false,
      conditions: [
        'Акція стартує завтра в усіх дискаунтерах АТБ у Києві.',
        'Додаткова знижка -5% при оплаті «Карткою АТБ».',
      ],
    },

    // --- СОКИ ---
    {
      id: 'fora-juice-1',
      title: 'Сік апельсиновий Sandora 100% з м’якоттю',
      brand: 'Sandora',
      storeId: 'fora',
      category: 'juices',
      oldPrice: 78.9,
      newPrice: 52.9,
      unit: '950 мл',
      pricePerBaseUnit: '55.68 ₴/л',
      startOffset: -2,
      endOffset: 4,
      promoType: 'Товар тижня',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх супермаркетах «Фора» в Києві.',
        'Також акція поширюється на смаки «Томат» та «Мультивітамін».',
      ],
    },
    {
      id: 'varus-juice-1',
      title: 'Сік яблучно-виноградний прямого віджиму Galicia',
      brand: 'Galicia',
      storeId: 'varus',
      category: 'juices',
      oldPrice: 84.5,
      newPrice: 57.9,
      unit: '1 л',
      pricePerBaseUnit: '57.90 ₴/л',
      startOffset: -1,
      endOffset: 5,
      promoType: 'Суперціна',
      loyaltyRequired: false,
      conditions: [
        '100% сік прямого віджиму без додавання цукру.',
        'Діє у всіх магазинах VARUS в Києві.',
      ],
    },
    {
      id: 'atb-juice-1',
      title: 'Сік томатний Rich з морською сіллю',
      brand: 'Rich',
      storeId: 'atb',
      category: 'juices',
      oldPrice: 79.9,
      newPrice: 54.9,
      unit: '1 л',
      pricePerBaseUnit: '54.90 ₴/л',
      startOffset: -3,
      endOffset: 2,
      promoType: 'Економія',
      loyaltyRequired: false,
      conditions: [
        'Діє в усіх магазинах АТБ у Києві до завершення акційного тижня.',
      ],
    },
    {
      id: 'silpo-juice-1',
      title: 'Сік гранатовий прямого віджиму Премія скло',
      brand: 'Премія',
      storeId: 'silpo',
      category: 'juices',
      oldPrice: 139.0,
      newPrice: 89.9,
      unit: '1 л',
      pricePerBaseUnit: '89.90 ₴/л',
      startOffset: 3,
      endOffset: 9,
      promoType: 'Скоро: Вікенд-знижка',
      loyaltyRequired: true,
      conditions: [
        'Діє для учасників програми «Власний Рахунок» з п’ятниці по неділю.',
        'До 6 пляшок в один чек.',
      ],
    },

    // --- РОШЕН ---
    {
      id: 'roshen-butter-1',
      title: 'Масло солодковершкове Екстра ROSHEN 82.5%',
      brand: 'ROSHEN',
      storeId: 'roshen',
      category: 'oils_butter',
      oldPrice: 124.0,
      newPrice: 86.9,
      unit: '200 г',
      pricePerBaseUnit: '434.50 ₴/кг',
      startOffset: -2,
      endOffset: 5,
      promoType: 'Фірмова ціна',
      loyaltyRequired: false,
      conditions: [
        'Діє у всіх фірмових магазинах ROSHEN у м. Київ.',
        'Власне виробництво Вінницького молочного заводу ROSHEN.',
        'Максимум 4 пачки в один чек за акційною ціною.',
      ],
    },
    {
      id: 'roshen-dairy-1',
      title: 'Молоко згущене незбиране з цукром ROSHEN 8.5%',
      brand: 'ROSHEN',
      storeId: 'roshen',
      category: 'dairy',
      oldPrice: 76.5,
      newPrice: 52.9,
      unit: '290 г',
      pricePerBaseUnit: '182.41 ₴/кг',
      startOffset: -1,
      endOffset: 6,
      promoType: 'Тиждень вигоди',
      loyaltyRequired: false,
      conditions: [
        'Діє у фірмових магазинах ROSHEN у Києві та при замовленні через Glovo.',
        'Знижка застосовується автоматично на касі.',
      ],
    },
    {
      id: 'roshen-dairy-2',
      title: 'Вершки ультрапастеризовані ROSHEN 33% для збивання',
      brand: 'ROSHEN',
      storeId: 'roshen',
      category: 'dairy',
      oldPrice: 138.0,
      newPrice: 94.9,
      unit: '500 г',
      pricePerBaseUnit: '189.80 ₴/кг',
      startOffset: 2,
      endOffset: 9,
      promoType: 'Скоро: Кондитерський тиждень',
      loyaltyRequired: false,
      conditions: [
        'Акція стартує через 2 дні у всіх фірмових магазинах ROSHEN м. Києва.',
        'Кількість акційного товару обмежена складськими запасами.',
      ],
    },
  ];

  const storeMap = Object.fromEntries(STORES.map((s) => [s.id, s]));

  return raw.map((item) => {
    const startDate = offsetDate(item.startOffset);
    const endDate = offsetDate(item.endOffset);
    const discountPercent = Math.round(((item.oldPrice - item.newPrice) / item.oldPrice) * 100);
    const savings = Number((item.oldPrice - item.newPrice).toFixed(2));
    return {
      id: item.id,
      title: item.title,
      brand: item.brand,
      storeId: item.storeId,
      storeName: storeMap[item.storeId]?.name || item.storeId,
      category: item.category,
      oldPrice: item.oldPrice,
      newPrice: item.newPrice,
      discountPercent,
      savings,
      unit: item.unit,
      pricePerBaseUnit: item.pricePerBaseUnit,
      startDate,
      endDate,
      promoType: item.promoType,
      loyaltyRequired: item.loyaltyRequired,
      conditions: item.conditions,
      source: 'fallback',
    };
  });
}
