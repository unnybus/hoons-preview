/* HOONS 예약 화면(시안2, Timely 연결판 12/20). 지점 → 디자이너 → 시술까지는 HOONS 화면, 날짜·시간·손님 정보·예약금은 Timely 예약 화면에서 한다.
   Timely는 공개 API가 없어(지원팀 답 12/8) 빈 시간과 결제를 이 화면에서 다룰 수 없다. 넘기는 주소는 Timely 공식 "Book now link" 형식(location, staff, product).
   여는 방식 D.open: tab = PC는 새 탭·휴대폰은 같은 탭, modal = PC는 페이지 안 창(Timely 공식 스크립트)·휴대폰은 같은 탭. 주소 뒤 ?open=tab|modal 로 바꿔 볼 수 있다. */
(function(){
  var D=window.HOONS,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var q=new URLSearchParams(location.search),S={step:1,salon:null,stylist:undefined,service:null,tab:null};
  var TL='https://bookings.gettimely.com/hoons/bb/book',TLJS='https://book.gettimely.com/widget/book-button-v1.5.js',MODE=q.get('open')||D.open||'tab';
  var by=function(a,id){return a.filter(function(x){return x.id===id})[0]};
  var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  if(q.get('salon')&&by(D.salons,q.get('salon'))){S.salon=q.get('salon');S.step=2}
  if(S.salon&&q.get('stylist')==='any'){S.stylist=null;S.step=3}
  if(q.get('stylist')&&by(D.stylists,q.get('stylist'))){var p=by(D.stylists,q.get('stylist'));S.salon=p.salon;S.stylist=p.id;S.step=3}
  if(q.get('service')&&by(D.services,q.get('service'))){var sv=by(D.services,q.get('service'));S.service=sv.id;if(sv.beauty)S.salon='beauty';if(!S.salon)S.step=1;else if(S.stylist===undefined)S.step=2;else S.step=3}
  function salon(){return by(D.salons,S.salon)}function stylist(){return S.stylist?by(D.stylists,S.stylist):null}function service(){return S.service?by(D.services,S.service):null}
  function fp(x){return (x.pl&&S.salon&&x.pl[S.salon])||x.price||'On consultation'}  /* 가격 표기 = 고른 지점의 Timely 표기 그대로 */
  function ok(){return [0,!!S.salon,S.stylist!==undefined,!!S.service][S.step]}
  function opt(cls,attrs,inner,on){return '<button class="opt '+cls+(on?' on':'')+'" '+attrs+'>'+inner+'<span class="r"></span></button>'}
  var R={
   1:function(){return '<div class="opts">'+D.salons.map(function(s){return opt('','data-salon="'+s.id+'"','<span><span class="caps">'+s.suburb+'</span><b>'+esc(s.name)+'</b><small>'+esc(s.addr)+'</small></span>',S.salon===s.id)}).join('')+'</div>'},
   2:function(){var l=D.stylists.filter(function(p){return p.salon===S.salon});
     return '<div class="opts">'+opt('','data-stylist=""','<span><b>No preference</b><small>First available stylist at this salon</small></span>',S.stylist===null)+
       ['Director','Senior Stylist'].map(function(t){var g=l.filter(function(p){return p.tier===t});return g.length?'<p class="opt-k">'+t+'</p>'+g.map(function(p){return opt('has-ph','data-stylist="'+p.id+'"','<span class="bph"><img src="'+p.img+'" alt=""></span><span><b>'+esc(p.name)+'</b><small>'+p.title+'</small></span>',S.stylist===p.id)}).join(''):''}).join('')+'</div><p class="note">'+(l.length?'Only stylists at this salon are shown. Prices vary by stylist level.':'Your makeup or nail artist is confirmed after booking.')+'</p>'},
   3:function(){var b=salon().beauty,gs=D.groups.filter(function(g){return !!g.beauty===!!b}),tabs,list;
     if(b){tabs=gs[0].subs;if(tabs.indexOf(S.tab)<0)S.tab=(service()&&service().sub)||tabs[0];list=D.services.filter(function(x){return x.beauty&&x.sub===S.tab})}
     else{tabs=gs.map(function(g){return g.id});if(tabs.indexOf(S.tab)<0)S.tab=(service()&&service().g)||tabs[0];list=D.services.filter(function(x){return x.g===S.tab})}
     return '<div class="tabs">'+tabs.map(function(t){var n=b?t:by(D.groups,t).name;return '<button data-tab="'+esc(t)+'"'+(t===S.tab?' class="on"':'')+'>'+esc(n)+'</button>'}).join('')+'</div><div class="opts one">'+
       list.map(function(x){return opt('svc','data-service="'+x.id+'"','<span><b>'+esc(x.name)+'</b><small>'+x.dur+'</small>'+(x.notes&&x.notes.length?'<small class="sn">'+x.notes.map(esc).join('<br>')+'</small>':'')+'</span><span class="bpr">'+fp(x)+'</span>',S.service===x.id)}).join('')+'</div><p class="note">Prices vary by stylist level and hair length.</p>'}
  };
  function sumRows(){var s=S.salon&&salon(),p=stylist(),x=S.service&&service(),tbd='<dd class="tbd">To be selected</dd>',r=[];
    r.push(['Salon',s?'<dd>'+esc(s.name)+', '+s.suburb+'</dd>':tbd]);
    r.push(['Stylist',S.stylist===undefined?tbd:'<dd>'+(p?esc(p.name):'No preference')+'</dd>']);r.push(['Service',x?'<dd>'+esc(x.name)+' · '+x.dur+'</dd>':tbd]);
    r.push(['Price',x?'<dd>'+fp(x)+'</dd>':tbd]);
    return r.map(function(a){return '<div><dt>'+a[0]+'</dt>'+a[1]+'</div>'}).join('')}
  function vals(i){var s=S.salon&&salon(),p=stylist(),x=S.service&&service();return [0,s?s.name+', '+s.suburb:'',S.stylist===undefined?'':(p?p.name:'No preference'),x?x.name:''][i]}
  function ctx(i){var s=S.salon&&salon(),p=stylist();if(i===2&&s)return esc(s.name)+' · '+s.suburb;if(i===3&&s)return (p?esc(p.name):'No preference')+' · '+esc(s.name);return ''}
  function keep(){var a=[];if(S.salon)a.push('salon='+S.salon);if(S.stylist!==undefined)a.push('stylist='+(S.stylist||'any'));if(S.service)a.push('service='+encodeURIComponent(S.service));if(q.get('open'))a.push('open='+q.get('open'));
    try{history.replaceState(null,'',location.pathname+(a.length?'?'+a.join('&'):''))}catch(e){}}
  function draw(){
    $$('.bk-step').forEach(function(el){var i=+el.dataset.s;el.classList.toggle('is-active',i===S.step);el.classList.toggle('is-done',i<S.step);$('.v',el).textContent=i<S.step?vals(i):'';
      var c=ctx(i);$('.ctx',el).innerHTML=c?'<span>'+c+'</span>'+(i===2?'<a href="#" data-edit="1">Change</a>':''):'';if(i===S.step)$('.bk-c',el).innerHTML=R[i]()});
    $$('#bk-prog i').forEach(function(el,i){el.classList.toggle('on',i<S.step)});
    $('#sum').innerHTML=sumRows();
    var b=$('#bk-next'),x=service(),dm=S.step===3&&x&&!x.tl;b.disabled=!ok();b.textContent=S.step<3?'Continue':(dm?'Enquire on Instagram':'Choose date & time');
    $('#bk-note').textContent=dm?'This service is booked by Instagram DM.':'Date, time and deposit are confirmed on the next page.';keep()}
  function go(n){S.step=n;draw();window.scrollTo(0,0)}
  function tlUrl(){var s=salon(),p=stylist(),x=service(),a=['location='+s.loc];if(p&&p.staff)a.push('staff='+p.staff);a.push('product='+x.tl);return TL+'?'+a.join('&')}
  function inPage(){var s=salon(),p=stylist(),x=service(),o={location:s.loc,product:x.tl,dontCreateButton:true};if(p&&p.staff)o.staff=p.staff;new window.timelyButton('hoons',o).start()}
  function handoff(){var x=service();if(!x.tl){window.open(x.beauty?D.igb:D.ig,'_blank','noopener');return}
    var u=tlUrl(),small=window.innerWidth<768||/Android|iPhone|iPod/i.test(navigator.userAgent);
    if(small){location.href=u;return}
    if(MODE==='modal'){if(window.timelyButton){inPage();return}
      var sc=document.createElement('script');sc.id='timelyScript';sc.src=TLJS;sc.onload=inPage;sc.onerror=function(){window.open(u,'_blank','noopener')};document.head.appendChild(sc);return}
    window.open(u,'_blank','noopener')}
  document.addEventListener('click',function(e){var t=e.target.closest('[data-salon],[data-stylist],[data-service],[data-tab],[data-edit]');if(!t)return;var d=t.dataset;
    if('edit' in d){e.preventDefault();go(+d.edit);return}
    if('salon' in d){if(S.salon!==d.salon){S.stylist=undefined;if(S.service&&!!service().beauty!==!!by(D.salons,d.salon).beauty)S.service=null;S.tab=null}S.salon=d.salon}
    if('stylist' in d)S.stylist=d.stylist||null;
    if('service' in d)S.service=d.service;
    if('tab' in d)S.tab=d.tab;
    draw()});
  $('#bk-next').addEventListener('click',function(){if(!ok())return;if(S.step<3){go(S.step+1);return}handoff()});
  $('#bk-back').addEventListener('click',function(){if(S.step>1)go(S.step-1);else history.length>1?history.back():location.href='index.html'});
  draw();
})();
