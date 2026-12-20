/* Личный кабинет: детали профиля, заказы, список желаемого. */
document.addEventListener('DOMContentLoaded', async () => {
  const { state, escapeHtml, breadcrumbs, money, productCard, toast, setUser, logout } = window.Copper;
  const page = document.body.dataset.page; // profile | orders | wishlist
  const root = document.getElementById('profile-root');

  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([
    { label: 'Главная', href: 'index.html' },
    { label: 'Личный кабинет', href: 'profile.html' },
    ...(page === 'profile' ? [] : [{ label: page === 'orders' ? 'Заказы' : 'Список желаемого' }]),
  ]);

  if (!state.user) {
    root.innerHTML = `<div class="cart-empty" style="grid-column:1/-1">
      <h3>Войдите в аккаунт</h3>
      <p>Чтобы открыть личный кабинет, авторизуйтесь или зарегистрируйтесь.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <a class="btn" href="login.html?next=${page}.html">Войти</a>
        <a class="btn btn--ghost" href="register.html?next=${page}.html">Регистрация</a>
      </div>
    </div>`;
    return;
  }

  const profile = JSON.parse(localStorage.getItem('copper_profile') || '{}');
  const user = { phone: '', country: 'Украина', city: 'Киев', address: '', ...profile, ...state.user };
  const navItems = [
    { id: 'profile', label: 'Детали профиля', href: 'profile.html' },
    { id: 'orders', label: 'Заказы', href: 'orders.html' },
    { id: 'wishlist', label: 'Список желаемого', href: 'wishlist.html' },
  ];

  root.innerHTML = `
    <aside class="profile-side">
      <div class="profile-hello">
        <div class="hello">Добрый день</div>
        <div class="name">${escapeHtml(user.name)}</div>
      </div>
      <nav class="side-nav">
        ${navItems.map((n) => `<a href="${n.href}" class="${n.id === page ? 'is-active' : ''}">${n.label}</a>`).join('')}
        <button class="logout" type="button" id="logout-btn">Выйти</button>
      </nav>
    </aside>
    <div class="profile-content" id="profile-content"></div>`;

  document.getElementById('logout-btn').addEventListener('click', () => { logout(); window.location.href = 'index.html'; });

  const content = document.getElementById('profile-content');

  if (page === 'profile') {
    content.innerHTML = `
      <h2>Детали профиля</h2>
      <div class="avatar-box">
        <img src="${user.avatar || 'images/figma/portrait-man.webp'}" alt="Аватар">
        <div>
          <button class="btn btn--ghost btn--sm" type="button" id="avatar-btn">Загрузить фото</button>
          <div class="hint">(jpeg, png)</div>
          <input type="file" id="avatar-input" accept="image/png,image/jpeg" hidden>
        </div>
      </div>
      <form class="profile-form" id="profile-form">
        <div class="field"><label for="pf-name">Имя и фамилия</label><input id="pf-name" name="name" value="${escapeHtml(user.name)}" required></div>
        <div class="field"><label for="pf-phone">Телефон</label><input id="pf-phone" name="phone" type="tel" value="${escapeHtml(user.phone)}" placeholder="+38 (099) 000-00-00"></div>
        <div class="field"><label for="pf-email">E-mail</label><input id="pf-email" name="email" type="email" value="${escapeHtml(user.email)}" required></div>
        <div class="field"><label for="pf-country">Страна</label><input id="pf-country" name="country" value="${escapeHtml(user.country)}"></div>
        <div class="field"><label for="pf-city">Город</label><input id="pf-city" name="city" value="${escapeHtml(user.city)}"></div>
        <div class="field full"><label for="pf-address">Адрес</label><input id="pf-address" name="address" value="${escapeHtml(user.address)}" placeholder="ул. Шевченко, 1"></div>
        <div class="field full"><label for="pf-password">Новый пароль (необязательно)</label><input id="pf-password" name="password" type="password" minlength="6" placeholder="••••••••"></div>
        <div class="form-actions">
          <button class="btn" type="submit">Сохранить</button>
          <button class="btn btn--ghost" type="button" id="password-btn">Сменить пароль</button>
        </div>
      </form>`;

    const form = document.getElementById('profile-form');
    document.getElementById('avatar-btn').addEventListener('click', () => document.getElementById('avatar-input').click());
    document.getElementById('avatar-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { toast('Файл слишком большой (максимум 2 МБ)', 'error'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        localStorage.setItem('copper_profile', JSON.stringify({ ...JSON.parse(localStorage.getItem('copper_profile') || '{}'), avatar: reader.result }));
        document.querySelector('.avatar-box img').src = reader.result;
        toast('Фото профиля обновлено');
      };
      reader.readAsDataURL(file);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.name.trim() || !data.email.trim()) { toast('Имя и e-mail обязательны', 'error'); return; }
      const nextProfile = { ...JSON.parse(localStorage.getItem('copper_profile') || '{}'), ...data, password: undefined };
      localStorage.setItem('copper_profile', JSON.stringify(nextProfile));
      setUser({ ...state.user, name: data.name.trim(), email: data.email.trim().toLowerCase() });
      toast('Данные сохранены');
    });
    document.getElementById('password-btn').addEventListener('click', () => {
      form.password.focus();
      toast('Введите новый пароль в поле «Новый пароль» и нажмите «Сохранить»', 'info');
    });
  }

  if (page === 'orders') {
    content.innerHTML = '<h2>Мои заказы</h2><p class="muted">Загрузка заказов…</p>';
    let orders = [];
    try { orders = await window.CopperAPI.getOrders(); } catch { orders = []; }
    orders = (orders || []).filter((o) => !o.customer_email || !state.user.email || String(o.customer_email).toLowerCase() === String(state.user.email).toLowerCase());
    // Демо-заказы, оформленные без сервера
    const localOrders = JSON.parse(localStorage.getItem('copper_demo_orders') || '[]');
    const merged = [...orders];
    for (const o of localOrders) if (!merged.some((m) => String(m.id) === String(o.id))) merged.push(o);
    if (!merged.length) {
      content.innerHTML = `<h2>Мои заказы</h2>
        <div class="cart-empty"><h3>Заказов пока нет</h3><p>Самое время выбрать что-то из медной коллекции.</p><br><a class="btn" href="catalog.html">Перейти в каталог</a></div>`;
      return;
    }
    const rows = merged.slice().reverse().map((o) => {
      const items = Array.isArray(o.items) ? o.items : [];
      const first = items[0] || { title: 'Заказ', image_url: 'images/figma/cat-copper.webp', price: o.total_amount, quantity: 1 };
      const status = o.status || 'Новый';
      const cls = { Отправлено: 'sent', Получено: 'received', Ожидается: 'pending', Отклонено: 'cancelled' }[status] || '';
      return `<div class="row">
        <img src="${escapeHtml(first.image_url || 'images/prod-3.jpg')}" alt="">
        <div>${escapeHtml(first.title)}${items.length > 1 ? `<div class="muted" style="font-size:12px">и ещё ${items.length - 1} поз.</div>` : ''}</div>
        <span>${items.reduce((s, i) => s + (Number(i.quantity) || 1), 0) || 1} шт.</span>
        <span>${money(o.total_amount || first.price)}</span>
        <span>${window.Copper.formatDate(o.created_at)}</span>
        <span class="status ${cls}">${escapeHtml(status)}</span>
      </div>`;
    }).join('');
    content.innerHTML = `<h2>Мои заказы</h2>
      <div class="orders-table">
        <div class="row head"><span>Товар</span><span></span><span>Количество</span><span>Стоимость</span><span>Дата</span><span>Статус</span></div>
        ${rows}
      </div>`;
  }

  if (page === 'wishlist') {
    content.innerHTML = '<h2>Список желаемого</h2><p class="muted">Загрузка…</p>';
    const products = await window.CopperAPI.getProducts();
    const renderWishlist = () => {
      const list = products.filter((p) => state.wishlist.map(Number).includes(Number(p.id)));
      if (!list.length) {
        content.innerHTML = `<h2>Список желаемого</h2>
          <div class="cart-empty"><h3>Список желаемого пуст</h3><p>Нажимайте ♡ на карточках товаров, чтобы сохранить их здесь.</p><br><a class="btn" href="catalog.html">Перейти в каталог</a></div>`;
        return;
      }
      content.innerHTML = `<h2>Список желаемого</h2><div class="wishlist-grid">${list.map(productCard).join('')}</div>`;
    };
    renderWishlist();
    document.addEventListener('copper:wishlist-changed', renderWishlist);
  }
});
