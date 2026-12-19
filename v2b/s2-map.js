/* 메인 지점 구간 대안 D: 스크롤하면 지도 위 점이 지점을 따라 옮겨 가고 아래 정보가 바뀜 (12/19, 단순화 2차) */
(function(){
var M=window.HOONS_MAP,sec=document.querySelector('.sxm');if(!M||!sec)return;
var st=sec.querySelector('.sxm-st'),wrap=sec.querySelector('.sxm-map'),cv=wrap.querySelector('canvas'),ctx=cv.getContext('2d'),dot=wrap.querySelector('.sxm-dot');
var pans=[].slice.call(sec.querySelectorAll('.sxm-p')),tabs=[].slice.call(sec.querySelectorAll('.sxm-tab')),num=sec.querySelector('#sxmI'),ctEl=sec.querySelector('.sxm-ct');
var SAL=pans.slice(1).map(function(p){return{id:p.getAttribute('data-id'),sub:p.getAttribute('data-sub'),name:p.getAttribute('data-name')}}),N=SAL.length;
var SIDE={'the-gallery':1,'metier':1,'ardor':-1,'beauty':1,'collective':-1,'the-hoons':1};
var INK='25,25,27',WATER='#ECE9E2',FONT='"Plus Jakarta Sans",system-ui,sans-serif';
var P2=function(d){return new Path2D(d)},pShore=P2(M.shore),pRail=P2(M.rail),pRoad=P2(M.road),pRoad2=P2(M.road2);
var cw=0,ch=0,dpr=1,ipl=[],P=0,Ps=0,raf=0,cur=-1,mob=false;
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
var cl=function(v,a,b){return v<a?a:v>b?b:v},ss=function(v,a,b){v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)},ez=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
var cosh=Math.cosh,sinh=Math.sinh,tanh=Math.tanh;
// 두 지점 사이를 "물러났다가 다시 다가가는" 경로로 잇는다
function iz(p0,p1){var rho=1.4,r2=rho*rho,r4=r2*r2,ux0=p0[0],uy0=p0[1],w0=p0[2],dx=p1[0]-ux0,dy=p1[1]-uy0,w1=p1[2],d2=dx*dx+dy*dy,S;
  if(d2<1e-9){S=Math.log(w1/w0)/rho;return function(t){return[ux0+t*dx,uy0+t*dy,w0*Math.exp(rho*t*S)]}}
  var d1=Math.sqrt(d2),b0=(w1*w1-w0*w0+r4*d2)/(2*w0*r2*d1),b1=(w1*w1-w0*w0-r4*d2)/(2*w1*r2*d1),r0=Math.log(Math.sqrt(b0*b0+1)-b0),r1=Math.log(Math.sqrt(b1*b1+1)-b1);S=(r1-r0)/rho;
  return function(t){var s=t*S,c0=cosh(r0),u=w0/(r2*d1)*(c0*tanh(rho*s+r0)-sinh(r0));return[ux0+u*dx,uy0+u*dy,w0*c0/cosh(rho*s+r0)]}}
function size(){
  cw=wrap.clientWidth;ch=wrap.clientHeight;if(!cw||!ch)return;mob=matchMedia('(max-width:820px)').matches;
  dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);
  var s0=mob?Math.min(cw/640,ch/520):Math.min(cw/620,ch/560),sz=cl(cw/110,7.5,12),stops=[[mob?440:480,mob?325:318,cw/s0]];
  SAL.forEach(function(s){var c=M.cen[s.sub];stops.push([c[0],c[1],cw/sz])});
  ipl=[];for(var i=0;i<N;i++)ipl.push(iz(stops[i],stops[i+1]));
  read();Ps=P;draw()}
function span(){return(sec.offsetHeight-st.offsetHeight)/N||1}
function read(){P=cl(-sec.getBoundingClientRect().top/span(),0,N)}
function onScroll(){read();if(reduce){Ps=P;draw();return}if(!raf)raf=requestAnimationFrame(tick)}
function tick(){raf=0;Ps+=(P-Ps)*.14;if(Math.abs(P-Ps)<.0006)Ps=P;draw();if(Ps!==P)raf=requestAnimationFrame(tick)}
function label(t,x,y,al,side,w,sz,col,ls){ctx.font=w+' '+sz+'px '+FONT;if('letterSpacing' in ctx)ctx.letterSpacing=ls||'0px';ctx.textAlign=side<0?'right':side>0?'left':'center';ctx.textBaseline='middle';
  ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='rgba(246,245,241,'+al+')';ctx.strokeText(t,x,y);ctx.fillStyle='rgba('+(col||INK)+','+al+')';ctx.fillText(t,x,y)}
function draw(){
  if(!cw||!ipl.length)return;
  var i=Math.min(Math.floor(Ps),N-1),t=Ps-i,te=ez(cl((t-.18)/.64,0,1)),cam=ipl[i](te),s=cw/cam[2],ox=cw/2-cam[0]*s,oy=ch/2-cam[1]*s;
  var X=function(p){return p[0]*s+ox},Y=function(p){return p[1]*s+oy},z=ss(s,2.2,6);
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  ctx.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);ctx.lineJoin='round';ctx.lineCap='round';
  // 물: 옅은 면 + 가는 한 줄
  ctx.fillStyle=WATER;ctx.fill(pShore,'evenodd');ctx.strokeStyle='rgba('+INK+',.5)';ctx.lineWidth=1/s;ctx.stroke(pShore);
  // 길: 가까이 갔을 때만, 옅은 띠로
  if(z>0){ctx.strokeStyle='rgba('+INK+','+(.055*z)+')';ctx.lineWidth=Math.max(.42,2/s);ctx.stroke(pRoad2);
    ctx.strokeStyle='rgba('+INK+','+(.085*z)+')';ctx.lineWidth=Math.max(.7,3/s);ctx.stroke(pRoad)}
  // 철도: 한 줄
  ctx.strokeStyle='rgba('+INK+','+(.3-.17*z)+')';ctx.lineWidth=Math.max(.5,1.1/s);ctx.stroke(pRail);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  var far=1-ss(s,1.5,3.2),near=ss(s,4,7),fs=mob?10.5:11,on=Math.round(Ps);
  if(far>0){
    [['Strathfield',1],['Chatswood',mob?-1:1],['Eastwood',1]].forEach(function(a){var c=M.cen[a[0]];label(a[0].toUpperCase(),X(c)+a[1]*13,Y(c)+1,far,a[1],600,fs,INK,'1.4px')});
    if(!mob)label('SYDNEY HARBOUR',X([760,352]),Y([760,352]),.8*far,0,500,fs-1,'150,146,138','1.6px')}
  SAL.forEach(function(sl,k){var p=M.pts[sl.id],x=X(p),y=Y(p),o=k+1===on;
    ctx.beginPath();ctx.arc(x,y,3+1.2*near,0,6.2832);ctx.fillStyle=near>.5?'#F6F5F1':'rgb('+INK+')';ctx.fill();ctx.strokeStyle='rgb('+INK+')';ctx.lineWidth=1.25;ctx.stroke();
    if(near>0)label(sl.name,x+SIDE[sl.id]*(o?24:13),y+1,(o?1:.55)*near,SIDE[sl.id],o?600:500,o?(mob?13:14):(mob?11.5:12.5),o?INK:'117,115,109','-0.1px')});
  // 움직이는 점
  var a0=M.pts[SAL[Math.max(i-1,0)].id],a1=M.pts[SAL[i].id],ap=Ps<1?a0:[a0[0]+(a1[0]-a0[0])*te,a0[1]+(a1[1]-a0[1])*te],aa=Ps<1?te:1;
  dot.style.opacity=aa;dot.style.transform='translate3d('+X(ap).toFixed(1)+'px,'+Y(ap).toFixed(1)+'px,0) scale('+(.4+.6*aa)+')';
  if(on!==cur){cur=on;pans.forEach(function(p,k){var o=k===on;p.classList.toggle('is-on',o);p.setAttribute('aria-hidden',o?'false':'true')});
    tabs.forEach(function(b,k){b.classList.toggle('is-on',k+1===on)});
    if(on>0)num.textContent=('0'+on).slice(-2);ctEl.style.opacity=on>0?1:0}
}
tabs.forEach(function(b,k){b.addEventListener('click',function(){var y=sec.getBoundingClientRect().top+window.pageYOffset+span()*(k+1);window.scrollTo({top:y,behavior:reduce?'auto':'smooth'})})});
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',size);size();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){size()});
})();
