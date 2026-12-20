/* Страница «Спасибо за заказ»: показывает номер заказа, если он передан. */
document.addEventListener('DOMContentLoaded', () => {
  const { param, money, escapeHtml } = window.Copper;
  const id = param('id');
  const last = JSON.parse(localStorage.getItem('copper_last_order') || 'null');
  const numberEl = document.getElementById('order-number');
  if (id) {
    numberEl.textContent = `Заказ №${id}${last && String(last.id) === String(id) && last.total ? ` на сумму ${money(last.total)}` : ''}`;
  } else if (last) {
    numberEl.textContent = `Последний заказ №${last.id} на сумму ${money(last.total)}`;
  }
  const text = document.getElementById('success-text');
  if (last && last.name) text.textContent = `${last.name}, мы свяжемся с вами в ближайшее время, чтобы подтвердить детали доставки и оплаты. Подтверждение придёт на ${escapeHtml(last.email || 'указанный e-mail')}.`;
});
