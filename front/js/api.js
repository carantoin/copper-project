/**
 * API-сервис COPPER PRO.
 * Обращается к Express-бэкенду (по умолчанию http://localhost:5000/api).
 * Если сервер недоступен, прозрачно возвращает демо-данные из js/data.js,
 * чтобы страницы сайта открывались и без запущенного бэкенда.
 */
(() => {
  const API_BASE_URL = window.COPPER_API_URL || 'http://localhost:5000/api';
  const DEMO = window.COPPER_DEMO || { categories: [], products: [], reviews: [], benefits: [], faq: [], news: [], articles: {} };
  const clone = (v) => JSON.parse(JSON.stringify(v));

  async function request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const token = localStorage.getItem('copper_token');
      const res = await fetch(API_BASE_URL + path, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(options.headers || {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { status: res.status, data });
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err };
    } finally {
      clearTimeout(timer);
    }
  }

  async function withFallback(path, fallback) {
    const r = await request(path);
    if (r.ok) return r.data;
    return clone(typeof fallback === 'function' ? fallback() : fallback);
  }

  function filterDemoProducts(params = {}) {
    let list = clone(DEMO.products);
    if (params.badge === 'hit') list = list.filter((p) => p.is_hit);
    if (params.badge === 'new') list = list.filter((p) => p.is_new);
    if (params.badge === 'recommended') list = list.filter((p) => p.is_recommended);
    if (params.badge === 'sale') list = list.filter((p) => p.is_sale);
    if (params.category) list = list.filter((p) => p.category_slug === params.category);
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
    }
    return list;
  }

  const API = {
    baseUrl: API_BASE_URL,
    isDemo: false,

    getCategories: () => withFallback('/categories', () => DEMO.categories),

    getProducts: async (params = {}) => {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
      return withFallback('/products' + (qs ? `?${qs}` : ''), () => filterDemoProducts(params));
    },

    getProductById: async (id) => {
      const r = await request(`/products/${id}`);
      if (r.ok) return r.data;
      const local = DEMO.products.find((p) => String(p.id) === String(id));
      if (local) return clone(local);
      throw new Error('Товар не найден');
    },

    getReviews: () => withFallback('/reviews', () => DEMO.reviews),
    getBenefits: () => withFallback('/benefits', () => DEMO.benefits),
    getFaq: () => withFallback('/faq', () => DEMO.faq),
    getNews: () => withFallback('/news', () => DEMO.news),

    register: async (userData) => {
      const r = await request('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
      if (!r.ok) {
        // Демо-режим: регистрация сохраняется только в localStorage
        if (r.error.status) throw new Error(r.error.message);
        if (!userData.name || !userData.email || !userData.password || userData.password.length < 6) throw new Error('Проверьте заполнение полей (пароль от 6 символов)');
        // Демо-режим без бэкенда: список пользователей хранится в localStorage
        const demoUsers = JSON.parse(localStorage.getItem('copper_demo_users') || '[]');
        if (demoUsers.some((u) => u.email === userData.email.toLowerCase())) throw new Error('Пользователь с таким email уже зарегистрирован');
        const user = { id: Date.now(), name: userData.name, email: userData.email.toLowerCase(), role: 'user' };
        demoUsers.push({ ...user, password: userData.password });
        localStorage.setItem('copper_demo_users', JSON.stringify(demoUsers));
        return { success: true, user, token: 'demo-token', demo: true };
      }
      return r.data;
    },

    login: async (credentials) => {
      const r = await request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
      if (!r.ok) {
        if (r.error.status) throw new Error(r.error.message);
        // Демо-режим: проверяем пользователей, зарегистрированных без сервера
        const demoUsers = JSON.parse(localStorage.getItem('copper_demo_users') || '[]');
        const found = demoUsers.find((u) => u.email === String(credentials.email).toLowerCase() && u.password === credentials.password);
        if (!found) throw new Error('Неверный e-mail или пароль. Если вы ещё не регистрировались — создайте аккаунт.');
        return { success: true, user: { id: found.id, name: found.name, email: found.email, role: found.role }, token: 'demo-token', demo: true };
      }
      return r.data;
    },

    sendContact: async (messageData) => {
      const r = await request('/contact', { method: 'POST', body: JSON.stringify(messageData) });
      if (!r.ok) {
        if (r.error.status) throw new Error(r.error.message);
        return { success: true, message: 'Спасибо! Ваше сообщение успешно отправлено (демо-режим).', demo: true };
      }
      return r.data;
    },

    createOrder: async (orderData) => {
      const r = await request('/orders', { method: 'POST', body: JSON.stringify(orderData) });
      if (!r.ok) {
        if (r.error.status) throw new Error(r.error.message);
        // Демо-режим: заказ сохраняется локально
        const orders = JSON.parse(localStorage.getItem('copper_demo_orders') || '[]');
        const order_id = Date.now();
        orders.push({ ...orderData, id: order_id, status: 'Новый', created_at: new Date().toISOString() });
        localStorage.setItem('copper_demo_orders', JSON.stringify(orders));
        return { success: true, order_id, demo: true, message: `Заказ №${order_id} успешно оформлен!` };
      }
      return r.data;
    },

    getOrders: async () => {
      const r = await request('/orders');
      if (r.ok) return r.data;
      return JSON.parse(localStorage.getItem('copper_demo_orders') || '[]');
    },

    checkHealth: async () => {
      const r = await request('/health');
      return r.ok ? r.data : { status: 'offline' };
    },
  };

  window.CopperAPI = API;
})();
