/* Главная страница: категории, подборки товаров, отзывы, преимущества. */
document.addEventListener('DOMContentLoaded', async () => {
  const { productCard, reviewCard, benefitCard, escapeHtml } = window.Copper;
  const CATEGORY_IMAGES = {
    'essential-oils': 'images/figma/cat-oils.webp',
    hydrolats: 'images/figma/cat-hydrolats.webp',
    'copper-cookware': 'images/figma/cat-copper.webp',
    accessories: 'images/figma/cat-accessories.webp',
    'custom-order': 'images/figma/cat-custom.webp',
  };

  const [categories, allProducts, reviews, benefits] = await Promise.all([
    window.CopperAPI.getCategories(),
    window.CopperAPI.getProducts(),
    window.CopperAPI.getReviews(),
    window.CopperAPI.getBenefits(),
  ]);

  // Категории (6 плиток, последняя — акционная)
  const catGrid = document.getElementById('categories-grid');
  if (catGrid) {
    catGrid.innerHTML = categories.map((cat) => {
      if (cat.slug === 'discounts' || cat.badge) {
        return `
        <a class="category-card category-card--promo" href="catalog.html?badge=sale">
          <span class="promo-percent p30">-30 %</span>
          <span class="promo-percent p50">-50 %</span>
          <span class="promo-percent p80">-80 %</span>
          <span class="promo-caption">Скидки и предложения</span>
        </a>`;
      }
      return `
      <a class="category-card" href="catalog.html?category=${encodeURIComponent(cat.slug)}">
        <img src="${CATEGORY_IMAGES[cat.slug] || cat.image_url}" alt="${escapeHtml(cat.title)}" loading="lazy">
        <span class="category-title">${escapeHtml(cat.title)}</span>
        <span class="category-hint">Смотреть каталог →</span>
      </a>`;
    }).join('');
  }

  const pick = (fn, fallback, count = 3) => {
    const list = allProducts.filter(fn).slice(0, count);
    return list.length ? list : fallback.slice(0, count);
  };

  const fill = (id, list) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = list.map(productCard).join('');
  };

  fill('best-sellers-grid', pick((p) => p.is_hit, allProducts));
  fill('new-arrivals-grid', pick((p) => p.is_new, [...allProducts].reverse()));
  fill('recommended-grid', pick((p) => p.is_recommended, allProducts));
  fill('discounts-grid', pick((p) => p.is_sale, allProducts.slice(1)));

  const reviewsEl = document.getElementById('reviews-grid');
  if (reviewsEl) reviewsEl.innerHTML = reviews.map(reviewCard).join('');

  const benefitsEl = document.getElementById('benefits-grid');
  if (benefitsEl) benefitsEl.innerHTML = benefits.map(benefitCard).join('');
});
