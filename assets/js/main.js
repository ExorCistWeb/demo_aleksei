
const CITY_OPTIONS = ['Все города', ...Array.from(new Set(SPECIALISTS.map(s => s.city)))];
const DIRECTION_OPTIONS = ['Все направления', ...Array.from(new Set(SPECIALISTS.flatMap(s => s.directions)))].sort((a,b)=> a === 'Все направления' ? -1 : b === 'Все направления' ? 1 : a.localeCompare(b,'ru'));
const FORMAT_OPTIONS = ['Любой формат', ...Array.from(new Set(SPECIALISTS.map(s => s.format)))];

function qs(sel, root=document){return root.querySelector(sel)}
function qsa(sel, root=document){return [...root.querySelectorAll(sel)]}
function slugify(str){return String(str).toLowerCase().replaceAll(' ','-')}
function getParams(){return new URLSearchParams(window.location.search)}
function setActiveNav(){
  const current = location.pathname.split('/').pop() || 'index.html';
  qsa('[data-nav]').forEach(a => { if(a.getAttribute('href') === current) a.classList.add('active') })
}
function initMenu(){
  const burger = qs('[data-burger]');
  const close = qs('[data-close-menu]');
  const backdrop = qs('[data-menu-backdrop]');
  if(!burger) return;
  const toggle = (state) => document.body.classList.toggle('menu-open', state);
  burger.addEventListener('click', () => toggle(true));
  close?.addEventListener('click', () => toggle(false));
  backdrop?.addEventListener('click', () => toggle(false));
  qsa('.mobile-panel a').forEach(a => a.addEventListener('click', () => toggle(false)));
}
function fillSelect(select, options, selected){
  if(!select) return;
  select.innerHTML = options.map(o => `<option value="${o}">${o}</option>`).join('');
  if(selected) select.value = selected;
}
function specialistCard(s){
  const tags = s.directions.slice(0,3).map(t => `<span class="tag">${t}</span>`).join('');
  return `<article class="specialist-card" data-card data-city="${s.city}" data-format="${s.format}" data-directions="${s.directions.join(',')}" data-name="${s.name.toLowerCase()}">
    <a class="specialist-card__photo" href="profile.html?id=${s.id}" aria-label="Открыть анкету ${s.name}">
      <img src="${s.photo}" alt="${s.name} - ${s.role}" loading="lazy">
      <span class="specialist-card__badge">${s.city}</span>
    </a>
    <div class="specialist-card__body">
      <div>
        <h3>${s.name}</h3>
        <p class="specialist-card__role">${s.role}</p>
      </div>
      <div class="meta">
        <span class="pill">${s.experience}</span>
        <span class="pill">${s.format}</span>
        <span class="pill">${s.languages.join(' / ')}</span>
      </div>
      <div class="meta">${tags}</div>
      <p class="specialist-card__intro">${s.intro}</p>
      <div class="specialist-card__bottom">
        <span class="price">${s.price}</span>
        <a class="btn btn--green" href="profile.html?id=${s.id}">Подробнее</a>
      </div>
    </div>
  </article>`;
}
function initHome(){
  const home = qs('#home-specialists');
  if(home) home.innerHTML = SPECIALISTS.slice(0,4).map(specialistCard).join('');
  fillSelect(qs('#hero-city'), CITY_OPTIONS);
  fillSelect(qs('#hero-direction'), DIRECTION_OPTIONS);
  qs('#hero-search')?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const city = qs('#hero-city')?.value || 'Все города';
    const direction = qs('#hero-direction')?.value || 'Все направления';
    const params = new URLSearchParams();
    if(city !== 'Все города') params.set('city', city);
    if(direction !== 'Все направления') params.set('direction', direction);
    location.href = 'specialists.html' + (params.toString()?`?${params}`:'');
  });
}
function initCatalog(){
  const grid = qs('#catalog-grid');
  if(!grid) return;
  const params = getParams();
  fillSelect(qs('#filter-city'), CITY_OPTIONS, params.get('city') || 'Все города');
  fillSelect(qs('#filter-direction'), DIRECTION_OPTIONS, params.get('direction') || 'Все направления');
  fillSelect(qs('#filter-format'), FORMAT_OPTIONS, params.get('format') || 'Любой формат');
  grid.innerHTML = SPECIALISTS.map(specialistCard).join('');
  const count = qs('#catalog-count');
  const empty = qs('#empty-state');
  const apply = () => {
    const city = qs('#filter-city').value;
    const direction = qs('#filter-direction').value;
    const format = qs('#filter-format').value;
    const search = (qs('#filter-search').value || '').trim().toLowerCase();
    let shown = 0;
    qsa('[data-card]', grid).forEach(card => {
      const cityOk = city === 'Все города' || card.dataset.city === city;
      const directionOk = direction === 'Все направления' || card.dataset.directions.includes(direction);
      const formatOk = format === 'Любой формат' || card.dataset.format === format;
      const searchOk = !search || card.textContent.toLowerCase().includes(search) || card.dataset.name.includes(search);
      const visible = cityOk && directionOk && formatOk && searchOk;
      card.style.display = visible ? '' : 'none';
      if(visible) shown++;
    });
    count.textContent = shown;
    empty?.classList.toggle('active', shown === 0);
  };
  ['#filter-city','#filter-direction','#filter-format','#filter-search'].forEach(sel => qs(sel)?.addEventListener('input', apply));
  qs('#reset-filters')?.addEventListener('click', () => {
    qs('#filter-city').value = 'Все города';
    qs('#filter-direction').value = 'Все направления';
    qs('#filter-format').value = 'Любой формат';
    qs('#filter-search').value = '';
    apply();
  });
  apply();
}
function initProfile(){
  const root = qs('#profile-root');
  if(!root) return;
  const id = getParams().get('id') || SPECIALISTS[0].id;
  const s = SPECIALISTS.find(x => x.id === id);
  if(!s){root.innerHTML = `<div class="profile-fallback"><h1>Анкета не найдена</h1><p class="lead">Вернитесь в каталог и выберите специалиста из списка.</p><a class="btn btn--green" href="specialists.html">В каталог</a></div>`;return;}
  document.title = `${s.name} - ${s.role} в ${s.city}`;
  const tags = s.directions.map(t => `<span class="tag">${t}</span>`).join('');
  root.innerHTML = `<div class="profile-layout">
    <article class="profile-main">
      <div class="profile-cover">
        <div class="profile-cover__photo"><img src="${s.photo}" alt="${s.name} - ${s.role}"></div>
        <div class="profile-cover__content">
          <div class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><a href="specialists.html">Психологи</a><span>/</span><span>${s.name}</span></div>
          <h1>${s.name}</h1>
          <p class="lead">${s.role} в ${s.city}. ${s.intro}</p>
          <div class="meta" style="margin-top:22px">
            <span class="pill">${s.experience}</span><span class="pill">${s.format}</span><span class="pill">${s.duration}</span><span class="pill">${s.audience}</span>
          </div>
          <div class="meta" style="margin-top:14px">${tags}</div>
        </div>
      </div>
      <div class="profile-content">
        <div class="content-block"><h2>О специалисте</h2><p>${s.about}</p></div>
        <div class="content-block"><h2>С какими запросами можно обратиться</h2><ul class="clean-list">${s.directions.map(d=>`<li>${d[0].toUpperCase()+d.slice(1)}: консультации и регулярная поддержка в безопасном формате.</li>`).join('')}</ul></div>
        <div class="content-block"><h2>Образование и подход</h2><p>${s.education}</p><p>Перед первой встречей можно коротко описать запрос, удобное время и формат консультации. Координатор поможет уточнить детали и направит заявку специалисту.</p></div>
      </div>
    </article>
    <aside class="sidebar-card">
      <h2>Записаться</h2>
      <div class="meta" style="margin-bottom:18px"><span class="pill">${s.price}</span><span class="pill">${s.contact}</span></div>
      <form class="contact-form" data-form>
        <input class="field" required placeholder="Ваше имя">
        <input class="field" required placeholder="Telegram или телефон">
        <textarea class="field textarea" placeholder="Коротко опишите запрос"></textarea>
        <button class="btn btn--green btn--wide" type="submit">Отправить заявку</button>
        <p class="form-note">После отправки координатор уточнит детали и подскажет удобный формат связи со специалистом.</p>
      </form>
    </aside>
  </div>`;
}
function initFaq(){
  qsa('[data-faq]').forEach(item => {
    qs('.faq-question', item)?.addEventListener('click', () => item.classList.toggle('active'));
  });
}
function initForms(){
  const toast = qs('#toast') || (() => { const d = document.createElement('div'); d.id='toast'; d.className='toast'; document.body.appendChild(d); return d; })();
  qsa('[data-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    toast.textContent = 'Спасибо, заявка принята. Координатор свяжется с вами в ближайшее время.';
    toast.classList.add('show');
    form.reset();
    setTimeout(()=>toast.classList.remove('show'), 3600);
  }));
}
function init(){setActiveNav();initMenu();initHome();initCatalog();initProfile();initFaq();initForms();}
document.addEventListener('DOMContentLoaded', init);
