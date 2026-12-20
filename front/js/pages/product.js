/* Карточка товара: галерея, выбор количества, покупка, отзывы, похожие товары. */
document.addEventListener('DOMContentLoaded', async () => {
  const { productCard, reviewCard, breadcrumbs, money, escapeHtml, param, formatDate, toast } = window.Copper;
  const root = document.getElementById('product-root');
  const crumbsEl = document.getElementById('breadcrumbs');
  const id = param('id') || '1';

  const CATEGORY_IMAGES = {
    'essential-oils': 'images/figma/cat-oils.webp',
    hydrolats: 'images/figma/cat-hydrolats.webp',
    'copper-cookware': 'images/figma/cat-copper.webp',
    accessories: 'images/figma/cat-accessories.webp',
    'custom-order': 'images/figma/cat-custom.webp',
  };
  const CATEGORY_TITLES = {
    'essential-oils': 'Для эфирных масел', hydrolats: 'Для гидролатов', 'copper-cookware': 'Медная посуда',
    accessories: 'Аксессуары из меди', 'custom-order': 'Индивидуальный заказ', discounts: 'Скидки и предложения',
  };

  let product;
  try {
    product = await window.CopperAPI.getProductById(id);
  } catch (e) {
    root.innerHTML = `<div class="empty-state"><h3>Товар не найден</h3><p>Возможно, он был снят с продажи.</p><br><a class="btn" href="catalog.html">Перейти в каталог</a></div>`;
    return;
  }
  document.title = `${product.title} — COPPER PRO`;
  const all = await window.CopperAPI.getProducts();
  const demoProduct = (window.COPPER_DEMO?.products || []).find((p) => Number(p.id) === Number(product.id)) || {};
  product = { ...demoProduct, ...product };

  crumbsEl.innerHTML = breadcrumbs([
    { label: 'Главная', href: 'index.html' },
    { label: 'Каталог', href: 'catalog.html' },
    { label: CATEGORY_TITLES[product.category_slug] || 'Товар', href: `catalog.html?category=${product.category_slug}` },
    { label: product.title },
  ]);

  const hasOld = product.old_price && Number(product.old_price) > Number(product.price);
  const gallery = [product.image_url];
  const catImg = CATEGORY_IMAGES[product.category_slug];
  if (catImg && catImg !== product.image_url) gallery.push(catImg);
  const stock = product.stock ?? 10;
  const sku = product.sku || `CP-${String(product.id).padStart(4, '0')}`;

  root.innerHTML = `
    <div class="product-main">
      <div class="product-gallery">
        <div class="thumbs" id="gallery-thumbs">
          ${gallery.map((src, i) => `<button type="button" data-src="${src}" class="${i === 0 ? 'is-active' : ''}" aria-label="Фото ${i + 1}"><img src="${src}" alt=""></button>`).join('')}
        </div>
        <div class="main-image">
          ${product.is_sale ? '<span class="sale-badge">Sale</span>' : ''}
          <img id="main-image" src="${gallery[0]}" alt="${escapeHtml(product.title)}">
        </div>
      </div>

      <div class="product-info">
        <h1 class="product-title">${escapeHtml(product.title)}</h1>
        <div class="product-meta-row">
          <span class="stock">${stock > 0 ? 'В наличии' : 'Под заказ'}</span>
          <span class="sku">Артикул: ${escapeHtml(sku)}</span>
        </div>
        <div class="product-desc-label">Описание</div>
        <p class="product-desc">${escapeHtml(product.description || product.full_description || '')}</p>

        <div class="product-price-block">
          <span class="label">Цена</span>
          <span class="current">${money(product.price)}</span>
          ${hasOld ? `<span class="old">${money(product.old_price)}</span>` : ''}
        </div>

        <div class="product-buy-row">
          <div class="qty" role="group" aria-label="Количество">
            <button type="button" id="qty-minus" aria-label="Уменьшить">−</button>
            <span class="value" id="qty-value">1</span>
            <button type="button" id="qty-plus" aria-label="Увеличить">+</button>
          </div>
          <button class="btn btn--wide" type="button" id="buy-btn" ${stock <= 0 ? 'disabled' : ''}>Купить</button>
          <button class="btn btn--ghost btn--sm" type="button" data-wishlist-toggle="${product.id}" style="min-height:50px">♡ В избранное</button>
        </div>

        <div class="share-row">
          <span>Поделиться:</span>
          <a href="#" aria-label="Twitter" data-share="twitter">${window.Copper.icon('twitter')}</a>
          <a href="#" aria-label="Facebook" data-share="facebook">${window.Copper.icon('facebook')}</a>
          <a href="#" aria-label="Telegram" data-share="telegram">${window.Copper.icon('telegram')}</a>
        </div>
      </div>
    </div>

    <!-- Описание -->
    <section class="product-tabs">
      <div class="tab-nav">
        <button type="button" class="is-active" data-tab="desc">Описание</button>
        <button type="button" data-tab="specs">Характеристики</button>
        <button type="button" data-tab="delivery">Доставка и оплата</button>
      </div>
      <div class="tab-panel is-active" data-panel="desc">
        <p>${escapeHtml(product.full_description || product.description || '')}</p>
        <h3>Особенности</h3>
        <ul>
          <li>Пищевая медь марки М1 (чистота не менее 99,9%).</li>
          <li>Ручная сборка и лужение оловом пищевого класса.</li>
          <li>Толстые стенки: равномерный нагрев и долгое сохранение тепла.</li>
          <li>Гарантия 2 года на оборудование и посуду.</li>
        </ul>
      </div>
      <div class="tab-panel" data-panel="specs">
        <h3>Технические характеристики</h3>
        <ul>
          <li>Артикул: ${escapeHtml(sku)}.</li>
          <li>Материал: медь М1, лужение оловом.</li>
          <li>Категория: ${escapeHtml(CATEGORY_TITLES[product.category_slug] || '')}.</li>
          <li>Наличие: ${stock > 0 ? `${stock} шт. на складе` : 'изготавливается под заказ'}.</li>
          <li>Страна производства: Украина.</li>
        </ul>
      </div>
      <div class="tab-panel" data-panel="delivery">
        <h3>Доставка и оплата</h3>
        <p>Бесплатная доставка по всему миру при заказе от 5 000 руб. Стандартные позиции отправляются в течение 1–2 рабочих дней. Доступны самовывоз из Киева, «Новая почта» и курьерская доставка. Оплата при получении или онлайн картой.</p>
      </div>
    </section>`;

  // Галерея
  const thumbs = document.getElementById('gallery-thumbs');
  thumbs.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-src]');
    if (!btn) return;
    document.getElementById('main-image').src = btn.dataset.src;
    thumbs.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
  });

  // Количество и покупка
  let qty = 1;
  const qtyValue = document.getElementById('qty-value');
  document.getElementById('qty-minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); qtyValue.textContent = qty; });
  document.getElementById('qty-plus').addEventListener('click', () => { qty = Math.min(Math.max(stock, 1), qty + 1); qtyValue.textContent = qty; });
  document.getElementById('buy-btn').addEventListener('click', () => {
    window.Copper.addToCart(product, qty);
    setTimeout(() => { window.location.href = 'cart.html'; }, 250);
  });

  // Вкладки описания
  document.querySelectorAll('.tab-nav button').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-nav button').forEach((b) => b.classList.toggle('is-active', b === btn));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('is-active', p.dataset.panel === btn.dataset.tab));
  }));

  // Поделиться (нативный Web Share API с фолбэком)
  document.querySelectorAll('[data-share]').forEach((a) => a.addEventListener('click', async (e) => {
    e.preventDefault();
    const shareData = { title: product.title, text: `COPPER PRO — ${product.title}`, url: window.location.href };
    if (navigator.share) { try { await navigator.share(shareData); } catch { /* отменено пользователем */ } }
    else { try { await navigator.clipboard.writeText(window.location.href); toast('Ссылка на товар скопирована'); } catch { toast('Ссылка: ' + window.location.href, 'info'); } }
  }));

  // Отзывы
  const reviews = await window.CopperAPI.getReviews();
  const storedReviews = JSON.parse(localStorage.getItem('copper_reviews_' + product.id) || '[]');
  const reviewsGrid = document.getElementById('product-reviews-grid');
  function renderReviews() {
    reviewsGrid.innerHTML = [...storedReviews, ...reviews].slice(0, 6).map(reviewCard).join('');
  }
  renderReviews();
  const reviewToggle = document.getElementById('review-toggle');
  const reviewForm = document.getElementById('review-form');
  reviewToggle.addEventListener('click', () => { reviewForm.classList.toggle('hidden'); reviewForm.style.display = 'flex'; reviewForm.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('review-name').value.trim();
    const content = document.getElementById('review-text').value.trim();
    if (!name || !content) return;
    storedReviews.unshift({ id: Date.now(), author_name: name, date_text: formatDate(), content, avatar_url: 'images/figma/avatar-small.webp' });
    localStorage.setItem('copper_reviews_' + product.id, JSON.stringify(storedReviews));
    reviewForm.reset();
    reviewForm.classList.add('hidden');
    renderReviews();
    toast('Спасибо за отзыв! Он уже опубликован.');
  });

  // Похожие товары
  const related = all.filter((p) => p.category_slug === product.category_slug && Number(p.id) !== Number(product.id));
  for (const p of all) {
    if (related.length >= 3) break;
    if (Number(p.id) !== Number(product.id) && !related.includes(p)) related.push(p);
  }
  document.getElementById('related-grid').innerHTML = related.slice(0, 3).map(productCard).join('');
});
