/**
 * COPPER PRO — общее ядро клиентской части.
 * Отвечает за: шапку и подвал (единые для всех страниц), корзину,
 * избранное, авторизацию в localStorage, уведомления и карточку товара.
 * Подключается на каждой странице ДО скрипта конкретной страницы.
 */
(() => {
  const FREE_SHIPPING_FROM = 5000;
  const readJSON = (key, fallback) => {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v === null ? fallback : v;
    } catch {
      return fallback;
    }
  };

  const state = {
    cart: readJSON('copper_cart', []),
    wishlist: readJSON('copper_wishlist', []),
    user: readJSON('copper_user', null),
  };

  const save = {
    cart: () => localStorage.setItem('copper_cart', JSON.stringify(state.cart)),
    wishlist: () => localStorage.setItem('copper_wishlist', JSON.stringify(state.wishlist)),
    user: () => (state.user ? localStorage.setItem('copper_user', JSON.stringify(state.user)) : localStorage.removeItem('copper_user')),
  };

  // ------------------------------------------------------------ utilities
  const pad = (n) => String(n).padStart(2, '0');
  const money = (value) => `${Math.round(Number(value) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}\u00A0руб`;
  const escapeHtml = (str = '') => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const param = (name) => new URLSearchParams(window.location.search).get(name);
  const formatDate = (value) => {
    const d = value ? new Date(value) : new Date();
    if (Number.isNaN(d.getTime())) return '';
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`;
  };

  const ICONS = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.8 1.1-1.1a5.5 5.5 0 0 0-.1-7.7z"></path></svg>',
    user: '<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>',
    burger: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"></path></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>',
    twitter: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13"></path><path d="M22 2l-7 20-4-9-9-4z"></path></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M18 15l-6-6-6 6"></path></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"></path></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"></path></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
  };

  const BENEFIT_ICONS = {
    authenticity: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3 1.2-6.5L2.5 8.9 9.1 8z"></path></svg>',
    refinement: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    fair_payment: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"></rect><circle cx="12" cy="12" r="2.5"></circle><path d="M6 12h.01M18 12h.01"></path></svg>',
    assortment: '<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>',
    worldwide: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"></path></svg>',
    guarantee: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>',
    convenience: '<svg viewBox="0 0 24 24"><path d="M10 2v6.5L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8.5V2"></path><path d="M8.5 2h7M7 15h10"></path></svg>',
    eco: '<svg viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-10 0 12-4 16-9 17z"></path><path d="M4 21c2-6 5-10 10-13"></path></svg>',
  };

  // ------------------------------------------------------------ toast
  function toast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span><span class="toast-message">${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => el.remove(), 300);
    }, 3600);
  }

  // ------------------------------------------------------------ header/footer
  const NAV = [
    { id: 'catalog', label: 'Каталог', href: 'catalog.html' },
    { id: 'news', label: 'Новости', href: 'news.html' },
    { id: 'delivery', label: 'Доставка', href: 'delivery.html' },
    { id: 'about', label: 'О нас', href: 'about.html' },
    { id: 'contacts', label: 'Контакты', href: 'contacts.html' },
  ];

  const SVG_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gradCopper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e3928"/><stop offset="0.91" stop-color="#e4a16f"/></linearGradient>
  </defs></svg>`;

  function renderHeader() {
    const page = document.body.dataset.page || '';
    const host = document.getElementById('site-header');
    if (!host) return;
    const navHtml = NAV.map((n) => `<a href="${n.href}" class="${n.id === page || (page === 'product' && n.id === 'catalog') || (page === 'article' && n.id === 'news') ? 'is-active' : ''}">${n.label}</a>`).join('');
    const account = state.user
      ? `<a class="user-chip" href="profile.html" title="Личный кабинет">${ICONS.user}<span>${escapeHtml(state.user.name.split(' ')[0])}</span></a>`
      : `<a class="icon-btn" href="login.html" title="Личный кабинет">${ICONS.user}</a>`;
    host.outerHTML = `${SVG_DEFS}
    <header class="site-header ${page === 'home' ? '' : 'is-solid'}" id="siteHeader">
      <div class="container header-inner">
        <a class="logo" href="index.html" aria-label="COPPER PRO — на главную"><img src="images/figma/logo.png" alt="COPPER PRO"></a>
        <nav class="nav" id="mainNav" aria-label="Основная навигация">${navHtml}</nav>
        <div class="header-actions">
          <form class="header-search" action="catalog.html" method="get" role="search">
            <input type="search" name="search" placeholder="Поиск по каталогу" aria-label="Поиск по каталогу">
            <button type="submit" aria-label="Найти">${ICONS.search}</button>
          </form>
          <a class="icon-btn" href="${state.user ? 'wishlist.html' : 'login.html?next=wishlist.html'}" title="Избранное">${ICONS.heart}<span class="counter-badge" data-wishlist-count style="display:none">0</span></a>
          ${account}
          <a class="icon-btn" href="cart.html" title="Корзина">${ICONS.cart}<span class="counter-badge" data-cart-count style="display:none">0</span></a>
          <button class="burger" type="button" id="burgerBtn" aria-label="Меню" aria-expanded="false">${ICONS.burger}</button>
        </div>
      </div>
    </header>`;
    const burger = document.getElementById('burgerBtn');
    if (burger) {
      burger.addEventListener('click', () => {
        const nav = document.getElementById('mainNav');
        const open = nav.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
      });
    }
    updateCounters();
  }

  function renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;
    host.outerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="footer-logo" href="index.html" aria-label="COPPER PRO"><img src="images/figma/logo.png" alt="COPPER PRO"></a>
            <p class="footer-desc">Производство и поставка премиального медного оборудования, аламбиков и аутентичной медной посуды высшей пробы.</p>
            <p class="copyright">© 2021 «Copper Pro»<br>Все права защищены</p>
          </div>
          <div>
            <div class="col-title">Навигация</div>
            <div class="footer-nav">
              <a href="catalog.html">Каталог</a>
              <a href="news.html">Новости</a>
              <a href="delivery.html">Доставка</a>
              <a href="about.html">О нас</a>
              <a href="contacts.html">Контакты</a>
            </div>
          </div>
          <div>
            <div class="col-title">Каталог</div>
            <div class="footer-nav">
              <a href="catalog.html?category=essential-oils">Для эфирных масел</a>
              <a href="catalog.html?category=hydrolats">Для гидролатов</a>
              <a href="catalog.html?category=copper-cookware">Медная посуда</a>
              <a href="catalog.html?category=accessories">Аксессуары из меди</a>
              <a href="catalog.html?category=custom-order">Индивидуальный заказ</a>
              <a href="catalog.html?badge=sale">Скидки и предложения</a>
            </div>
          </div>
          <div>
            <div class="col-title">Контакты</div>
            <div class="footer-contacts">
              <div class="contact-item">${ICONS.pin}<span>Бажана 8-Б, Киев,<br>02132 Украина</span></div>
              <a class="contact-item" href="tel:+380969906756">${ICONS.phone}<span>+38 (096) 990 67 56</span></a>
              <a class="contact-item" href="mailto:a.alambik@gmail.com">${ICONS.mail}<span>a.alambik@gmail.com</span></a>
              <div class="socials">
                <a href="contacts.html" aria-label="Twitter">${ICONS.twitter}</a>
                <a href="contacts.html" aria-label="Facebook">${ICONS.facebook}</a>
                <a href="contacts.html" aria-label="Instagram">${ICONS.instagram}</a>
                <a href="contacts.html" aria-label="Telegram">${ICONS.telegram}</a>
              </div>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <a href="delivery.html#privacy">Политика конфиденциальности</a>
          <span>Сделано с любовью к медным традициям</span>
        </div>
      </div>
    </footer>
    <button class="back-to-top" id="backToTop" type="button" aria-label="Наверх">${ICONS.up}</button>`;
    const top = document.getElementById('backToTop');
    const onScroll = () => top.classList.toggle('is-visible', window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ------------------------------------------------------------ cart
  function cartCount() {
    return state.cart.reduce((sum, i) => sum + i.quantity, 0);
  }

  function cartTotal() {
    return state.cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  }

  function updateCounters() {
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      const n = cartCount();
      el.textContent = n;
      el.style.display = n > 0 ? 'inline-flex' : 'none';
    });
    document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
      const n = state.wishlist.length;
      el.textContent = n;
      el.style.display = n > 0 ? 'inline-flex' : 'none';
    });
  }

  function addToCart(product, qty = 1) {
    const id = Number(product.id);
    const existing = state.cart.find((i) => Number(i.id) === id);
    if (existing) {
      existing.quantity += qty;
    } else {
      state.cart.push({
        id,
        title: product.title,
        price: Number(product.price),
        old_price: product.old_price || null,
        image_url: product.image_url,
        sku: product.sku || '',
        is_sale: !!product.is_sale,
        quantity: qty,
      });
    }
    save.cart();
    updateCounters();
    document.dispatchEvent(new CustomEvent('copper:cart-changed'));
    toast(`«${product.title}» добавлен в корзину`);
  }

  function setQty(id, qty) {
    const item = state.cart.find((i) => Number(i.id) === Number(id));
    if (!item) return;
    item.quantity = qty;
    if (item.quantity <= 0) state.cart = state.cart.filter((i) => Number(i.id) !== Number(id));
    save.cart();
    updateCounters();
    document.dispatchEvent(new CustomEvent('copper:cart-changed'));
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter((i) => Number(i.id) !== Number(id));
    save.cart();
    updateCounters();
    document.dispatchEvent(new CustomEvent('copper:cart-changed'));
    toast('Товар удалён из корзины', 'info');
  }

  function clearCart() {
    state.cart = [];
    save.cart();
    updateCounters();
    document.dispatchEvent(new CustomEvent('copper:cart-changed'));
  }

  // ------------------------------------------------------------ wishlist
  function isWishlisted(id) {
    return state.wishlist.map(Number).includes(Number(id));
  }

  function toggleWishlist(id) {
    const numId = Number(id);
    if (isWishlisted(numId)) {
      state.wishlist = state.wishlist.filter((x) => Number(x) !== numId);
      toast('Товар удалён из избранного', 'info');
    } else {
      state.wishlist.push(numId);
      toast('Товар добавлен в избранное');
    }
    save.wishlist();
    updateCounters();
    document.querySelectorAll(`[data-wishlist-toggle="${numId}"]`).forEach((b) => {
      b.classList.toggle('is-active', isWishlisted(numId));
      b.setAttribute('aria-pressed', String(isWishlisted(numId)));
    });
    document.dispatchEvent(new CustomEvent('copper:wishlist-changed'));
  }

  // ------------------------------------------------------------ auth
  function setUser(user, token) {
    state.user = user;
    save.user();
    if (token) localStorage.setItem('copper_token', token);
    renderHeader();
    if (document.getElementById('site-footer')) renderFooter();
  }

  function logout() {
    state.user = null;
    save.user();
    localStorage.removeItem('copper_token');
    renderHeader();
    if (document.getElementById('site-footer')) renderFooter();
    toast('Вы вышли из учётной записи', 'info');
  }

  // ------------------------------------------------------------ templates
  function productCard(p) {
    const hasOld = p.old_price && Number(p.old_price) > Number(p.price);
    const favorited = isWishlisted(p.id);
    const badge = p.is_sale
      ? '<span class="sale-badge">Sale</span>'
      : p.is_new
        ? '<span class="meta-badge">Новинка</span>'
        : p.is_hit
          ? '<span class="meta-badge">Хит продаж</span>'
          : '';
    return `
    <article class="product-card" data-product-id="${p.id}">
      <div class="product-media">
        <a href="product.html?id=${p.id}" aria-label="${escapeHtml(p.title)}">
          <img src="${p.image_url}" alt="${escapeHtml(p.title)}" loading="lazy">
        </a>
        ${badge}
        <button class="favorite ${favorited ? 'is-active' : ''}" type="button" data-wishlist-toggle="${p.id}" aria-label="В избранное" aria-pressed="${favorited}">${ICONS.heart}</button>
        <button class="quick-add" type="button" data-add-to-cart="${p.id}">В корзину</button>
      </div>
      <div class="product-body">
        <a class="product-title" href="product.html?id=${p.id}">${escapeHtml(p.title)}</a>
        <div class="product-price">
          <span class="current ${p.is_sale ? 'is-sale' : ''}">${money(p.price)}</span>
          ${hasOld ? `<span class="old">${money(p.old_price)}</span>` : ''}
        </div>
      </div>
    </article>`;
  }

  function reviewCard(rev) {
    return `
    <article class="review-card">
      <div class="review-head">
        <div class="review-avatar"><img src="${rev.avatar_url || 'images/figma/avatar-man.webp'}" alt="${escapeHtml(rev.author_name)}"></div>
        <div>
          <div class="review-author">${escapeHtml(rev.author_name)}</div>
          <div class="review-date">${escapeHtml(rev.date_text)}</div>
        </div>
      </div>
      <div class="review-stars">${ICONS.star.repeat(5)}</div>
      <p class="review-text">${escapeHtml(rev.content)}</p>
    </article>`;
  }

  function benefitCard(b) {
    return `
    <article class="benefit-card">
      <div class="benefit-icon">${BENEFIT_ICONS[b.icon_type] || BENEFIT_ICONS.authenticity}</div>
      <h3 class="benefit-title">${escapeHtml(b.title)}</h3>
      <p class="benefit-desc">${escapeHtml(b.description)}</p>
      <a class="link-more" href="about.html">Читать больше <span class="arrow">→</span></a>
    </article>`;
  }

  function breadcrumbs(items) {
    const parts = items.map((item, i) => {
      if (i === items.length - 1) return `<span class="current">${escapeHtml(item.label)}</span>`;
      return `<a href="${item.href}">${escapeHtml(item.label)}</a>`;
    });
    return `<ul class="breadcrumbs">${parts.map((p) => `<li>${p}</li>`).join('<li class="sep">/</li>')}</ul>`;
  }

  // ------------------------------------------------------------ init
  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();

    document.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-to-cart]');
      if (addBtn) {
        e.preventDefault();
        const id = Number(addBtn.dataset.addToCart);
        const qty = Number(addBtn.dataset.qty || 1);
        const product = (window.COPPER_DEMO?.products || []).find((p) => Number(p.id) === id) || state.cart.find((c) => Number(c.id) === id);
        if (product) addToCart(product, qty);
        return;
      }
      const favBtn = e.target.closest('[data-wishlist-toggle]');
      if (favBtn) {
        e.preventDefault();
        if (!state.user && favBtn.dataset.requireAuth === 'true') {
          window.location.href = 'login.html?next=wishlist.html';
          return;
        }
        toggleWishlist(favBtn.dataset.wishlistToggle);
      }
    });
  });

  window.Copper = {
    state, money, escapeHtml, param, formatDate, toast, icon: (n) => ICONS[n] || '', benefitIcon: (t) => BENEFIT_ICONS[t] || '',
    productCard, reviewCard, benefitCard, breadcrumbs,
    addToCart, setQty, removeFromCart, clearCart, cartCount, cartTotal, updateCounters,
    isWishlisted, toggleWishlist, setUser, logout, FREE_SHIPPING_FROM, renderHeader, renderFooter,
  };
})();
