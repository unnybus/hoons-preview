// HOONS 시안2. byeon.d v7.js 그대로, 바뀐 곳: 줄 위치, 지점 수, 글자 "o"에서 열리는 원, 오늘 영업시간
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, ei = t => t * t * t;

  const hd = $('#hd'), hero = $('#hero'), media = $('#heroMedia'), heroH = $('#heroH'), heroScroll = $('.hero-scroll');
  const wk = $('#stylists'), rows = $$('.wk-row'), wkT = $('#wkT'), wkRows = $('.wk-rows');
  const why = $('#why'), whyS = $$('.why-s'), whyP = $$('#whyP li');
  const sv = $('#salons'), svT = $('#svT'), svI = $('#svI'), svB = $('#svB'), svFloat = $('#svFloat'), floats = $$('#svFloat img');
  const svInk = $('#svInk'), svSl = $('#svSl'), svImgs = $$('.sv-imgs img'), svTitles = $$('.sv-titles h3'), svDescs = $$('.sv-descs>div'), svNum = $('#svNum');
  const ft = $('#contact'), mm = $('#mm'), burger = $('#burger');
  const N = svImgs.length, ROW_BASE = [-20, -14], ROW_BASE_M = [-9, -46];
  const Z = .75, SL = .7, TAIL = .3;         // services timeline, in viewport heights
  let vw, vh, rem, mob, MH = 0, F = 2, floatH = 0, dot = { cx: .31, cy: .27, r: .11 }, svIdx = -1, whyIdx = -1;
  let sy = window.scrollY, raf = 0;

  // locate the counter (the hole) of the "o" in the real font, so the circle opens exactly from it
  async function dotMetrics() {
    const fam = '"Plus Jakarta Sans"';
    try { await document.fonts.load('700 200px ' + fam, 'o'); } catch (e) {}
    const S = 200, c = document.createElement('canvas'); c.width = S * 1.2; c.height = S * 1.4;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.font = '700 ' + S + 'px ' + fam + ',sans-serif'; x.textBaseline = 'alphabetic'; const B = S * 1.1; x.fillText('o', 20, B);
    const d = x.getImageData(0, 0, c.width, c.height).data, on = (px, y) => d[(y * c.width + px) * 4 + 3] > 128;
    let a = 1e9, b = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let px = 0; px < c.width; px++) if (on(px, y)) { if (px < a) a = px; if (px > b) b = px; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (b < 0) return;
    const my = Math.round((y0 + y1) / 2), mx = Math.round((a + b) / 2); let l = mx, r = mx;
    if (on(mx, my)) return;                                    // no counter found
    while (l > a && !on(l, my)) l--; while (r < b && !on(r, my)) r++;
    dot = { cx: (mx - 20) / S, cy: (B - my) / S, r: (r - l) / 2 / S * .92 };
  }

  function measure() {
    vw = window.innerWidth; vh = window.innerHeight; rem = parseFloat(getComputedStyle(document.documentElement).fontSize); mob = vw <= 820;
    MH = mob ? Math.min(47 * rem, vh - 36 * rem) : Math.min(23.7 * rem, vh - 26 * rem);
    document.documentElement.style.setProperty('--mh', MH + 'px');
    floatH = 0; floats.forEach(f => { floatH = Math.max(floatH, f.offsetTop + f.offsetHeight); });
    F = (floatH + (mob ? 14 : 15) * rem) / vh + .15;
    sv.style.height = (1 + F + Z + N * SL + TAIL) * vh + 'px';
  }

  function update() {
    const y = sy;
    hd.classList.toggle('is-top', window.scrollY < 8);

    // hero: media shrinks from full-bleed to a card, headline fades in around it
    const hp = clamp(y / (hero.offsetHeight - vh)), e = eio(clamp(hp / .72));
    const mw = mob ? 23 * rem : MH * 16 / 9, cw = lerp(vw, mw, e), ch = lerp(vh, MH, e);
    media.style.width = cw + 'px'; media.style.height = ch + 'px';
    media.style.setProperty('--ov', 1 - clamp(e / .85));
    hero.style.setProperty('--o', clamp((e - .5) / .4));
    heroScroll.style.setProperty('--so', 1 - clamp(hp / .08));
    const heroDark = window.scrollY < hero.offsetHeight - vh * .9 && (vh - ch) / 2 < 2.4 * rem;

    // works: rows drift sideways in opposite directions
    const wr = wk.getBoundingClientRect(), wp = clamp((vh - wr.top) / (wr.height + vh));
    rows.forEach((r, i) => { r.style.transform = `translate3d(${((mob ? ROW_BASE_M : ROW_BASE)[i] + (+r.dataset.dir) * (wp - .5) * (mob ? 14 : 18)) * rem}px,0,0)`; });
    const tr = wkRows.getBoundingClientRect();
    if (tr.top + tr.height / 2 < vh * .82) wkT.classList.add('in');

    // why: pinned slides, wipes alternate from right and left
    const yr = why.getBoundingClientRect(), seg = clamp(-yr.top / (yr.height - vh)) * (whyS.length - 1);
    let wi = 0;
    whyS.forEach((s, k) => { if (!k) return; const r = eio(clamp((seg - (k - 1) - .2) / .65)), c = (1 - r) * 100; s.style.clipPath = k % 2 ? `inset(0 0 0 ${c}%)` : `inset(0 ${c}% 0 0)`; s.style.visibility = r ? 'visible' : 'hidden'; if (r > .5) wi = k; });
    if (wi !== whyIdx) { whyIdx = wi; whyP.forEach((l, k) => l.classList.toggle('on', k === wi)); }
    const whyDark = yr.top <= 2.5 * rem && yr.bottom > 2.5 * rem;

    // services
    const sr = sv.getBoundingClientRect(), P = -sr.top / vh;      // 0 when the stage pins
    let svDark = false;
    if (P > -1.2 && sr.bottom > -vh * .2) {
      const te = eio(clamp((P + .55) / .8)), fsBig = (mob ? 5.6 : 17) * rem, fsSmall = (mob ? 2.8 : 3) * rem, fs = lerp(fsBig, fsSmall, te);
      svT.style.fontSize = fs + 'px'; svT.style.top = lerp((mob ? 9 : 10.4) * rem, vh / 2, te) + 'px';
      const fy = (mob ? 14 : 15) * rem - Math.max(0, P) * vh;
      svFloat.style.transform = `translate3d(0,${fy}px,0)`;
      floats.forEach((f, i) => { const k = f.classList.contains('f-s') ? .28 : f.classList.contains('f-m') ? .12 : 0; f.style.transform = `translate3d(0,${-Math.max(0, P) * vh * k}px,0)`; });
      const zt = clamp((P - F) / Z);
      if (zt > 0) {
        const ir = svI.getBoundingClientRect(), by = svB.getBoundingClientRect().bottom, stTop = sv.firstElementChild.getBoundingClientRect().top;
        const cx = ir.left + dot.cx * fs, cy = by - dot.cy * fs - stTop, r0 = dot.r * fs;
        const R = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 4;
        const rr = lerp(r0, R, ei(zt));
        svInk.style.visibility = 'visible'; svInk.style.clipPath = `circle(${rr}px at ${cx}px ${cy}px)`;
        svDark = sr.bottom > 2.5 * rem && rr >= Math.hypot(Math.max(cx - 3 * rem, vw - 3 * rem - cx), cy - 2.5 * rem) * .8;
      } else svInk.style.visibility = 'hidden';
      const so = clamp((zt - .72) / .28);
      svSl.style.opacity = so; svSl.style.visibility = so > 0 ? 'visible' : 'hidden';
      const s = (P - F - Z) / SL, i0 = clamp(Math.floor(s), 0, N - 1), t = Math.min(N - 1, i0 + eio(clamp((s - i0 - .45) / .55)));
      const dx = (mob ? 16 : 27.06) * rem, dy = (mob ? 58 : 42.2) * rem;
      svImgs.forEach((im, k) => { const d = k - t; im.style.transform = `translate3d(${d * dx}px,${d * dy}px,0)`; im.style.visibility = Math.abs(d) < 1.6 ? 'visible' : 'hidden'; });
      const idx = Math.round(t);
      if (idx !== svIdx) { svIdx = idx; svTitles.forEach((h, k) => h.classList.toggle('on', k === idx)); svDescs.forEach((h, k) => h.classList.toggle('on', k === idx)); svNum.style.transform = `translateY(${-idx * 1.2}em)`; }
    }

    const fr = ft.getBoundingClientRect();
    hd.classList.toggle('is-dark', heroDark || whyDark || svDark || fr.top <= 2.5 * rem);
  }

  function loop() {
    const target = window.scrollY, d = target - sy;
    sy = Math.abs(d) < .4 ? target : sy + d * .16;
    update();
    raf = sy === target ? 0 : requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', () => { measure(); sy = window.scrollY; update(); });
  window.addEventListener('load', () => { measure(); update(); });
  whyP.forEach((l, k) => l.firstElementChild.addEventListener('click', () => { const top = why.getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: top + (why.offsetHeight - vh) * k / (whyP.length - 1) + (k ? vh * .12 : 0), behavior: 'smooth' }); }));
  const closeMenu = () => { mm.classList.remove('open'); hd.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => { const o = mm.classList.toggle('open'); hd.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o); });
  $$('a', mm).forEach(a => a.addEventListener('click', closeMenu));

  // today's opening hours, in Sydney time
  try {
    const di = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: 'Australia/Sydney', weekday: 'short' }).format(new Date()));
    $$('[data-h]').forEach(el => { const h = JSON.parse(el.dataset.h)[di]; el.textContent = h ? 'Open today ' + h : 'Closed today'; });
  } catch (e) {}

  measure(); update();
  dotMetrics().then(() => { measure(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); update(); });
})();

/* Recent Styles: scroll-linked columns */
(()=>{const cols=document.getElementById('psCols');if(!cols||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const sec=cols.closest('.ps'),box=cols.parentElement,C=[...cols.children];let raf=0;
const upd=()=>{raf=0;const r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;const p=Math.min(1,Math.max(0,-r.top/run));
const vh=box.clientHeight;C.forEach(c=>{const range=Math.max(0,c.scrollHeight-vh);const y=c.classList.contains('up')?-p*range:-(1-p)*range;c.style.transform=`translate3d(0,${y.toFixed(1)}px,0)`});
const over=Math.max(0,cols.scrollWidth-box.clientWidth);const start=box.clientWidth*.22;const x=start+(-over-start)*p;cols.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`};
const on=()=>{if(!raf)raf=requestAnimationFrame(upd)};addEventListener('scroll',on,{passive:true});addEventListener('resize',on);upd()})();

/* Recent Styles: tiles crossfade one at a time, like a slow GIF */
(()=>{const b=document.getElementById('igB');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const T=[...b.querySelectorAll('.ig-t')];let vis=false;new IntersectionObserver(es=>{vis=es[0].isIntersecting},{rootMargin:'200px'}).observe(b);
const seq=[0,1,2,3,0,4,5,6];let k=0;
setInterval(()=>{if(!vis||document.hidden)return;let t=T[seq[k++%seq.length]];if(!t||t.offsetParent===null)return;
const im=t.querySelectorAll('img');if(im.length<2)return;let i=[...im].findIndex(x=>x.classList.contains('on'));const n=im[(i+1)%im.length];
if(!n.complete){n.loading='eager';return}im[i].classList.remove('on');n.classList.add('on');t.href=n.dataset.href;
const c=t.querySelector('.cap');c.querySelector('b').textContent=n.dataset.s;c.querySelector('i').textContent='by '+n.dataset.b},1500)})();
