/* Страница новости (article): полный текст, поделиться, другие материалы. */
document.addEventListener('DOMContentLoaded', async () => {
  const { breadcrumbs, escapeHtml, param, toast } = window.Copper;
  const news = await window.CopperAPI.getNews();
  const slug = param('slug') || news[0]?.slug;
  const item = news.find((n) => n.slug === slug) || news[0];
  const root = document.getElementById('article-root');
  if (!item) { root.innerHTML = '<div class="empty-state">Новость не найдена. <a href="news.html">Все новости</a></div>'; return; }
  document.title = `${item.title} — COPPER PRO`;

  const full = window.COPPER_DEMO?.articles?.[item.slug];
  let bodyHtml;
  if (full) {
    bodyHtml = `<p>${escapeHtml(full.lead)}</p><p>${escapeHtml(full.intro)}</p>` + full.sections.map((s) => `
      <h2>${escapeHtml(s.title)}</h2>
      <p>${escapeHtml(s.text)}</p>
      ${s.list ? `<ul>${s.list.map((li) => `<li>${escapeHtml(li)}</li>`).join('')}</ul>` : ''}
      ${s.after ? `<p>${escapeHtml(s.after)}</p>` : ''}`).join('');
  } else {
    bodyHtml = `<p>${escapeHtml(item.excerpt)}</p>
      <blockquote>Мастерская COPPER PRO делает медное оборудование и посуду вручную вот уже несколько поколений. Мы верим, что качественная медь раскрывает вкус и аромат лучше любого другого материала.</blockquote>
      <h2>Что важно знать</h2>
      <p>Пищевая медь М1, ручная сборка и лужение оловом пищевого класса — основа каждого нашего изделия. Перед отправкой каждый аппарат проходит проверку давлением и осмотр мастера.</p>
      <p>Полный ассортимент оборудования, посуды и аксессуаров вы найдёте в нашем каталоге. Если сомневаетесь в выборе — напишите нам, мы поможем подобрать комплект под ваши задачи.</p>`;
  }

  const others = news.filter((n) => n.id !== item.id).slice(0, 3);

  document.getElementById('breadcrumbs').innerHTML = breadcrumbs([
    { label: 'Главная', href: 'index.html' }, { label: 'Новости', href: 'news.html' }, { label: item.title },
  ]);

  root.innerHTML = `
    <div class="article-head">
      <h1>${escapeHtml(item.title)}</h1>
      <div class="share-row"><span>Поделиться:</span>
        <a href="#" data-share aria-label="Twitter">${window.Copper.icon('twitter')}</a>
        <a href="#" data-share aria-label="Facebook">${window.Copper.icon('facebook')}</a>
        <a href="#" data-share aria-label="Telegram">${window.Copper.icon('telegram')}</a>
      </div>
    </div>
    <div class="article-hero"><img src="${item.image_url}" alt="${escapeHtml(item.title)}"></div>
    <div class="article-layout">
      <div class="article-body">${bodyHtml}
        <div class="share-row" style="margin-top:36px;padding-top:24px;border-top:1px solid #e6e6e6"><span>Поделиться статьёй:</span>
          <a href="#" data-share aria-label="Twitter">${window.Copper.icon('twitter')}</a>
          <a href="#" data-share aria-label="Facebook">${window.Copper.icon('facebook')}</a>
          <a href="#" data-share aria-label="Telegram">${window.Copper.icon('telegram')}</a>
        </div>
      </div>
      <aside class="article-aside">
        <div class="aside-title">Другие новости</div>
        ${others.map((n) => `<a class="aside-card" href="news-article.html?slug=${encodeURIComponent(n.slug)}"><img src="${n.image_url}" alt=""><div><div class="date">${escapeHtml(n.date_text)}</div><h4>${escapeHtml(n.title)}</h4></div></a>`).join('')}
      </aside>
    </div>`;

  root.querySelectorAll('[data-share]').forEach((a) => a.addEventListener('click', async (e) => {
    e.preventDefault();
    if (navigator.share) { try { await navigator.share({ title: item.title, url: window.location.href }); } catch { /* отменено */ } }
    else { try { await navigator.clipboard.writeText(window.location.href); toast('Ссылка на статью скопирована'); } catch { toast('Ссылка: ' + window.location.href, 'info'); } }
  }));
});
