/* Список новостей. */
document.addEventListener('DOMContentLoaded', async () => {
  const { breadcrumbs, escapeHtml } = window.Copper;
  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([{ label: 'Главная', href: 'index.html' }, { label: 'Новости' }]);
  const grid = document.getElementById('news-grid');
  const news = await window.CopperAPI.getNews();
  if (!news.length) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">Пока нет новостей.</div>';
    return;
  }
  grid.innerHTML = news.map((n) => `
    <article class="news-card">
      <a class="news-media" href="news-article.html?slug=${encodeURIComponent(n.slug)}">
        <img src="${n.image_url}" alt="${escapeHtml(n.title)}" loading="lazy">
        <span class="news-date">${escapeHtml(n.date_text)}</span>
      </a>
      <div class="news-body">
        <h3><a href="news-article.html?slug=${encodeURIComponent(n.slug)}">${escapeHtml(n.title)}</a></h3>
        <p>${escapeHtml(n.excerpt)}</p>
        <a class="link-more" href="news-article.html?slug=${encodeURIComponent(n.slug)}">Читать больше <span class="arrow">→</span></a>
      </div>
    </article>`).join('');
});
