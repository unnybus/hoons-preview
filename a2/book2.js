/* HOONS 예약 화면(시안2). 시안1 book.js와 같은 동작이고, byeon.d css와 겹치는 class 이름 두 개(ph, pr)만 바꿨다. 지점 → 디자이너 → 시술 → 날짜·시간 → 정보·예약금 → 완료.
   시간표는 영업시간으로 만든 예시이며, 실제 빈 시간은 Timely 연결 후 채워진다. */
(function(){
  var D=window.HOONS,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var q=new URLSearchParams(location.search),S={step:1,salon:null,stylist:undefined,service:null,date:null,time:null,tab:null,month:null,agree:false};
  var by=function(a,id){return a.filter(function(x){return x.id===id})[0]};
  var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  if(q.get('salon')&&by(D.salons,q.get('salon'))){S.salon=q.get('salon');S.step=2}
  if(q.get('stylist')&&by(D.stylists,q.get('stylist'))){var p=by(D.stylists,q.get('stylist'));S.salon=p.salon;S.stylist=p.id;S.step=3}
  if(q.get('service')&&by(D.services,q.get('service'))){var sv=by(D.services,q.get('service'));S.service=sv.id;if(sv.beauty)S.salon='beauty';if(!S.salon)S.step=1;else if(S.stylist===undefined)S.step=2;else S.step=4}
  var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var today=new Date();today.setHours(0,0,0,0);
  function salon(){return by(D.salons,S.salon)}function stylist(){return S.stylist?by(D.stylists,S.stylist):null}function service(){return S.service?by(D.services,S.service):null}
  function fp(v){return v?('from $'+v):'On consultation'}
  function fd(d){return DW[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()].slice(0,3)+' '+d.getFullYear()}
  function ft(m){var h=Math.floor(m/60),mm=m%60,ap=h<12?'am':'pm';h=h%12||12;return h+':'+(mm<10?'0':'')+mm+' '+ap}
  function when(){return S.date&&S.time!=null?fd(S.date)+', '+ft(S.time):null}
  function ok(){return [0,!!S.salon,S.stylist!==undefined,!!S.service,!!(S.date&&S.time!=null),S.agree][S.step]}
  function opt(cls,attrs,inner,on){return '<button class="opt '+cls+(on?' on':'')+'" '+attrs+'>'+inner+'<span class="r"></span></button>'}
  var R={
   1:function(){return '<div class="opts">'+D.salons.map(function(s){return opt('','data-salon="'+s.id+'"','<span><span class="caps">'+s.suburb+'</span><b>'+esc(s.name)+'</b><small>'+esc(s.addr)+'</small></span>',S.salon===s.id)}).join('')+'</div>'},
   2:function(){var l=D.stylists.filter(function(p){return p.salon===S.salon});
     return '<div class="opts">'+opt('','data-stylist=""','<span><b>No preference</b><small>First available stylist at this salon</small></span>',S.stylist===null)+
       l.map(function(p){return opt('has-ph','data-stylist="'+p.id+'"','<span class="bph"><img src="'+p.img+'" alt=""></span><span><b>'+esc(p.name)+'</b><small>'+p.title+'</small><small>'+esc(p.spec)+'</small></span>',S.stylist===p.id)}).join('')+'</div><p class="note">'+(l.length?'Only stylists at this salon are shown.':'Your beauty artist is confirmed after booking.')+'</p>'},
   3:function(){var b=salon().beauty,gs=D.groups.filter(function(g){return !!g.beauty===!!b}),tabs,list;
     if(b){tabs=gs[0].subs;if(tabs.indexOf(S.tab)<0)S.tab=(service()&&service().sub)||tabs[0];list=D.services.filter(function(x){return x.beauty&&x.sub===S.tab})}
     else{tabs=gs.map(function(g){return g.id});if(tabs.indexOf(S.tab)<0)S.tab=(service()&&service().g)||tabs[0];list=D.services.filter(function(x){return x.g===S.tab})}
     return '<div class="tabs">'+tabs.map(function(t){var n=b?t:by(D.groups,t).name;return '<button data-tab="'+esc(t)+'"'+(t===S.tab?' class="on"':'')+'>'+esc(n)+'</button>'}).join('')+'</div><div class="opts one">'+
       list.map(function(x){return opt('svc','data-service="'+x.id+'"','<span><b>'+esc(x.name)+'</b><small>'+x.dur+'</small></span><span class="bpr">'+fp(x.price)+'</span>',S.service===x.id)}).join('')+'</div><p class="note">Prices vary by stylist level and hair length.</p><p class="add-svc"><a href="#" data-add="1">+ Add another service</a></p>'},
   4:function(){var s=salon(),m=S.month||(S.month=new Date(today.getFullYear(),today.getMonth(),1)),first=(m.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),h='';
     for(var i=0;i<first;i++)h+='<i></i>';
     for(var d=1;d<=n;d++){var dt=new Date(m.getFullYear(),m.getMonth(),d),off=dt<=today||!s.hours[dt.getDay()],on=S.date&&+dt===+S.date;h+='<button data-date="'+(+dt)+'"'+(off?' disabled':'')+(on?' class="on"':'')+'>'+d+'</button>'}
     var slots='';
     if(S.date){var hh=s.hours[S.date.getDay()].split('–'),a=+hh[0].slice(0,2)*60+ +hh[0].slice(3),z=+hh[1].slice(0,2)*60+ +hh[1].slice(3)-(service()?service().mins:60),k=0;
       for(var t=a;t<=z;t+=30){k++;if((k*7+S.date.getDate()*3)%5<2)continue;slots+='<button data-time="'+t+'"'+(S.time===t?' class="on"':'')+'>'+ft(t)+'</button>'}
       slots='<p class="lab">'+fd(S.date)+'</p><div class="slots">'+slots+'</div>'}
     else slots='<p class="mut sm">Choose a date to see available times.</p>';
     var prevOff=m<=new Date(today.getFullYear(),today.getMonth(),1);
     return '<div class="cal-w"><div><div class="cal-hd"><span>'+MON[m.getMonth()]+' '+m.getFullYear()+'</span><span><button data-mon="-1"'+(prevOff?' disabled':'')+' aria-label="Previous month">‹</button><button data-mon="1" aria-label="Next month">›</button></span></div><div class="cal">'+['M','T','W','T','F','S','S'].map(function(x){return '<span>'+x+'</span>'}).join('')+h+'</div></div><div>'+slots+'<p class="note">Times shown in Sydney time. Greyed-out days are unavailable.</p></div></div>'},
   5:function(){return '<div class="form-g"><div><label class="fld">Full name<input placeholder="Jane Kim" autocomplete="name"></label><label class="fld">Mobile<input placeholder="04** *** ***" inputmode="tel"></label><label class="fld">Email (optional)<input placeholder="name@email.com" inputmode="email"></label><label class="fld">Notes for your stylist (optional)<textarea placeholder="Hair history, reference photos…"></textarea></label></div>'+
     '<div class="bk-m s5-sum"><div class="s5-hd"><p class="lab">Your booking</p><a href="#" data-edit="1">Edit</a></div><dl class="sum">'+sumRows(false)+'</dl></div>'+
     '<div><p class="lab" style="margin-bottom:10px">Deposit</p><div class="dep" style="margin-bottom:4px"><span>Due now</span><b>$'+D.deposit+'</b></div><p class="note" style="margin:0 0 16px">Balance is paid in salon on the day.</p><label class="fld">Card number<input placeholder="•••• •••• •••• ••••" inputmode="numeric"></label><div class="fld2"><label class="fld">Expiry<input placeholder="MM / YY"></label><label class="fld">CVC<input placeholder="•••"></label></div>'+
     '<label class="agree"><input type="checkbox" id="agree"'+(S.agree?' checked':'')+'><span>I agree to the appointment policy (changes, cancellations and no-shows).</span></label></div></div>'}
  };
  function sumRows(done){var s=S.salon&&salon(),p=stylist(),x=S.service&&service(),tbd='<dd class="tbd">To be selected</dd>',r=[];
    r.push(['Salon',s?'<dd>'+esc(s.name)+', '+s.suburb+'</dd>':tbd]);if(done&&s)r.push(['Address','<dd>'+esc(s.addr)+'</dd>']);
    r.push(['Stylist',S.stylist===undefined?tbd:'<dd>'+(p?esc(p.name):'No preference')+'</dd>']);r.push(['Service',x?'<dd>'+esc(x.name)+' · '+x.dur+'</dd>':tbd]);r.push(['When',when()?'<dd>'+when()+'</dd>':tbd]);
    r.push(done?['Deposit paid','<dd>$'+D.deposit+'</dd>']:['Price',x?'<dd>'+fp(x.price)+'</dd>':tbd]);
    return r.map(function(a){return '<div><dt>'+a[0]+'</dt>'+a[1]+'</div>'}).join('')}
  function vals(i){var s=S.salon&&salon(),p=stylist(),x=S.service&&service();return [0,s?s.name+', '+s.suburb:'',S.stylist===undefined?'':(p?p.name:'No preference'),x?x.name:'',when()||'',''][i]}
  function ctx(i){var s=S.salon&&salon(),p=stylist(),x=S.service&&service();if(i===2&&s)return esc(s.name)+' · '+s.suburb;if(i===3&&s)return (p?esc(p.name):'No preference')+' · '+esc(s.name);if(i===4&&x)return esc(x.name)+' · '+(p?esc(p.name):'No preference')+' · '+esc(s.name);if(i===5)return 'Almost done. Check your booking below.';return ''}
  function draw(){
    $$('.bk-step').forEach(function(el){var i=+el.dataset.s;el.classList.toggle('is-active',i===S.step);el.classList.toggle('is-done',i<S.step);$('.v',el).textContent=i<S.step?vals(i):'';
      var c=ctx(i);$('.ctx',el).innerHTML=c?'<span>'+c+'</span>'+(i===2?'<a href="#" data-edit="1">Change</a>':''):'';if(i===S.step)$('.bk-c',el).innerHTML=R[i]()});
    $$('#bk-prog i').forEach(function(el,i){el.classList.toggle('on',i<S.step)});
    $('#sum').innerHTML=sumRows(false);if(S.salon){$('#sum-img').src=salon().img}
    var b=$('#bk-next');b.disabled=!ok();b.textContent=S.step===5?'Pay deposit & book':'Continue';$('#bk-note').hidden=S.step===5;
    document.body.classList.toggle('s5',S.step===5)}
  function go(n){S.step=n;draw();window.scrollTo(0,0)}
  document.addEventListener('click',function(e){var t=e.target.closest('[data-salon],[data-stylist],[data-service],[data-tab],[data-date],[data-time],[data-mon],[data-edit]');if(!t)return;var d=t.dataset;
    if('edit' in d){e.preventDefault();go(+d.edit);return}
    if('salon' in d){if(S.salon!==d.salon){S.stylist=undefined;if(S.service&&!!service().beauty!==!!by(D.salons,d.salon).beauty)S.service=null;S.date=S.time=null;S.tab=null}S.salon=d.salon}
    if('stylist' in d)S.stylist=d.stylist||null;
    if('service' in d){S.service=d.service;S.time=null}
    if('tab' in d)S.tab=d.tab;
    if('mon' in d)S.month=new Date(S.month.getFullYear(),S.month.getMonth()+ +d.mon,1);
    if('date' in d){S.date=new Date(+d.date);S.time=null}
    if('time' in d)S.time=+d.time;
    draw()});
  document.addEventListener('click',function(e){if(e.target.closest('[data-add]'))e.preventDefault()});
  document.addEventListener('change',function(e){if(e.target.id==='agree'){S.agree=e.target.checked;$('#bk-next').disabled=!ok()}});
  $('#bk-next').addEventListener('click',function(){if(!ok())return;if(S.step<5){go(S.step+1);return}
    $('#bk-flow').hidden=true;$('#bk-done').hidden=false;$('#done-sum').innerHTML=sumRows(true);$('#done-img').src=salon().img;$('#done-dir').href=salon().dir;document.body.classList.add('done');$('#bk-back').style.visibility='hidden';window.scrollTo(0,0)});
  $('#bk-back').addEventListener('click',function(){if(S.step>1)go(S.step-1);else history.length>1?history.back():location.href='index.html'});
  draw();
})();
