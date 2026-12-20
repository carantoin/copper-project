/* Доставка и оплата: аккордеон FAQ из API. */
document.addEventListener('DOMContentLoaded', async () => {
  const { breadcrumbs, escapeHtml } = window.Copper;
  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([{ label: 'Главная', href: 'index.html' }, { label: 'Доставка и оплата' }]);
  const list = document.getElementById('faq-list');
  const faq = await window.CopperAPI.getFaq();
  list.innerHTML = faq.map((item, i) => `
    <div class="faq-item ${i === 0 ? 'is-open' : ''}">
      <button class="faq-q" type="button" aria-expanded="${i === 0}">
        <span><span class="num">${escapeHtml(item.num)}</span>${escapeHtml(item.question)}</span>
        <span class="icon">+</span>
      </button>
      <div class="faq-a"><p>${escapeHtml(item.answer)}</p></div>
    </div>`).join('');
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    const open = item.classList.contains('is-open');
    list.querySelectorAll('.faq-item').forEach((el) => { el.classList.remove('is-open'); el.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
    if (!open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});
