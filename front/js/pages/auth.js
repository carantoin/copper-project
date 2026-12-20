/* Авторизация и регистрация. После входа — возврат на страницу next или в личный кабинет. */
document.addEventListener('DOMContentLoaded', () => {
  const { setUser, param, toast } = window.Copper;
  const page = document.body.dataset.page;
  const next = param('next') || 'profile.html';
  const safeNext = /^[a-z0-9_-]+\.html(\?.*)?$/i.test(next) ? next : 'profile.html';

  if (page === 'login') {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      const password = form.password.value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) { toast('Введите корректный e-mail и пароль', 'error'); return; }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Входим…';
      try {
        const res = await window.CopperAPI.login({ email, password });
        setUser(res.user, res.token);
        toast(`Добро пожаловать, ${res.user.name}!`);
        setTimeout(() => { window.location.href = safeNext; }, 350);
      } catch (err) {
        toast(err.message || 'Не удалось войти', 'error');
        btn.disabled = false; btn.textContent = 'Войти';
      }
    });
  }

  if (page === 'register') {
    const form = document.getElementById('register-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const password = form.password.value;
      const password2 = form.password2.value;
      if (!name) { toast('Укажите имя', 'error'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Проверьте e-mail', 'error'); return; }
      if (password.length < 6) { toast('Пароль должен содержать не менее 6 символов', 'error'); return; }
      if (password !== password2) { toast('Пароли не совпадают', 'error'); form.password2.focus(); return; }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Создаём аккаунт…';
      try {
        const res = await window.CopperAPI.register({ name, email, password });
        setUser(res.user, res.token);
        toast(`Регистрация прошла успешно! Добро пожаловать, ${res.user.name}!`);
        setTimeout(() => { window.location.href = safeNext === 'profile.html' ? 'profile.html' : safeNext; }, 350);
      } catch (err) {
        toast(err.message || 'Не удалось зарегистрироваться', 'error');
        btn.disabled = false; btn.textContent = 'Регистрация';
      }
    });
  }
});
