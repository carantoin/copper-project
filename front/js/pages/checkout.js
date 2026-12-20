/* Оформление заказа: контактные данные, доставка, оплата, промокод и отправка POST /api/orders. */
document.addEventListener('DOMContentLoaded', () => {
  const { state, money, escapeHtml, breadcrumbs, clearCart, FREE_SHIPPING_FROM, toast } = window.Copper;
  const root = document.getElementById('checkout-root');
  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([{ label: 'Главная', href: 'index.html' }, { label: 'Корзина', href: 'cart.html' }, { label: 'Оформить заказ' }]);

  const DELIVERY_COST = 150;
  const PROMOS = { COPPER10: 10, COPPER20: 20 };
  let promo = null;
  let delivery = 'pickup';
  let payment = 'cash';

  if (!state.cart.length) {
    root.innerHTML = `<div class="cart-empty"><h3>Корзина пуста</h3><p>Добавьте товары, чтобы оформить заказ.</p><br><a class="btn btn--wide" href="catalog.html">Перейти в каталог</a></div>`;
    return;
  }

  function calc() {
    const subtotal = state.cart.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
    const promoDiscount = promo ? Math.round((subtotal * promo.percent) / 100) : 0;
    const loyalty = state.user ? Math.round((subtotal - promoDiscount) * 0.05) : 0;
    const afterDiscount = subtotal - promoDiscount - loyalty;
    const shipping = delivery === 'pickup' || afterDiscount >= FREE_SHIPPING_FROM ? 0 : DELIVERY_COST;
    return { subtotal, promoDiscount, loyalty, shipping, total: afterDiscount + shipping };
  }

  function renderSummary() {
    const t = calc();
    const box = document.getElementById('order-summary');
    if (!box) return;
    box.innerHTML = `
      <h3>Ваш заказ</h3>
      ${state.cart.map((i) => `
        <div class="summary-item">
          <img src="${i.image_url}" alt="">
          <div><div class="name">${escapeHtml(i.title)}</div><div class="qty">${i.quantity} шт. × ${money(i.price)}</div></div>
          <div class="sum">${money(i.price * i.quantity)}</div>
        </div>`).join('')}
      <form class="promo-row" id="promo-form">
        <input type="text" id="promo-input" placeholder="Введите промокод" aria-label="Промокод" value="${promo ? promo.code : ''}">
        <button type="submit">Применить</button>
      </form>
      <div class="summary-row"><span>Товары</span><span>${money(t.subtotal)}</span></div>
      ${t.promoDiscount ? `<div class="summary-row" style="color:#9b0000"><span>Промокод ${promo.code}</span><span>−${money(t.promoDiscount)}</span></div>` : ''}
      ${t.loyalty ? `<div class="summary-row" style="color:#3f6b52"><span>Скидка личного кабинета (5%)</span><span>−${money(t.loyalty)}</span></div>` : ''}
      <div class="summary-row"><span>Доставка</span><span>${t.shipping ? money(t.shipping) : 'Бесплатно'}</span></div>
      <div class="free-ship">${t.shipping === 0 ? 'У вас бесплатная доставка!' : `До бесплатной доставки осталось ${money(FREE_SHIPPING_FROM - (t.subtotal - t.promoDiscount - t.loyalty))}`}</div>
      <div class="summary-row total"><span>Итого</span><strong>${money(t.total)}</strong></div>
      <button class="btn" type="submit" form="checkout-form" id="submit-order">Оформить заказ</button>`;

    document.getElementById('promo-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('promo-input').value.trim().toUpperCase();
      if (!code) { promo = null; renderSummary(); return; }
      if (PROMOS[code]) {
        promo = { code, percent: PROMOS[code] };
        toast(`Промокод ${code} применён: скидка ${PROMOS[code]}%`);
      } else {
        promo = null;
        toast('Промокод не найден. Попробуйте COPPER10 или COPPER20', 'error');
      }
      renderSummary();
    });
  }

  root.innerHTML = `
    <div class="checkout-layout">
      <form id="checkout-form" novalidate>
        ${state.user ? '' : `
        <div class="auth-hint">
          <strong>Уже есть аккаунт или хотите зарегистрироваться?</strong>
          <span class="muted">Войдите в кабинет и получите дополнительную скидку 5%.</span>
          <div class="auth-actions">
            <a class="btn btn--sm" href="login.html?next=checkout.html">Войти</a>
            <a href="register.html?next=checkout.html">Регистрация</a>
          </div>
        </div>`}

        <div class="checkout-card">
          <h3><span class="step">1</span> Личные данные</h3>
          <div class="form-grid">
            <div class="field"><label for="first-name">Имя *</label><input id="first-name" name="first_name" type="text" placeholder="Иван" required autocomplete="given-name"></div>
            <div class="field"><label for="last-name">Фамилия *</label><input id="last-name" name="last_name" type="text" placeholder="Иванов" required autocomplete="family-name"></div>
            <div class="field"><label for="phone">Телефон *</label><input id="phone" name="phone" type="tel" placeholder="+38 (099) 000-00-00" required autocomplete="tel"></div>
            <div class="field"><label for="email">E-mail *</label><input id="email" name="email" type="email" placeholder="name@example.com" required autocomplete="email" value="${state.user ? escapeHtml(state.user.email) : ''}"></div>
            <div class="field"><label for="country">Страна *</label><input id="country" name="country" type="text" placeholder="Украина" required autocomplete="country-name"></div>
            <div class="field"><label for="city">Город *</label><input id="city" name="city" type="text" placeholder="Киев" required autocomplete="address-level2"></div>
            <div class="field full"><label for="address">Адрес или номер отделения *</label><input id="address" name="address" type="text" placeholder="ул. Крещатик, 1 / Отделение №12"></div>
          </div>
        </div>

        <div class="checkout-card">
          <h3><span class="step">2</span> Доставка</h3>
          <div class="option-list">
            <label class="option"><input type="radio" name="delivery" value="pickup" checked><span><span class="option-title">Самовывоз</span><span class="option-desc">Вы можете забрать заказ из нашего официального магазина по адресу Бажана 8-Б, Киев, 02132 Украина. Бесплатно.</span></span></label>
            <label class="option"><input type="radio" name="delivery" value="nova_poshta"><span><span class="option-title">Новая почта</span><span class="option-desc">Доставка в любое отделение «Новой почты» по Украине: 1–2 рабочих дня. Бесплатно при заказе от 5 000 грн.</span></span></label>
            <label class="option"><input type="radio" name="delivery" value="courier"><span><span class="option-title">Курьер «Новая почта»</span><span class="option-desc">Адресная доставка курьером до двери. Бесплатно при заказе от 5 000 грн.</span></span></label>
          </div>
        </div>

        <div class="checkout-card">
          <h3><span class="step">3</span> Оплата</h3>
          <div class="option-list">
            <label class="option"><input type="radio" name="payment" value="cash" checked><span><span class="option-title">При получении</span><span class="option-desc">Оплата наличными или картой при получении заказа.</span></span></label>
            <label class="option"><input type="radio" name="payment" value="online"><span><span class="option-title">Онлайн-оплата картой</span><span class="option-desc">Безопасная оплата картой. Менеджер пришлёт ссылку на оплату после подтверждения заказа.</span></span></label>
          </div>
        </div>
      </form>

      <aside class="order-summary" id="order-summary"></aside>
    </div>`;

  root.addEventListener('change', (e) => {
    if (e.target.name === 'delivery') { delivery = e.target.value; renderSummary(); }
    if (e.target.name === 'payment') payment = e.target.value;
  });

  renderSummary();

  const form = document.getElementById('checkout-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const required = [['first_name', 'имя'], ['last_name', 'фамилию'], ['phone', 'телефон'], ['email', 'e-mail'], ['country', 'страну'], ['city', 'город'], ['address', 'адрес']];
    for (const [key, label] of required) {
      if (!String(data[key] || '').trim()) { toast(`Пожалуйста, укажите ${label}`, 'error'); form.querySelector(`[name="${key}"]`)?.focus(); return; }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { toast('Проверьте правильность e-mail', 'error'); form.querySelector('[name="email"]').focus(); return; }

    const t = calc();
    const deliveryLabels = { pickup: 'Самовывоз: Бажана 8-Б, Киев', nova_poshta: 'Новая почта', courier: 'Курьер «Новая почта»' };
    const paymentLabels = { cash: 'При получении', online: 'Онлайн-оплата картой' };
    const address = delivery === 'pickup'
      ? 'Самовывоз: Бажана 8-Б, Киев, 02132 Украина'
      : `${deliveryLabels[delivery]}: ${data.city}, ${data.address}`;

    const btn = document.getElementById('submit-order');
    btn.disabled = true;
    btn.textContent = 'Оформляем…';
    try {
      const result = await window.CopperAPI.createOrder({
        customer_name: `${data.first_name} ${data.last_name}`.trim(),
        customer_email: data.email.trim(),
        customer_phone: data.phone.trim(),
        delivery_address: address,
        country: data.country.trim(),
        city: data.city.trim(),
        delivery_method: deliveryLabels[delivery],
        payment_method: paymentLabels[payment],
        promo_code: promo ? promo.code : null,
        discount_amount: t.promoDiscount + t.loyalty,
        shipping_cost: t.shipping,
        items: state.cart.map((i) => ({ id: i.id, title: i.title, price: i.price, quantity: i.quantity })),
        total_amount: t.total,
      });
      localStorage.setItem('copper_last_order', JSON.stringify({ id: result.order_id, total: t.total, name: data.first_name, email: data.email }));
      clearCart();
      window.location.href = `order-success.html?id=${encodeURIComponent(result.order_id || '')}`;
    } catch (err) {
      toast(err.message || 'Не удалось оформить заказ. Попробуйте ещё раз.', 'error');
      btn.disabled = false;
      btn.textContent = 'Оформить заказ';
    }
  });
});
