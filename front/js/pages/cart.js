/* Страница корзины: позиции, количество, скидки, доставка и итог. */
document.addEventListener('DOMContentLoaded', async () => {
  const { state, money, escapeHtml, breadcrumbs, productCard, setQty, removeFromCart, FREE_SHIPPING_FROM } = window.Copper;
  const root = document.getElementById('cart-root');
  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([{ label: 'Главная', href: 'index.html' }, { label: 'Корзина' }]);
  const DELIVERY_COST = 150;

  function totals() {
    const subtotal = state.cart.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
    const discount = state.cart.reduce((s, i) => s + (i.is_sale && i.old_price && Number(i.old_price) > Number(i.price) ? (Number(i.old_price) - Number(i.price)) * i.quantity : 0), 0);
    const free = subtotal >= FREE_SHIPPING_FROM || subtotal === 0;
    const delivery = free ? 0 : DELIVERY_COST;
    return { subtotal, discount, delivery, free, total: subtotal + delivery };
  }

  function render() {
    if (!state.cart.length) {
      root.innerHTML = `
        <div class="cart-empty">
          <h3>Ваша корзина пуста</h3>
          <p>Загляните в каталог — там есть дистилляторы, аламбики и медная посуда ручной работы.</p>
          <a class="btn btn--wide" href="catalog.html">Перейти в каталог</a>
        </div>`;
      return;
    }
    const t = totals();
    root.innerHTML = `
      <div class="cart-layout">
        <div class="cart-table">
          <div class="cart-row cart-head">
            <span>Товар</span><span></span><span>Количество</span><span>Цена</span><span></span>
          </div>
          ${state.cart.map((i) => `
            <div class="cart-row" data-id="${i.id}">
              <a class="item-thumb" href="product.html?id=${i.id}"><img src="${i.image_url}" alt="${escapeHtml(i.title)}"></a>
              <div>
                <a class="item-title" href="product.html?id=${i.id}">${escapeHtml(i.title)}</a>
                <div class="item-sku">Артикул: ${escapeHtml(i.sku || 'CP-' + String(i.id).padStart(4, '0'))}</div>
              </div>
              <div class="qty">
                <button type="button" data-qty="-1" aria-label="Уменьшить">−</button>
                <span class="value">${i.quantity}</span>
                <button type="button" data-qty="1" aria-label="Увеличить">+</button>
              </div>
              <div>
                <div class="price ${i.is_sale ? 'is-sale' : ''}">${money(i.price * i.quantity)}</div>
                ${i.is_sale && i.old_price ? `<div class="muted" style="font-size:13px;text-decoration:line-through">${money(i.old_price * i.quantity)}</div>` : ''}
              </div>
              <button class="remove" type="button" data-remove aria-label="Удалить товар">✕</button>
            </div>`).join('')}
        </div>

        <aside class="cart-summary">
          <h3>Итого</h3>
          <div class="summary-row"><span>Товары (${state.cart.reduce((s, i) => s + i.quantity, 0)} шт.)</span><span>${money(t.subtotal)}</span></div>
          ${t.discount > 0 ? `<div class="summary-row" style="color:#9b0000"><span>Скидка</span><span>−${money(t.discount)}</span></div>` : ''}
          <div class="summary-row"><span>Доставка</span><span>${t.free ? 'Бесплатно' : money(t.delivery)}</span></div>
          <div class="free-ship">${t.free ? 'У вас бесплатная доставка!' : `До бесплатной доставки осталось ${money(FREE_SHIPPING_FROM - t.subtotal)}`}</div>
          <div class="summary-row total"><span>К оплате:</span><strong>${money(t.total)}</strong></div>
          <a class="btn" href="checkout.html">Оформить заказ</a>
          <a class="cart-continue" href="catalog.html">← Назад к покупкам</a>
        </aside>
      </div>`;
  }

  root.addEventListener('click', (e) => {
    const row = e.target.closest('.cart-row[data-id]');
    if (!row) return;
    const id = row.dataset.id;
    const item = state.cart.find((i) => String(i.id) === id);
    if (!item) return;
    if (e.target.closest('[data-qty]')) setQty(id, item.quantity + Number(e.target.closest('[data-qty]').dataset.qty));
    if (e.target.closest('[data-remove]')) removeFromCart(id);
  });

  document.addEventListener('copper:cart-changed', render);
  render();

  // Рекомендации
  try {
    const all = await window.CopperAPI.getProducts();
    const rec = all.filter((p) => p.is_recommended).slice(0, 3);
    document.getElementById('recommended-grid').innerHTML = (rec.length ? rec : all.slice(0, 3)).map(productCard).join('');
  } catch (e) { /* необязательный блок */ }
});
