/* Страница «О нас»: хлебные крошки, преимущества и анимация счётчика клиентов. */
document.addEventListener('DOMContentLoaded', async () => {
  const { breadcrumbs, benefitCard } = window.Copper;
  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([{ label: 'Главная', href: 'index.html' }, { label: 'О нас' }]);

  const grid = document.getElementById('benefits-grid');
  if (grid) {
    const benefits = await window.CopperAPI.getBenefits();
    grid.innerHTML = benefits.map(benefitCard).join('');
  }

  const counter = document.getElementById('clients-number');
  if (counter) {
    const target = Number(counter.dataset.target) || 12346;
    const show = (value) => { counter.textContent = Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(target);
    } else {
      const start = performance.now();
      const duration = 1400;
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        show(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
});
