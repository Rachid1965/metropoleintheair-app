/* Plan des sorties (22/12/2026) : noms des quartiers sans chevauchement, et carte bien centrée à l'ouverture.
   New York d'abord, puis toutes les métropoles (accord de Christophe, 22/12/2026).
   Noms écartés les uns des autres et reliés à leur place par un trait ; refait à chaque zoom.
   Un nom qui n'a pas de place est masqué et revient en zoomant. */
(function(){
if(window.itaPN)return;window.itaPN=1;
var t=0,ob=null,el=null;
function css(){if(document.getElementById('itaPNc'))return;var s=document.createElement('style');s.id='itaPNc';
 s.textContent='#lmap .pn .lmc{font-size:12px;padding:0 7px;line-height:18px;border-width:1px}#lmap .pn .pnl{position:absolute;left:0;top:0;height:0;border-top:1.5px solid #0b1d3a;transform-origin:0 0;pointer-events:none;opacity:.75}#lmap .pn .pnd{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:#0b1d3a;pointer-events:none}@media(max-width:700px){#lmap .pn .lmc{font-size:11px;padding:0 5px;line-height:16px}}';
 document.head.appendChild(s)}
function go(){t=0;
 if(!el)return;css();
 var R=el.getBoundingClientRect();if(!R.width)return;
 var LC=el.querySelectorAll('.lmc'),LG=R.width>=600&&LC.length<=12;
 var A=[].map.call(LC,function(c){
  var m=c.parentNode;m.classList.add('pn');
  /* le blason (svg) reste en place : seul le texte change */
  var x=c.lastChild;if(!x||x.nodeType!==3)x=c.appendChild(document.createTextNode(''));
  if(!c.pnT){c.pnT=c.textContent;c.title=c.pnT}
  var n=c.classList.contains('on')||LG?c.pnT:c.pnT.split(/, | – /)[0];if(x.data!==n)x.data=n;
  c.style.display='';var p=m.getBoundingClientRect();
  return {c:c,m:m,x:p.left-R.left,y:p.top-R.top,w:c.offsetWidth+4,h:c.offsetHeight+3,on:c.classList.contains('on'),b:!!c.querySelector('svg')}}); /* b : ville à blason, prioritaire */
 /* plusieurs ordres de placement sont essayés ; on garde le plus lisible (noms proches, traits qui ne se croisent pas) */
 var an=A.map(function(a){return [a.x,a.y]}),vis=A.filter(function(a){return a.x>=0&&a.y>=0&&a.x<=R.width&&a.y<=R.height}),
  G=vis.length?vis:A,cx=0,cy=0,sd=7,RM=A.length>25?54:Math.min(110,R.width*.3); /* beaucoup de noms : traits courts, le reste revient en zoomant */
 G.forEach(function(a){cx+=a.x/G.length;cy+=a.y/G.length});
 function al(){sd=(sd*16807)%2147483647;return sd/2147483647}
 A.forEach(function(a){
  a.d=A.filter(function(o){return o!==a&&Math.abs(o.x-a.x)<70&&Math.abs(o.y-a.y)<40}).length;
  var ins=vis.indexOf(a)>=0,h=Math.hypot(a.x-cx,a.y-cy)||1,ux=(a.x-cx)/h,uy=(a.y-cy)/h;a.q=[];
  for(var r=0;r<=RM;r+=9){var N=r?20:1;for(var i=0;i<N;i++){
   var g=i*2*Math.PI/N,dx=Math.cos(g)*r+(r?Math.sign(Math.round(Math.cos(g)*9))*Math.min(r,a.w/2):0),dy=Math.sin(g)*r,x=a.x+dx,y=a.y+dy,l=x-a.w/2,o=y-a.h/2;
   if(ins&&(l<2||o<2||l+a.w>R.width-2||o+a.h>R.height-18||(l<48&&o<78)))continue;
   var k=r+(r?r*.35*(1-(Math.cos(g)*ux+Math.sin(g)*uy)):0);
   an.forEach(function(z){if((z[0]!==a.x||z[1]!==a.y)&&z[0]>l&&z[0]<l+a.w&&z[1]>o&&z[1]<o+a.h)k+=10});
   a.q.push([k,dx,dy,l,o,l+a.w,o+a.h])}}
  a.q.sort(function(u,v){return u[0]-v[0]})});
 function co(a,b,c,d){function s(p,q,r){return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])}return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0}
 var top=null;
 for(var e=0;e<60;e++){
  var O=A.slice();O.forEach(function(a){a.z=(a.on?1e3:0)+(a.b?500:0)-(e?al()*9:0)-a.d*(e%2?1:-1)});O.sort(function(a,b){return b.z-a.z});
  var P=[],K=0;
  O.forEach(function(a){var bb=null,bk=1e9;
   for(var i=0;i<a.q.length&&a.q[i][0]<bk;i++){var q=a.q[i],k=q[0],ok=true;
    for(var n=0;n<P.length&&ok;n++){var w=P[n].q;
     if(q[3]<w[5]&&q[5]>w[3]&&q[4]<w[6]&&q[6]>w[4])ok=false;
     else if(co([a.x,a.y],[a.x+q[1],a.y+q[2]],[P[n].a.x,P[n].a.y],[P[n].a.x+w[1],P[n].a.y+w[2]]))k+=60}
    if(ok&&k<bk){bk=k;bb=q}}
   if(bb){P.push({a:a,q:bb});K+=bk}else K+=a.b?900:170});
  if(!top||K<top.K)top={K:K,P:P}}
 A.forEach(function(a){
  var L=a.m.querySelector('.pnl'),D=a.m.querySelector('.pnd'),f=top.P.filter(function(p){return p.a===a})[0];
  if(!L){L=document.createElement('i');L.className='pnl';D=document.createElement('i');D.className='pnd';a.m.insertBefore(D,a.c);a.m.insertBefore(L,D)}
  if(!f){a.c.style.display=L.style.display=D.style.display='none';return}
  var q=f.q,far=Math.abs(q[1])>a.w/2||Math.abs(q[2])>a.h/2;
  a.c.style.left=q[1]+'px';a.c.style.top=q[2]+'px';
  L.style.display=D.style.display=far?'':'none';L.style.width=Math.hypot(q[1],q[2])+'px';L.style.transform='rotate('+Math.atan2(q[2],q[1])+'rad)'})}
/* carte préparée pendant que la rubrique était encore cachée : elle s'ouvrait à côté de la ville. On la recadre une fois, à l'ouverture. */
var carte=null,fait='';
function capte(){var M=window.L&&window.L.Map&&window.L.Map.prototype;if(!M||M.itaPN)return;M.itaPN=1;var f=M.invalidateSize;
 M.invalidateSize=function(){if(this.getContainer().id==='lmap')carte=this;return f.apply(this,arguments)};
 window.dispatchEvent(new Event('resize'))}
function recadre(){var b=document.querySelector('#mets [data-m][aria-pressed=true]'),V=b?b.dataset.m:'lille';
 if(!carte||fait===V||!el||el.offsetWidth<50||!el.offsetParent)return;
 var R=el.getBoundingClientRect(),n=0,m=el.querySelectorAll('.lmc'),on=null;if(!m.length)return;
 function vu(c){var p=c.parentNode.getBoundingClientRect();return p.left>R.left&&p.left<R.right&&p.top>R.top&&p.top<R.bottom}
 [].forEach.call(m,function(c){if(vu(c))n++;if(c.classList.contains('on'))on=c});
 fait=V;
 if(on){if(!vu(on))carte.eachLayer(function(l){if(l._icon===on.parentNode)carte.setView(l.getLatLng(),13,{animate:false})});return}
 if(n>=m.length*.5)return;
 var A=[];carte.eachLayer(function(l){if(l.getLatLng&&l.options.radius)A.push(l.getLatLng())});
 function q(k,p){var z=A.map(function(x){return x[k]}).sort(function(x,y){return x-y});return z[Math.floor(p*(z.length-1))]}
 if(A.length>1)carte.fitBounds([[q('lat',.02),q('lng',.02)],[q('lat',.98),q('lng',.98)]],{padding:[28,28],maxZoom:15,animate:false})}
function ouvert(){var b=document.querySelector('#carte h2 button');return !b||b.getAttribute('aria-expanded')!=='false'}
function plan(){clearTimeout(t);t=setTimeout(function(){if(ouvert())recadre();go()},330)}
function guette(){var n=document.getElementById('lmap'),p=n&&n.querySelector('.leaflet-marker-pane');
 if(!p||n===el)return;el=n;capte();
 var c=document.getElementById('carte');if(c)c.addEventListener('click',function(e){if(e.target.closest('h2'))plan()});
 /* le zoom et le changement de ville déplacent ou recréent les étiquettes */
 new MutationObserver(function(m){if(m.some(function(x){return x.type==='childList'?x.target===p:x.target.parentNode===p}))plan()}).observe(p,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 if(window.ResizeObserver)new ResizeObserver(plan).observe(n);
 plan();return 1}
function init(){if(guette())return;var c=document.getElementById('carte');if(!c)return;
 var o=new MutationObserver(function(){if(guette())o.disconnect()});o.observe(c,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
