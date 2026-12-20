/* Каталог: фильтрация по категориям и акциям, поиск, сортировка, пагинация. */
document.addEventListener('DOMContentLoaded', async () => {
  const { productCard, breadcrumbs, escapeHtml } = window.Copper;
  const PER_PAGE = 9;
  const grid = document.getElementById('catalog-grid');
  const pillsEl = document.getElementById('filter-pills');
  const countEl = document.getElementById('results-count');
  const pagEl = document.getElementById('pagination');
  const searchForm = document.getElementById('catalog-search');
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const crumbsEl = document.getElementById('breadcrumbs');

  let all = await window.CopperAPI.getProducts();
  let params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('category') || '';
  let activeBadge = params.get('badge') || '';
  let search = params.get('search') || '';
  let sort = params.get('sort') || 'popular';
  let page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  searchInput.value = search;
  sortSelect.value = sort;

  const CATEGORY_TITLES = {
    'essential-oils': 'Для эфирных масел',
    hydrolats: 'Для гидролатов',
    'copper-cookware': 'Медная посуда',
    accessories: 'Аксессуары из меди',
    'custom-order': 'Индивидуальный заказ',
    discounts: 'Скидки и предложения',
  };
  const BADGE_TITLES = { hit: 'Хиты продаж', new: 'Новинки', recommended: 'Мы рекомендуем', sale: 'Скидки' };

  function syncUrl() {
    const p = new URLSearchParams();
    if (activeCategory) p.set('category', activeCategory);
    if (activeBadge) p.set('badge', activeBadge);
    if (search) p.set('search', search);
    if (sort !== 'popular') p.set('sort', sort);
    if (page > 1) p.set('page', String(page));
    const qs = p.toString();
    window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
  }

  function renderPills() {
    const cats = [
      { slug: '', title: 'Все товары' },
      { slug: 'essential-oils', title: 'Для эфирных масел' },
      { slug: 'hydrolats', title: 'Для гидролатов' },
      { slug: 'copper-cookware', title: 'Медная посуда' },
      { slug: 'accessories', title: 'Аксессуары из меди' },
      { slug: 'sale', title: 'Скидки' },
    ];
    pillsEl.innerHTML = cats.map((c) => {
      const active = c.slug === 'sale' ? activeBadge === 'sale' : activeCategory === c.slug && !activeBadge;
      return `<button type="button" data-cat="${c.slug}" class="${active ? 'is-active' : ''}">${c.title}</button>`;
    }).join('');
  }

  function renderBreadcrumbs() {
    const items = [{ label: 'Главная', href: 'index.html' }, { label: 'Каталог', href: 'catalog.html' }];
    const label = activeCategory ? CATEGORY_TITLES[activeCategory] : activeBadge ? BADGE_TITLES[activeBadge] : 'Все товары';
    if (label && (activeCategory || activeBadge || search)) items.push({ label });
    crumbsEl.innerHTML = breadcrumbs(items);
  }

  function filtered() {
    let list = [...all];
    if (activeBadge === 'sale') list = list.filter((p) => p.is_sale);
    else if (activeBadge === 'hit') list = list.filter((p) => p.is_hit);
    else if (activeBadge === 'new') list = list.filter((p) => p.is_new);
    else if (activeBadge === 'recommended') list = list.filter((p) => p.is_recommended);
    if (activeCategory) list = list.filter((p) => p.category_slug === activeCategory);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
    }
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    else list.sort((a, b) => Number(b.is_hit) - Number(a.is_hit) || a.id - b.id);
    return list;
  }

  function render() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > pages) page = pages;
    const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    countEl.textContent = list.length ? `Показано ${(page - 1) * PER_PAGE + 1}–${(page - 1) * PER_PAGE + slice.length} из ${list.length} товаров` : 'Ничего не найдено';
    grid.innerHTML = slice.length
      ? slice.map(productCard).join('')
      : `<div class="empty-state" style="grid-column:1/-1"><h3>По вашему запросу ничего не найдено</h3><p>Попробуйте изменить запрос или сбросить фильтры.</p><br><button class="btn" type="button" id="reset-filters">Сбросить фильтры</button></div>`;
    const reset = document.getElementById('reset-filters');
    if (reset) reset.addEventListener('click', () => { activeCategory = ''; activeBadge = ''; search = ''; page = 1; searchInput.value = ''; syncUrl(); renderPills(); renderBreadcrumbs(); render(); });
    pagEl.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) => i + 1).map((n) => `<button type="button" data-page="${n}" class="${n === page ? 'is-active' : ''}">${n}</button>`).join('') : '';
    syncUrl();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  pillsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    const val = btn.dataset.cat;
    activeBadge = val === 'sale' ? 'sale' : '';
    activeCategory = val === 'sale' ? '' : val;
    page = 1;
    renderPills();
    renderBreadcrumbs();
    render();
  });

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    search = searchInput.value.trim();
    page = 1;
    renderBreadcrumbs();
    render();
  });
  searchInput.addEventListener('search', () => {
    if (searchInput.value === '' && search !== '') { search = ''; page = 1; render(); }
  });

  sortSelect.addEventListener('change', () => { sort = sortSelect.value; page = 1; render(); });

  pagEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-page]');
    if (!btn) return;
    page = Number(btn.dataset.page);
    render();
  });

  renderPills();
  renderBreadcrumbs();
  render();
});
