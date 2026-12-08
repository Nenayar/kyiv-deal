const STORAGE_KEY = 'kyiv_deals_shopping_list_v1';

const state = {
  meta: null,
  deals: [],
  filters: {
    status: 'all',
    stores: new Set(),
    categories: new Set(),
    q: '',
    minDiscount: 0,
    maxPrice: '',
    noLoyaltyOnly: false,
    sort: 'discount_desc',
  },
  shoppingList: loadShoppingList(),
};

const els = {
  countAll: document.getElementById('countAll'),
  countActive: document.getElementById('countActive'),
  countUpcoming: document.getElementById('countUpcoming'),
  storeFilters: document.getElementById('storeFilters'),
  categoryFilters: document.getElementById('categoryFilters'),
  minDiscountRange: document.getElementById('minDiscountRange'),
  minDiscountValue: document.getElementById('minDiscountValue'),
  maxPriceInput: document.getElementById('maxPriceInput'),
  noLoyaltyCheck: document.getElementById('noLoyaltyCheck'),
  searchInput: document.getElementById('searchInput'),
  sortSelect: document.getElementById('sortSelect'),
  dealsGrid: document.getElementById('dealsGrid'),
  resultsSummary: document.getElementById('resultsSummary'),
  activeChips: document.getElementById('activeChips'),
  filtersPanel: document.getElementById('filtersPanel'),
  filtersBackdrop: document.getElementById('filtersBackdrop'),
  btnToggleFilters: document.getElementById('btnToggleFilters'),
  btnCloseFilters: document.getElementById('btnCloseFilters'),
  btnApplyFilters: document.getElementById('btnApplyFilters'),
  mobileFilterBadge: document.getElementById('mobileFilterBadge'),
  mobileQuickCategories: document.getElementById('mobileQuickCategories'),
  btnResetFilters: document.getElementById('btnResetFilters'),
  btnSources: document.getElementById('btnSources'),
  syncDot: document.getElementById('syncDot'),
  syncSummary: document.getElementById('syncSummary'),
  sourcesModal: document.getElementById('sourcesModal'),
  sourcesList: document.getElementById('sourcesList'),
  lastUpdatedText: document.getElementById('lastUpdatedText'),
  btnRefreshNow: document.getElementById('btnRefreshNow'),
  dealModal: document.getElementById('dealModal'),
  dealModalBody: document.getElementById('dealModalBody'),
  btnAddDeal: document.getElementById('btnAddDeal'),
  addDealModal: document.getElementById('addDealModal'),
  addDealForm: document.getElementById('addDealForm'),
  addDealError: document.getElementById('addDealError'),
  formStoreSelect: document.getElementById('formStoreSelect'),
  formCategorySelect: document.getElementById('formCategorySelect'),
  btnShoppingList: document.getElementById('btnShoppingList'),
  listCountBadge: document.getElementById('listCountBadge'),
  listDrawerBackdrop: document.getElementById('listDrawerBackdrop'),
  btnCloseDrawer: document.getElementById('btnCloseDrawer'),
  shoppingListBody: document.getElementById('shoppingListBody'),
  listTotalNew: document.getElementById('listTotalNew'),
  listTotalSavings: document.getElementById('listTotalSavings'),
  btnCopyList: document.getElementById('btnCopyList'),
  btnClearList: document.getElementById('btnClearList'),
  toast: document.getElementById('toast'),
};

function loadShoppingList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveShoppingList() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.shoppingList));
  renderShoppingListBadge();
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 2600);
}

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatDateShort(iso) {
  if (!iso) return '';
  const [, m, d] = iso.split('-');
  return `${d}.${m}`;
}

function formatPrice(val) {
  return `${Number(val).toFixed(2)} ₴`;
}

function getStoreMeta(storeId) {
  return state.meta?.stores?.find((s) => s.id === storeId) || {
    id: storeId,
    name: storeId,
    color: '#0f766e',
    bgSoft: '#ccfbf1',
    loyaltyName: 'Картка мережі',
  };
}

function getCategoryMeta(categoryId) {
  return state.meta?.categories?.find((c) => c.id === categoryId) || {
    id: categoryId,
    name: 'Інше',
    icon: '🛒',
  };
}

async function fetchMeta() {
  const res = await fetch('/api/meta');
  if (!res.ok) throw new Error('Не вдалося завантажити метадані');
  state.meta = await res.json();
  renderMetaUI();
}

async function fetchDeals() {
  const params = new URLSearchParams();
  params.set('status', state.filters.status);
  if (state.filters.stores.size > 0) {
    params.set('stores', [...state.filters.stores].join(','));
  }
  if (state.filters.categories.size > 0) {
    params.set('categories', [...state.filters.categories].join(','));
  }
  if (state.filters.q.trim()) {
    params.set('q', state.filters.q.trim());
  }
  if (state.filters.minDiscount > 0) {
    params.set('minDiscount', String(state.filters.minDiscount));
  }
  if (state.filters.maxPrice && Number(state.filters.maxPrice) > 0) {
    params.set('maxPrice', String(state.filters.maxPrice));
  }
  if (state.filters.noLoyaltyOnly) {
    params.set('noLoyaltyOnly', 'true');
  }
  params.set('sort', state.filters.sort);

  const res = await fetch(`/api/deals?${params.toString()}`);
  if (!res.ok) throw new Error('Не вдалося завантажити акції');
  const data = await res.json();
  state.deals = data.deals || [];
  renderDeals();
  renderActiveChips();
}

function renderMetaUI() {
  if (!state.meta) return;
  els.countAll.textContent = state.meta.totals.all;
  els.countActive.textContent = state.meta.totals.active;
  els.countUpcoming.textContent = state.meta.totals.upcoming;

  const liveStores = state.meta.stores.filter((s) => s.sync?.mode === 'live').length;
  els.syncDot.classList.toggle('live', liveStores > 0);
  els.syncSummary.textContent =
    liveStores > 0 ? `Live (${liveStores}/${state.meta.stores.length})` : 'Демо + API';

  // Store filters
  els.storeFilters.innerHTML = state.meta.stores
    .map(
      (store) => `
      <label class="check-item">
        <span class="check-left">
          <input type="checkbox" data-store="${store.id}" ${
            state.filters.stores.has(store.id) ? 'checked' : ''
          } />
          <span class="store-dot" style="background:${store.color}"></span>
          <span>${escapeHtml(store.name)}</span>
        </span>
        <span class="item-count">${store.count}</span>
      </label>
    `
    )
    .join('');

  // Category filters
  els.categoryFilters.innerHTML = state.meta.categories
    .map(
      (cat) => `
      <label class="check-item">
        <span class="check-left">
          <input type="checkbox" data-category="${cat.id}" ${
            state.filters.categories.has(cat.id) ? 'checked' : ''
          } />
          <span>${cat.icon} ${escapeHtml(cat.name)}</span>
        </span>
        <span class="item-count">${cat.count}</span>
      </label>
    `
    )
    .join('');

  renderMobileQuickCategories();

  // Populate Add Deal modal selects
  els.formStoreSelect.innerHTML = state.meta.stores
    .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
    .join('');
  els.formCategorySelect.innerHTML = state.meta.categories
    .map((c) => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`)
    .join('');

  renderSourcesModal();
}

function renderSourcesModal() {
  if (!state.meta) return;
  els.sourcesList.innerHTML = state.meta.stores
    .map((s) => {
      const isLive = s.sync?.mode === 'live';
      return `
        <div class="source-row">
          <div>
            <strong><span class="store-dot" style="display:inline-block;margin-right:6px;background:${s.color}"></span>${escapeHtml(s.name)}</strong>
            <div class="muted-text">${escapeHtml(s.sync?.message || 'Авто-фолбэк')} · ${s.count} акцій</div>
          </div>
          <span class="source-tag ${isLive ? 'live' : 'fallback'}">
            ${isLive ? 'Live API' : 'Демо-фолбэк'}
          </span>
        </div>
      `;
    })
    .join('');

  if (state.meta.lastUpdated) {
    const dt = new Date(state.meta.lastUpdated);
    els.lastUpdatedText.textContent = `Останнє оновлення: ${dt.toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
}

function renderMobileQuickCategories() {
  if (!state.meta || !els.mobileQuickCategories) return;
  const allActive = state.filters.categories.size === 0;
  const pills = [
    `<button type="button" class="qcat-pill ${allActive ? 'active' : ''}" data-qcat="all">Усі</button>`,
    ...state.meta.categories.map(
      (cat) => `
      <button type="button" class="qcat-pill ${
        state.filters.categories.has(cat.id) ? 'active' : ''
      }" data-qcat="${cat.id}">
        <span>${cat.icon}</span>
        <span>${escapeHtml(cat.name)}</span>
      </button>
    `
    ),
  ];
  els.mobileQuickCategories.innerHTML = pills.join('');
}

function updateMobileFilterState() {
  const activeCount =
    state.filters.stores.size +
    state.filters.categories.size +
    (state.filters.minDiscount > 0 ? 1 : 0) +
    (state.filters.maxPrice ? 1 : 0) +
    (state.filters.noLoyaltyOnly ? 1 : 0);

  if (els.mobileFilterBadge) {
    els.mobileFilterBadge.textContent = String(activeCount);
    els.mobileFilterBadge.classList.toggle('hidden', activeCount === 0);
  }
  if (els.btnApplyFilters) {
    els.btnApplyFilters.textContent = `Показати пропозиції (${state.deals.length})`;
  }
}

function openMobileFilters() {
  els.filtersPanel.classList.add('open');
  els.filtersBackdrop?.classList.remove('hidden');
  document.body.classList.add('no-scroll');
}

function closeMobileFilters() {
  els.filtersPanel.classList.remove('open');
  els.filtersBackdrop?.classList.add('hidden');
  document.body.classList.remove('no-scroll');
}

function renderActiveChips() {
  const chips = [];
  if (state.filters.stores.size > 0) {
    for (const id of state.filters.stores) {
      chips.push(`Мережа: ${getStoreMeta(id).name}`);
    }
  }
  if (state.filters.categories.size > 0) {
    for (const id of state.filters.categories) {
      chips.push(getCategoryMeta(id).name);
    }
  }
  if (state.filters.minDiscount > 0) {
    chips.push(`Знижка від ${state.filters.minDiscount}%`);
  }
  if (state.filters.maxPrice) {
    chips.push(`До ${state.filters.maxPrice} ₴`);
  }
  if (state.filters.noLoyaltyOnly) {
    chips.push('Без картки лояльності');
  }
  if (state.filters.q.trim()) {
    chips.push(`Пошук: «${state.filters.q.trim()}»`);
  }

  els.activeChips.innerHTML = chips
    .map((label) => `<span class="active-chip">${escapeHtml(label)}</span>`)
    .join('');
}

function getStatusBadgeHtml(deal) {
  if (deal.status === 'upcoming') {
    const daysText =
      deal.daysUntilStart === 1 ? 'Старт завтра' : `Старт через ${deal.daysUntilStart} дн.`;
    return `<span class="status-badge upcoming">🗓 ${daysText}</span>`;
  }
  if (deal.daysLeft <= 2) {
    const leftText = deal.daysLeft === 0 ? 'Останній день!' : `Ще ${deal.daysLeft} дн.`;
    return `<span class="status-badge ending">⏳ ${leftText}</span>`;
  }
  return `<span class="status-badge active">✓ Діє ще ${deal.daysLeft} дн.</span>`;
}

function isInShoppingList(dealId) {
  return state.shoppingList.some((item) => item.id === dealId);
}

function renderDeals() {
  const count = state.deals.length;
  els.resultsSummary.textContent =
    count === 0 ? 'Нічого не знайдено' : `Знайдено пропозицій: ${count}`;
  updateMobileFilterState();

  if (count === 0) {
    els.dealsGrid.innerHTML = `
      <div class="empty-state">
        <h3>За обраними фільтрами знижок не знайдено</h3>
        <p>Спробуйте зменшити мінімальну знижку, змінити категорію або скинути фільтри.</p>
      </div>
    `;
    return;
  }

  els.dealsGrid.innerHTML = state.deals
    .map((deal) => {
      const store = getStoreMeta(deal.storeId);
      const cat = getCategoryMeta(deal.category);
      const inList = isInShoppingList(deal.id);
      const loyaltyBadge = deal.loyaltyRequired
        ? `<span class="loyalty-pill required">💳 Потрібна картка «${escapeHtml(store.loyaltyName)}»</span>`
        : `<span class="loyalty-pill free">✓ Без картки лояльності</span>`;

      return `
        <article class="deal-card ${deal.status === 'upcoming' ? 'upcoming' : ''}">
          <div class="deal-top">
            <span class="store-badge" style="color:${store.color};background:${store.bgSoft}">
              <span class="store-dot" style="background:${store.color}"></span>
              ${escapeHtml(store.name)}
            </span>
            ${getStatusBadgeHtml(deal)}
          </div>

          <div class="deal-media">
            <img
              src="${escapeHtml(deal.imageUrl)}"
              alt="${escapeHtml(deal.title)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${escapeHtml(deal.fallbackImage)}'"
            />
          </div>

          <div class="deal-meta-row">
            <span>${cat.icon} ${escapeHtml(cat.name)}</span>
            <span class="promo-tag">${escapeHtml(deal.promoType)}</span>
          </div>

          <div>
            <h3 class="deal-title">
              <a
                class="deal-title-link"
                href="${escapeHtml(deal.productUrl)}"
                target="_blank"
                rel="noopener noreferrer"
              >${escapeHtml(deal.title)}</a>
            </h3>
            <div class="deal-unit">${escapeHtml(deal.unit)} · ${escapeHtml(deal.pricePerBaseUnit)}</div>
          </div>

          <div class="price-box">
            <div>
              <div class="price-main">
                <span class="new-price">${formatPrice(deal.newPrice)}</span>
                <span class="old-price">${formatPrice(deal.oldPrice)}</span>
              </div>
              <div class="savings-line">Економія ${formatPrice(deal.savings)}</div>
            </div>
            <div class="discount-badge ${deal.discountPercent >= 30 ? 'hot' : ''}" aria-label="Знижка ${deal.discountPercent} відсотків">
              <span class="discount-label">Знижка</span>
              <span class="discount-value">-${deal.discountPercent}%</span>
            </div>
          </div>

          ${
            store.delivery
              ? `<div class="delivery-strip">
                  <span aria-hidden="true">🚚</span>
                  <span><strong>Доставка по Києву:</strong> ${escapeHtml(store.delivery.short)}</span>
                </div>`
              : ''
          }

          <div class="condition-preview">
            ${loyaltyBadge}
            <div class="deal-dates">
              Період: ${formatDateShort(deal.startDate)} — ${formatDateShort(deal.endDate)}
            </div>
          </div>

          <div class="deal-actions">
            <button type="button" class="btn btn-outline" data-details="${deal.id}">
              Умови акції
            </button>
            <button type="button" class="btn ${inList ? 'btn-in-list' : 'btn-primary'}" data-toggle-list="${deal.id}">
              ${inList ? '✓ У списку' : '+ У список'}
            </button>
          </div>

          <a
            class="store-link-btn"
            href="${escapeHtml(deal.productUrl)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Перейти в магазин «${escapeHtml(store.name)}» ↗
          </a>
        </article>
      `;
    })
    .join('');
}

function openDealModal(dealId) {
  const deal = state.deals.find((d) => d.id === dealId);
  if (!deal) return;
  const store = getStoreMeta(deal.storeId);
  const cat = getCategoryMeta(deal.category);
  const inList = isInShoppingList(deal.id);

  els.dealModalBody.innerHTML = `
    <div class="deal-top" style="margin-bottom:12px;padding-right:36px;">
      <span class="store-badge" style="color:${store.color};background:${store.bgSoft}">
        <span class="store-dot" style="background:${store.color}"></span>
        ${escapeHtml(store.name)} (${store.kyivStoresCount || 'Київ'} магаз. у Києві)
      </span>
      ${getStatusBadgeHtml(deal)}
    </div>

    <div class="modal-media">
      <img
        src="${escapeHtml(deal.imageUrl)}"
        alt="${escapeHtml(deal.title)}"
        onerror="this.onerror=null;this.src='${escapeHtml(deal.fallbackImage)}'"
      />
    </div>

    <h2 id="modalTitle" class="modal-heading">${escapeHtml(deal.title)}</h2>
    <p class="muted-text" style="margin-bottom:14px;">
      ${cat.icon} ${escapeHtml(cat.name)} · ${escapeHtml(deal.brand)} · ${escapeHtml(deal.unit)} (${escapeHtml(deal.pricePerBaseUnit)})
    </p>

    <div class="price-box" style="margin-bottom:16px;">
      <div>
        <div class="price-main">
          <span class="new-price">${formatPrice(deal.newPrice)}</span>
          <span class="old-price">${formatPrice(deal.oldPrice)}</span>
        </div>
        <div class="savings-line">Ви заощаджуєте ${formatPrice(deal.savings)} на одиниці</div>
      </div>
      <div class="discount-badge ${deal.discountPercent >= 30 ? 'hot' : ''}">
        <span class="discount-label">Знижка</span>
        <span class="discount-value">-${deal.discountPercent}%</span>
      </div>
    </div>

    ${
      store.delivery
        ? `<div class="delivery-modal-box">
            <div class="delivery-title">🚚 Доставка по Києву (${escapeHtml(store.delivery.service)})</div>
            <div>${escapeHtml(store.delivery.details)}</div>
          </div>`
        : ''
    }

    <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:16px;font-size:0.9rem;">
      <div><strong>Тип акції:</strong> ${escapeHtml(deal.promoType)}</div>
      <div><strong>Період дії:</strong> ${formatDateShort(deal.startDate)} — ${formatDateShort(deal.endDate)}</div>
      <div><strong>Картка лояльності:</strong> ${
        deal.loyaltyRequired
          ? `Потрібна «${escapeHtml(store.loyaltyName)}»`
          : 'Не потрібна (діє для всіх покупців)'
      }</div>
    </div>

    <div>
      <strong>Умови акції:</strong>
      <ul class="conditions-list">
        ${deal.conditions.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
      </ul>
    </div>

    <div class="modal-footer">
      <a
        class="btn btn-outline"
        href="${escapeHtml(deal.productUrl)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        Відкрити в «${escapeHtml(store.name)}» ↗
      </a>
      <button type="button" class="btn ${inList ? 'btn-in-list' : 'btn-primary'}" id="modalToggleListBtn">
        ${inList ? '✓ Видалити зі списку' : '+ Додати у мій список'}
      </button>
    </div>
  `;

  document.getElementById('modalToggleListBtn').addEventListener('click', () => {
    toggleShoppingListItem(deal);
    openDealModal(deal.id);
  });

  els.dealModal.classList.remove('hidden');
}

function toggleShoppingListItem(deal) {
  const idx = state.shoppingList.findIndex((item) => item.id === deal.id);
  if (idx >= 0) {
    state.shoppingList.splice(idx, 1);
    showToast(`Видалено зі списку: ${deal.title}`);
  } else {
    state.shoppingList.push({
      id: deal.id,
      title: deal.title,
      storeId: deal.storeId,
      storeName: deal.storeName,
      newPrice: deal.newPrice,
      oldPrice: deal.oldPrice,
      savings: deal.savings,
      unit: deal.unit,
      qty: 1,
    });
    showToast(`Додано у список: ${deal.title}`);
  }
  saveShoppingList();
  renderDeals();
  renderShoppingListDrawer();
}

function renderShoppingListBadge() {
  const totalQty = state.shoppingList.reduce((acc, item) => acc + item.qty, 0);
  els.listCountBadge.textContent = String(totalQty);
}

function renderShoppingListDrawer() {
  if (state.shoppingList.length === 0) {
    els.shoppingListBody.innerHTML = `
      <div class="empty-state" style="padding:32px 16px;">
        <h3>Список покупок порожній</h3>
        <p>Натисніть «+ У список» на будь-якій акції, щоб спланувати покупки та побачити загальну економію.</p>
      </div>
    `;
    els.listTotalNew.textContent = '0.00 ₴';
    els.listTotalSavings.textContent = '0.00 ₴';
    return;
  }

  let totalNew = 0;
  let totalSavings = 0;

  els.shoppingListBody.innerHTML = state.shoppingList
    .map((item) => {
      const store = getStoreMeta(item.storeId);
      const lineNew = item.newPrice * item.qty;
      const lineSavings = item.savings * item.qty;
      totalNew += lineNew;
      totalSavings += lineSavings;

      return `
        <div class="list-item">
          <div class="list-item-top">
            <div>
              <span class="store-badge" style="color:${store.color};background:${store.bgSoft};margin-bottom:5px;">
                ${escapeHtml(store.name)}
              </span>
              <div class="list-item-title">${escapeHtml(item.title)}</div>
              <div class="muted-text">${escapeHtml(item.unit)} · ${formatPrice(item.newPrice)} / шт</div>
            </div>
            <button class="link-btn" data-remove-list="${item.id}" style="color:var(--danger)">✕</button>
          </div>
          <div class="list-item-bottom">
            <div class="qty-control">
              <button type="button" data-qty-dec="${item.id}">−</button>
              <strong>${item.qty}</strong>
              <button type="button" data-qty-inc="${item.id}">+</button>
            </div>
            <div style="text-align:right;">
              <strong>${formatPrice(lineNew)}</strong>
              <div class="savings-line">−${formatPrice(lineSavings)}</div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  els.listTotalNew.textContent = formatPrice(totalNew);
  els.listTotalSavings.textContent = formatPrice(totalSavings);
}

function setupEventListeners() {
  // Status tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      state.filters.status = btn.dataset.status;
      fetchDeals();
    });
  });

  // Search with debounce
  let searchTimer;
  els.searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.q = e.target.value;
      fetchDeals();
    }, 200);
  });

  // Sort
  els.sortSelect.addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    fetchDeals();
  });

  // Store & category checkboxes (delegated)
  els.storeFilters.addEventListener('change', (e) => {
    const id = e.target.dataset.store;
    if (!id) return;
    if (e.target.checked) state.filters.stores.add(id);
    else state.filters.stores.delete(id);
    fetchDeals();
  });

  els.categoryFilters.addEventListener('change', (e) => {
    const id = e.target.dataset.category;
    if (!id) return;
    if (e.target.checked) state.filters.categories.add(id);
    else state.filters.categories.delete(id);
    renderMobileQuickCategories();
    fetchDeals();
  });

  // Mobile quick category pills
  els.mobileQuickCategories?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qcat]');
    if (!btn) return;
    const catId = btn.dataset.qcat;
    if (catId === 'all') {
      state.filters.categories.clear();
    } else if (state.filters.categories.has(catId)) {
      state.filters.categories.delete(catId);
    } else {
      state.filters.categories.clear();
      state.filters.categories.add(catId);
    }
    renderMetaUI();
    fetchDeals();
  });

  // Discount slider & quick chips
  const syncDiscountUI = (val) => {
    state.filters.minDiscount = Number(val);
    els.minDiscountRange.value = String(val);
    els.minDiscountValue.textContent = `${val}%`;
    document.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.discount) === Number(val));
    });
    fetchDeals();
  };

  els.minDiscountRange.addEventListener('input', (e) => syncDiscountUI(e.target.value));
  document.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.discount);
      syncDiscountUI(state.filters.minDiscount === target ? 0 : target);
    });
  });

  // Max price
  let priceTimer;
  els.maxPriceInput.addEventListener('input', (e) => {
    clearTimeout(priceTimer);
    priceTimer = setTimeout(() => {
      state.filters.maxPrice = e.target.value;
      fetchDeals();
    }, 250);
  });

  // No loyalty toggle
  els.noLoyaltyCheck.addEventListener('change', (e) => {
    state.filters.noLoyaltyOnly = e.target.checked;
    fetchDeals();
  });

  // Reset filters
  els.btnResetFilters.addEventListener('click', () => {
    state.filters.stores.clear();
    state.filters.categories.clear();
    state.filters.q = '';
    state.filters.minDiscount = 0;
    state.filters.maxPrice = '';
    state.filters.noLoyaltyOnly = false;

    els.searchInput.value = '';
    els.minDiscountRange.value = '0';
    els.minDiscountValue.textContent = '0%';
    els.maxPriceInput.value = '';
    els.noLoyaltyCheck.checked = false;
    document.querySelectorAll('.chip-btn').forEach((b) => b.classList.remove('active'));
    renderMetaUI();
    fetchDeals();
  });

  // Mobile filters bottom sheet
  els.btnToggleFilters.addEventListener('click', openMobileFilters);
  els.btnCloseFilters?.addEventListener('click', closeMobileFilters);
  els.btnApplyFilters?.addEventListener('click', closeMobileFilters);
  els.filtersBackdrop?.addEventListener('click', closeMobileFilters);

  // Deals grid actions
  els.dealsGrid.addEventListener('click', (e) => {
    const detailsBtn = e.target.closest('[data-details]');
    if (detailsBtn) {
      openDealModal(detailsBtn.dataset.details);
      return;
    }
    const listBtn = e.target.closest('[data-toggle-list]');
    if (listBtn) {
      const deal = state.deals.find((d) => d.id === listBtn.dataset.toggleList);
      if (deal) toggleShoppingListItem(deal);
    }
  });

  // Close modals
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close)?.classList.add('hidden');
    });
  });

  [els.dealModal, els.sourcesModal, els.addDealModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  });

  // Sources modal & refresh
  els.btnSources.addEventListener('click', () => {
    renderSourcesModal();
    els.sourcesModal.classList.remove('hidden');
  });

  els.btnRefreshNow.addEventListener('click', async () => {
    els.btnRefreshNow.disabled = true;
    els.btnRefreshNow.textContent = 'Оновлення...';
    try {
      const res = await fetch('/api/refresh', { method: 'POST' });
      const data = await res.json();
      if (data.meta) {
        state.meta = data.meta;
        renderMetaUI();
      }
      await fetchDeals();
      showToast('Дані акцій оновлено');
    } catch {
      showToast('Помилка під час оновлення');
    } finally {
      els.btnRefreshNow.disabled = false;
      els.btnRefreshNow.textContent = '↻ Оновити зараз';
    }
  });

  // Add custom deal modal
  els.btnAddDeal.addEventListener('click', () => {
    const today = new Date().toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    els.addDealForm.startDate.value = today;
    els.addDealForm.endDate.value = nextWeek;
    els.addDealError.classList.add('hidden');
    els.addDealModal.classList.remove('hidden');
  });

  els.addDealForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    els.addDealError.classList.add('hidden');
    const fd = new FormData(els.addDealForm);
    const conditionsRaw = String(fd.get('conditions') || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: fd.get('title'),
      storeId: fd.get('storeId'),
      category: fd.get('category'),
      oldPrice: Number(fd.get('oldPrice')),
      newPrice: Number(fd.get('newPrice')),
      unit: fd.get('unit'),
      startDate: fd.get('startDate'),
      endDate: fd.get('endDate'),
      loyaltyRequired: fd.get('loyaltyRequired') === 'on',
      conditions: conditionsRaw,
    };

    try {
      const res = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Помилка збереження');
      els.addDealForm.reset();
      els.addDealModal.classList.add('hidden');
      await fetchMeta();
      await fetchDeals();
      showToast('Акцію додано до каталогу!');
    } catch (err) {
      els.addDealError.textContent = err.message;
      els.addDealError.classList.remove('hidden');
    }
  });

  // Shopping list drawer
  els.btnShoppingList.addEventListener('click', () => {
    renderShoppingListDrawer();
    els.listDrawerBackdrop.classList.remove('hidden');
  });

  els.btnCloseDrawer.addEventListener('click', () => {
    els.listDrawerBackdrop.classList.add('hidden');
  });

  els.listDrawerBackdrop.addEventListener('click', (e) => {
    if (e.target === els.listDrawerBackdrop) {
      els.listDrawerBackdrop.classList.add('hidden');
    }
  });

  els.shoppingListBody.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-qty-inc]');
    if (inc) {
      const item = state.shoppingList.find((i) => i.id === inc.dataset.qtyInc);
      if (item) {
        item.qty += 1;
        saveShoppingList();
        renderShoppingListDrawer();
      }
      return;
    }
    const dec = e.target.closest('[data-qty-dec]');
    if (dec) {
      const idx = state.shoppingList.findIndex((i) => i.id === dec.dataset.qtyDec);
      if (idx >= 0) {
        if (state.shoppingList[idx].qty > 1) state.shoppingList[idx].qty -= 1;
        else state.shoppingList.splice(idx, 1);
        saveShoppingList();
        renderShoppingListDrawer();
        renderDeals();
      }
      return;
    }
    const rem = e.target.closest('[data-remove-list]');
    if (rem) {
      state.shoppingList = state.shoppingList.filter((i) => i.id !== rem.dataset.removeList);
      saveShoppingList();
      renderShoppingListDrawer();
      renderDeals();
    }
  });

  els.btnClearList.addEventListener('click', () => {
    state.shoppingList = [];
    saveShoppingList();
    renderShoppingListDrawer();
    renderDeals();
    showToast('Список покупок очищено');
  });

  els.btnCopyList.addEventListener('click', async () => {
    if (state.shoppingList.length === 0) return;
    const lines = state.shoppingList.map(
      (i) => `• [${i.storeName}] ${i.title} × ${i.qty} — ${formatPrice(i.newPrice * i.qty)}`
    );
    const total = state.shoppingList.reduce((s, i) => s + i.newPrice * i.qty, 0);
    const savings = state.shoppingList.reduce((s, i) => s + i.savings * i.qty, 0);
    lines.push(`\nРазом: ${formatPrice(total)} (економія ${formatPrice(savings)})`);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Список скопійовано в буфер обміну');
    } catch {
      showToast('Не вдалося скопіювати');
    }
  });

  // Escape closes modals/drawer/mobile filters
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      els.dealModal.classList.add('hidden');
      els.sourcesModal.classList.add('hidden');
      els.addDealModal.classList.add('hidden');
      els.listDrawerBackdrop.classList.add('hidden');
      closeMobileFilters();
    }
  });
}

async function init() {
  setupEventListeners();
  renderShoppingListBadge();
  try {
    await fetchMeta();
    await fetchDeals();
  } catch (err) {
    els.dealsGrid.innerHTML = `<div class="empty-state"><h3>Помилка завантаження</h3><p>${escapeHtml(
      err.message
    )}</p></div>`;
  }
}

init();
