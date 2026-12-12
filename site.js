/* HOONS 공통 동작: 메뉴, 전화·길찾기 목록, 오늘 영업시간, 디자이너 필터, 시술 탭, 기프트 금액 */
(function(){
  var $=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  $('[data-open]').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.dataset.open);if(t)t.classList.add('on')})});
  $('[data-close]').forEach(function(b){b.addEventListener('click',function(){document.getElementById(b.dataset.close).classList.remove('on')})});
  $('.sheet').forEach(function(s){s.addEventListener('click',function(e){if(e.target===s)s.classList.remove('on')})});
  // 시드니 요일 기준
  var d=0;try{var wd=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',weekday:'short'}).format(new Date());d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(wd)}catch(e){d=new Date().getDay()}
  $('[data-open-today]').forEach(function(el){try{var h=JSON.parse(el.dataset.openToday)[d];el.textContent=h?('Open today '+h):'Closed today'}catch(e){}});
  $('.hours li').forEach(function(li){if(+li.dataset.day===d){li.classList.add('today');li.firstChild.textContent+=' · Today'}});
  // 디자이너 필터
  var st={salon:'',cat:''},cards=$('#stys .sty');
  $('.flt-g').forEach(function(g){$('button',g).forEach(function(b){b.addEventListener('click',function(){$('button',g).forEach(function(x){x.classList.remove('on')});b.classList.add('on');st[g.dataset.f]=b.dataset.v;var n=0;
    cards.forEach(function(c){var ok=(!st.salon||c.dataset.salon===st.salon)&&(!st.cat||(' '+c.dataset.cat+' ').indexOf(' '+st.cat+' ')>-1);c.classList.toggle('hide',!ok);if(ok)n++});
    var none=document.getElementById('flt-none');if(none)none.style.display=n?'none':'block'})})});
  // 시술 탭: 화면에 보이는 분류 표시
  var nav=document.getElementById('sv-nav');
  if(nav&&'IntersectionObserver' in window){var links=$('a',nav),secs=$('.sv-g');
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){links.forEach(function(a){var on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',on);if(on&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=a.offsetLeft-20})}})},{rootMargin:'-25% 0px -65% 0px'});
    secs.forEach(function(s){io.observe(s)})}
  // 기프트 금액
  var buy=document.getElementById('gc-buy');
  $('#amts .amt').forEach(function(b){b.addEventListener('click',function(){$('#amts .amt').forEach(function(x){x.classList.remove('on')});b.classList.add('on');if(buy)buy.textContent='Buy $'+b.dataset.v+' gift card'})});
})();

/* v5: mark the price-list tabs while they are stuck under the floating header */
(function(){var n=document.querySelector('.sv-nav');if(!n)return;var f=function(){n.classList.toggle('stuck',window.innerWidth<=820&&n.getBoundingClientRect().top<=66)};window.addEventListener('scroll',f,{passive:true});f()})();

/* v7: the fixed Book button raises three choices; closes on the dim area, Esc, or after a choice */
(function(){var d=document.getElementById('dock');if(!d)return;var b=d.querySelector('.dock-btn'),sc=document.querySelector('.dock-scrim');
  var set=function(on){d.classList.toggle('on',on);b.setAttribute('aria-expanded',on?'true':'false')};
  b.addEventListener('click',function(){set(!d.classList.contains('on'))});
  if(sc)sc.addEventListener('click',function(){set(false)});
  [].forEach.call(d.querySelectorAll('.dock-opts>*'),function(o){o.addEventListener('click',function(){set(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  window.addEventListener('pageshow',function(){set(false)});
  if('IntersectionObserver' in window){var seen=[],own=[].filter.call(document.querySelectorAll('a.btn-s'),function(x){return (x.getAttribute('href')||'').indexOf('book.html')===0&&!d.contains(x)});
    var io=new IntersectionObserver(function(es){es.forEach(function(en){var i=seen.indexOf(en.target);if(en.isIntersecting&&i<0)seen.push(en.target);if(!en.isIntersecting&&i>-1)seen.splice(i,1)});d.classList.toggle('away',seen.length>0)});own.forEach(function(x){io.observe(x)})}
})();
