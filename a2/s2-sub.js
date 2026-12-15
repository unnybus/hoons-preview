// HOONS 시안2 하위 화면. byeon.d v7-sub.js 그대로(상단 색, 모바일 메뉴, 나타나기) + 아래쪽 HOONS 부분
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hd = $('#hd'), mm = $('#mm'), burger = $('#burger'), darks = $$('[data-dark]'), hint = $('.ph .hero-scroll');
  if (!hd) return;
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);

  // header turns light over dark sections
  let tick = false;
  const tocLinks = $$('.ar-toc a'), tocHeads = tocLinks.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  function onScroll() {
    tick = false;
    const y = 2.5 * rem();
    hd.classList.toggle('is-dark', darks.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
    if (hint) hint.style.setProperty('--so', Math.max(0, 1 - window.scrollY / (window.innerHeight * .12)));
    if (tocLinks.length) { let k = -1; tocHeads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < window.innerHeight * .3) k = i; }); tocLinks.forEach((a, i) => a.classList.toggle('on', i === k)); }
  }
  window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // mobile menu
  const closeMenu = () => { mm.classList.remove('open'); hd.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => { const o = mm.classList.toggle('open'); hd.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o); });
  $$('a', mm).forEach(a => a.addEventListener('click', closeMenu));

  // reveal on scroll
  // (a fully clipped element never reports as intersecting, so wipes are triggered by their parent)
  const show = el => { el.classList.add('in'); $$(':scope > .wipe', el).forEach(w => w.classList.add('in')); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0 }) : null;
  const targets = new Set($$('.rv')); $$('.wipe').forEach(w => targets.add(w.parentElement));
  targets.forEach(el => io ? io.observe(el) : show(el));

  // case pages: long detail pages open/close, image lightbox
  $$('.pg-more').forEach(b => b.addEventListener('click', () => { const pg = b.closest('.pg'), o = pg.classList.toggle('open'); b.setAttribute('aria-expanded', o); if (!o) { const t = pg.getBoundingClientRect().top; if (t < 0) window.scrollTo(0, window.scrollY + t - 6 * rem()); } }));
  const lb = $('#lb');
  if (lb) {
    const im = $('img', lb), close = () => { lb.hidden = true; im.removeAttribute('src'); document.documentElement.style.overflow = ''; };
    document.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z) { im.src = z.dataset.zoom; lb.hidden = false; document.documentElement.style.overflow = 'hidden'; } else if (!lb.hidden && e.target.closest('#lb')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  // filter chips (works, journal). Whole-word match so "ai" never matches "detail".
  const chips = $$('#filters button'), items = $$('#list [data-cat]');
  function setFilter(f) {
    chips.forEach(c => c.classList.toggle('on', c.dataset.f === f));
    let n = 0;
    items.forEach(it => { const show = f === 'all' || it.dataset.cat.split(' ').includes(f); it.hidden = !show; if (show && it.classList.contains('pj')) it.classList.toggle('flip', n++ % 2 === 1); });
  }
  chips.forEach(c => c.addEventListener('click', () => setFilter(c.dataset.f)));
  const q = new URLSearchParams(location.search).get('f');
  if (q && chips.some(c => c.dataset.f === q)) { setFilter(q); const l = $('#list'); if (l) requestAnimationFrame(() => window.scrollTo(0, $('.pi').getBoundingClientRect().top + window.scrollY - 5 * rem())); }
})();

// ---- HOONS ----
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // today in Sydney: opening hours line + the row in each hours table
  try {
    const di = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: 'Australia/Sydney', weekday: 'short' }).format(new Date()));
    $$('[data-h]').forEach(el => { const h = JSON.parse(el.dataset.h)[di]; el.textContent = h ? 'Open today ' + h : 'Closed today'; });
    $$('[data-hrs]').forEach(ul => { const li = ul.children[di]; if (li) li.classList.add('today'); });
  } catch (e) {}
  // stylists: two filters at once (salon suburb + specialty)
  const list = $('#plist');
  if (list) {
    const items = $$('.sb', list), empty = $('#pempty'), st = { sub: 'all', cat: 'all' };
    const apply = () => { let n = 0; items.forEach(it => { const ok = (st.sub === 'all' || it.dataset.sub === st.sub) && (st.cat === 'all' || it.dataset.cat.split(' ').includes(st.cat)); it.hidden = !ok; if (ok) it.classList.toggle('flip', n++ % 2 === 1); }); if (empty) empty.hidden = n > 0; };
    [['#f-sub', 'sub'], ['#f-cat', 'cat']].forEach(([sel, key]) => $$(sel + ' button').forEach(b => b.addEventListener('click', () => { st[key] = b.dataset.f; $$(sel + ' button').forEach(x => x.classList.toggle('on', x === b)); apply(); })));
  }
  // gift cards: pick an amount
  const picks = $$('.amt'), own = $('#gc-own');
  picks.forEach(b => b.addEventListener('click', () => { picks.forEach(x => x.classList.toggle('on', x === b)); if (own) own.value = ''; }));
  if (own) own.addEventListener('input', () => { own.value = own.value.replace(/[^0-9]/g, ''); if (own.value) picks.forEach(x => x.classList.remove('on')); });
  const buy = $('#gc-buy'); if (buy) buy.addEventListener('click', e => e.preventDefault());
})();
