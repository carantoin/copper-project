/* Форма обратной связи: валидация и POST /api/contact. */
document.addEventListener('DOMContentLoaded', () => {
  const { breadcrumbs, toast } = window.Copper;
  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([{ label: 'Главная', href: 'index.html' }, { label: 'Контакты' }]);
  const form = document.getElementById('contact-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name.trim() || !data.email.trim() || !data.message.trim()) { toast('Пожалуйста, заполните имя, e-mail и текст сообщения', 'error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) { toast('Проверьте правильность e-mail', 'error'); return; }
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Отправляем…';
    try {
      const res = await window.CopperAPI.sendContact({
        name: data.name.trim(), email: data.email.trim(), subject: data.subject.trim() || data.category, message: `[${data.category}] ${data.message.trim()}`,
      });
      toast(res.message || 'Спасибо! Ваше сообщение отправлено.');
      form.reset();
    } catch (err) {
      toast(err.message || 'Не удалось отправить сообщение', 'error');
    } finally {
      btn.disabled = false; btn.textContent = 'Отправить сообщение';
    }
  });
});
