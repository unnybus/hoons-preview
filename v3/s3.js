// HOONS 시안3. byeon.d v6 app.js 그대로 + 아래 두 가지
// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

// nav rotating tag (lamalama style)
const tags=['Korean hair salon','Six salons in Sydney','Strathfield · Chatswood · Eastwood','Book online'];
let ti=0;const tagEl=document.getElementById('navtag');
if(tagEl) setInterval(()=>{ti=(ti+1)%tags.length;tagEl.style.opacity=0;setTimeout(()=>{tagEl.textContent=tags[ti];tagEl.style.opacity=1},250)},3200);
if(tagEl) tagEl.style.transition='opacity .25s';

// live clock, Sydney time
function tick(){const el=document.getElementById('clock');if(!el)return;const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Australia/Sydney'}));const p=n=>String(n).padStart(2,'0');const t=`[ ● ${p(d.getHours())} : ${p(d.getMinutes())} : ${p(d.getSeconds())} ]`;el.textContent=t}
tick();setInterval(tick,1000);

// close mobile nav
document.querySelectorAll('.nav .menu a').forEach(a=>a.addEventListener('click',()=>document.getElementById('nav')?.classList.remove('open')));
addEventListener('click',e=>{const n=document.getElementById('nav');if(n&&n.classList.contains('open')&&!n.contains(e.target))n.classList.remove('open')});

// mailto fallback form
function sendMail(f){const body=`이름: ${f.name.value}\n브랜드: ${f.brand?.value||''}\n연락처: ${f.contact.value}\n\n${f.msg.value}`;location.href=`mailto:hello@byeonjinsun.space?subject=${encodeURIComponent('[byeon.d] '+(f.brand?.value||f.name.value))}&body=${encodeURIComponent(body)}`}

// work rows: click to expand (one open at a time); "View case" link navigates
document.querySelectorAll(".row[data-href]").forEach(row=>{
 const toggle=e=>{if(e.target.closest("a"))return;if(matchMedia("(max-width:1000px)").matches){location.href=row.dataset.href;return}const open=row.classList.contains("open");document.querySelectorAll(".row.open").forEach(r=>r.classList.remove("open"));if(!open){row.classList.add("open");row.querySelector(".gallery .gi")?.scrollTo({left:0})}};
 row.addEventListener("click",toggle);row.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle(e)}})});
if(document.body.classList.contains("works")){const openHash=()=>{const r=location.hash&&document.getElementById(location.hash.slice(1));if(r&&r.classList.contains("row")&&!r.classList.contains("open")){r.click();setTimeout(()=>scrollTo(0,r.getBoundingClientRect().top+scrollY-100),50)}};openHash();addEventListener("hashchange",openHash)}

// what we do: mobile card scroller progress line
(function(){const l=document.querySelector(".what .lists"),p=document.querySelector(".what .prog i");if(!l||!p)return;
 const upd=()=>{const vis=l.clientWidth/l.scrollWidth;const max=l.scrollWidth-l.clientWidth;const x=max?l.scrollLeft/max:0;p.style.setProperty("--w",(vis*100).toFixed(1)+"%");p.style.setProperty("--x",(x*(l.clientWidth*(1-vis))).toFixed(1)+"px")};
 l.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);upd()})();



// works: category filter (lamalama bottom bar)
(function(){const fb=document.querySelectorAll(".filters button");if(!fb.length)return;const items=[...document.querySelectorAll("[data-cat]")];
 fb.forEach(b=>b.addEventListener("click",()=>{fb.forEach(x=>x.classList.remove("on"));b.classList.add("on");const f=b.dataset.f;items.forEach(it=>{it.style.display=(f==="all"||it.dataset.cat.split(" ").includes(f))?"":"none"})}));const q=new URLSearchParams(location.search).get("f");if(q){const b=[...fb].find(x=>x.dataset.f===q);if(b)b.click()}})();

// hero bar: line shrinks right→left, labels scramble out right→left (lamalama mono-text-reveal)
const GLYPHS="*_%#%@$(!/";
function scramble(el,show,dur){const full=el.dataset.full??(el.dataset.full=el.textContent);const n=full.length;if(el._raf)cancelAnimationFrame(el._raf);const t0=performance.now();el.dataset.anim="1";
 function f(t){const p=Math.min(1,(t-t0)/dur);const fast=1-Math.pow(1-p,3),slow=p;
  let keep,len;if(show){len=Math.round(n*fast);keep=Math.round(n*slow)}else{keep=Math.round(n*(1-fast));len=Math.round(n*(1-slow))}
  let out=full.slice(0,keep);for(let i=keep;i<len;i++)out+=full[i]===" "?" ":GLYPHS[Math.random()*GLYPHS.length|0];
  el.textContent=out;if(p<1)el._raf=requestAnimationFrame(f);else{el.textContent=show?full:"";delete el.dataset.anim}}
 el._raf=requestAnimationFrame(f)}
let barGone=false;
// lock each label width so text always recedes toward its own left edge (right-aligned labels would otherwise shrink rightward)
function lockBar(){const bar=document.getElementById("herobar");if(!bar||barGone)return;bar.querySelectorAll("span").forEach(sp=>{sp.style.width="";sp.style.width=Math.ceil(sp.getBoundingClientRect().width)+"px"})}
document.fonts?.ready.then(lockBar);addEventListener("load",lockBar);addEventListener("resize",lockBar);
function barState(gone){const bar=document.getElementById("herobar");if(!bar||gone===barGone)return;barGone=gone;bar.classList.toggle("gone",gone);
 // delay = moment the line end (expo-out, .5s) passes each label, so labels vanish right→left and return left→right
 const br=bar.getBoundingClientRect();bar.querySelectorAll("span").forEach(sp=>{const r=sp.getBoundingClientRect();
  const frac=gone?(r.right-br.left)/br.width:1-(r.left-br.left)/br.width;const delay=-Math.log2(Math.max(frac,0.03))*52;
  sp.style.transitionDelay=delay.toFixed(0)+"ms"})}

// hero: fixed bg + dissolve under text; bar line shrinks + labels scramble; text scrolls (lamalama)
(function(){const bg=document.querySelector(".hero-bg"),hero=document.querySelector(".frame");if(!bg||!hero)return;
function onScroll(){const vh=innerHeight,y=scrollY;const p=Math.min(1,y/vh);
 bg.style.setProperty("--hero-zoom",(1+p*0.08).toFixed(3));bg.style.opacity=y>vh*1.3?"0":"1";
 bg.style.setProperty("--grad",Math.min(1,Math.max(0,(y-vh*0.05)/(vh*0.35))).toFixed(3));
 barState(y>24);}
addEventListener("scroll",()=>requestAnimationFrame(onScroll),{passive:true});onScroll();})();

// services accordion (v6)
document.querySelectorAll('.s6-row').forEach(r=>{const t=()=>{const o=r.classList.contains('open');document.querySelectorAll('.s6-row.open').forEach(x=>x.classList.remove('open'));if(!o)r.classList.add('open')};r.querySelector('.s6-top').addEventListener('click',t);r.addEventListener('keydown',e=>{if(e.target===r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t()}})});
// salons: today's hours in Sydney
(function(){try{const di=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(new Intl.DateTimeFormat('en-US',{timeZone:'Australia/Sydney',weekday:'short'}).format(new Date()));document.querySelectorAll('[data-h]').forEach(el=>{const h=JSON.parse(el.dataset.h)[di];el.textContent=h?'Open today, '+h.replace('–',' – '):'Closed today'})}catch(e){}})();
