/* « Autour de moi » (accord de Christophe, 22/12/2026) : tout ce qui est près de soi, du plus proche au plus lointain.
   Rendez-vous des 7 prochains jours, événements déjà commencés, « en cours », expositions, Où manger, Où dormir ;
   boutons par catégorie ; tient compte de Gratuit, En famille, Sans barrière de langue et du type choisi.
   Chargé par compteur.js (guide de l'appli et du site, appli lilloise). Remplace nearMe() du guide. */
(function(){
if(window.itaAUT)return;window.itaAUT=1;
var B=/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/',HOT=null,RM=20;
fetch(B+'data/guide/_hotels.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){HOT=j}).catch(function(){});
var TX={
fr:{loc:'Recherche de votre position…',deny:'Position indisponible : autorisez la localisation pour ce site, ou choisissez une ville.',far:'Vous semblez loin de cette édition : choisissez celle de votre ville en haut de page.',none:'Rien à moins de 5 km dans les 7 prochains jours avec ces choix.',n:function(n,r){return n+(n>1?' idées':' idée')+' à moins de '+r+' km, du plus proche au plus lointain.'},all:'Tout',hid:'Touchez un bouton pour afficher la liste',more:'Voir la suite',go:'↗ Y aller',au:'jusqu’au ',cont:'En cours',d:function(n){return 'et '+n+(n>1?' autres dates':' autre date')},c:{spec:'Spectacles',expo:'Expos',atel:'Ateliers',cine:'Cinéma',sport:'Sport',fete:'Fêtes et marchés',eat:'Où manger',bed:'Où dormir'}},
en:{loc:'Finding your location…',deny:'Location unavailable: allow location for this site, or choose a town.',far:'You seem far from this edition: pick your city’s edition at the top of the page.',none:'Nothing within 5 km in the next 7 days with these choices.',n:function(n,r){return n+(n>1?' ideas':' idea')+' within '+r+' km, nearest first.'},all:'All',hid:'Tap a button to show the list',more:'Show more',go:'↗ Get there',au:'until ',cont:'Ongoing',d:function(n){return 'and '+n+(n>1?' more dates':' more date')},c:{spec:'Shows',expo:'Exhibitions',atel:'Workshops',cine:'Cinema',sport:'Sport',fete:'Festive',eat:'Where to eat',bed:'Where to stay'}},
nl:{loc:'Uw locatie wordt gezocht…',deny:'Locatie niet beschikbaar: sta locatie toe voor deze site, of kies een stad.',far:'U lijkt ver van deze editie: kies bovenaan de editie van uw stad.',none:'Niets binnen 5 km in de komende 7 dagen met deze keuzes.',n:function(n,r){return n+(n>1?' ideeën':' idee')+' binnen '+r+' km, dichtstbijzijnde eerst.'},all:'Alles',hid:'Tik op een knop om de lijst te zien',more:'Meer tonen',go:'↗ Erheen',au:'tot en met ',cont:'Lopend',d:function(n){return 'en nog '+n+(n>1?' data':' datum')},c:{spec:'Voorstellingen',expo:'Expo’s',atel:'Workshops',cine:'Film',sport:'Sport',fete:'Feesten',eat:'Eten',bed:'Overnachten'}},
de:{loc:'Ihr Standort wird gesucht…',deny:'Standort nicht verfügbar: erlauben Sie die Ortung für diese Seite oder wählen Sie einen Ort.',far:'Sie scheinen weit von dieser Ausgabe entfernt: wählen Sie oben die Ausgabe Ihrer Stadt.',none:'Nichts im Umkreis von 5 km in den nächsten 7 Tagen mit dieser Auswahl.',n:function(n,r){return n+(n>1?' Ideen':' Idee')+' im Umkreis von '+r+' km, das Nächste zuerst.'},all:'Alle',hid:'Tippen Sie auf eine Schaltfläche, um die Liste zu sehen',more:'Mehr anzeigen',go:'↗ Hinkommen',au:'bis ',cont:'Laufend',d:function(n){return 'und '+n+(n>1?' weitere Termine':' weiterer Termin')},c:{spec:'Shows',expo:'Ausstellungen',atel:'Workshops',cine:'Kino',sport:'Sport',fete:'Feste',eat:'Essen gehen',bed:'Übernachten'}},
es:{loc:'Buscando su ubicación…',deny:'Ubicación no disponible: autorice la localización para este sitio o elija una ciudad.',far:'Parece estar lejos de esta edición: elija la de su ciudad arriba.',none:'Nada a menos de 5 km en los próximos 7 días con estas opciones.',n:function(n,r){return n+(n>1?' ideas':' idea')+' a menos de '+r+' km, de lo más cercano a lo más lejano.'},all:'Todo',hid:'Toque un botón para ver la lista',more:'Ver más',go:'↗ Cómo llegar',au:'hasta el ',cont:'En curso',d:function(n){return 'y '+n+(n>1?' fechas más':' fecha más')},c:{spec:'Espectáculos',expo:'Exposiciones',atel:'Talleres',cine:'Cine',sport:'Deporte',fete:'Fiestas',eat:'Dónde comer',bed:'Dónde dormir'}}};
var IC={spec:'🎭',expo:'🖼',atel:'🎨',cine:'🎬',sport:'⚽',fete:'🎉',eat:'🍽',bed:'🛏'},LO={fr:'fr-FR',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES'};
var $=function(i){return document.getElementById(i)},pos=null,cat='',L='fr';
function lg(){var q='';try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||''}catch(e){}q=String(q||navigator.language||'fr').slice(0,2).toLowerCase();return TX[q]?q:'fr'}
function X(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function J(n){var x=new Date();x=new Date(x.getFullYear(),x.getMonth(),x.getDate()+n);return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)}
function ND(x){return /^\d\d?$/.test(x)?'2026-12-'+('0'+x).slice(-2):String(x)}
function metro(){var b=document.querySelector('#mets [data-m][aria-pressed=true]');return b?b.dataset.m:'lille'}
function data(m){var G=window.ITA_G||{};return m==='lille'?G:G.DS&&G.DS[m]}
function TT(s){var D=((window.ITA_G||{}).TRAD||{})[L];return L!=='fr'&&D&&D[s]||s}
function hr(h){return !h?'':L==='fr'?h.replace(':00',' h').replace(':',' h '):L==='nl'?h.replace(':','.')+' u':L==='de'?h.replace(':00','').replace(':','.')+' Uhr':L==='en'?(function(){var a=h.split(':').map(Number),p=a[0]>=12;return (a[0]%12||12)+(a[1]?':'+('0'+a[1]).slice(-2):'')+(p?' pm':' am')})():h}
function jr(a,w){var p=a.split('-'),o={day:'numeric',month:w?'short':'long'};if(w)o.weekday='short';if(+p[0]!==new Date().getFullYear())o.year='numeric';return new Intl.DateTimeFormat(LO[L],o).format(new Date(+p[0],p[1]-1,+p[2]))}
function dist(la,lo){if(typeof la!=='number'||typeof lo!=='number')return 1e9;var t=Math.PI/180,x=(lo-pos[1])*t*Math.cos((la+pos[0])/2*t),y=(la-pos[0])*t;return Math.sqrt(x*x+y*y)*6371}
function km(x){return x<.975?Math.max(1,Math.round(x*20))*50+' m':(Math.round(x*10)/10).toString().replace('.',L==='en'?'.':',')+' km'}
function on(i){var e=$(i);return !!(e&&e.checked)}
function act(){return pos&&document.querySelector('#qk button.on[data-q=am]')}
function maps(q){return ' <a class="go" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(q)+'">'+TX[L].go+'</a>'}
function calc(){var m=metro(),d=data(m);if(!d||!d.E)return null;var P=d.P||{},t=TX[L],a=J(0),z=J(6),out=[],vu={},g=on('fg'),fa=on('ff'),nl=on('fl'),ty=($('ft')||{}).value||'',
  ville=function(c){return window.itaVILLE?window.itaVILLE(c,m,d):(d.C[c]||[''])[0]},
  src=function(s){return s===2?'OpenAgenda':s===3?{paris:'Que faire à Paris',nantes:'Nantes Métropole',bordeaux:'Bordeaux Métropole'}[m]||'':s?'DATAtourisme':''},
  ds=function(k){var p=P[k];return p?dist(p[2],p[3]):1e9},
  bon=function(k,gr,f){return (!g||gr)&&(!fa||f)&&(!ty||k===ty)&&(!nl||/^(expo|sport|fete)$/.test(k))},
  add=function(k,x,ti,l,q,pr,s,w,n){var p=P[l],key=ti+'|'+l;if(vu[key]){if(n)vu[key].n++;return}out.push(vu[key]={k:k,x:x,t:ti,w:w,n:0,h:X(TT(p[0]))+maps(p[0]+', '+ville(p[1]))+(q?' · '+X(q):''),s:(pr?' · '+X(TT(pr)):'')+(s?' <span class="dts">◆ '+X(s)+'</span>':'')})};
 var near=1e9;
 d.E.map(function(e){return [ND(e[0]),e]}).sort(function(x,y){return x[0]<y[0]?-1:x[0]>y[0]?1:(x[1][1]||'99')<(y[1][1]||'99')?-1:1}).forEach(function(r){var s=r[0],e=r[1],deb=s<a;
  if(s>z||(deb&&!(e[9]&&e[9]>=a)))return;var x=ds(e[3]);if(x<near)near=x;if(x>5||!bon(e[7],e[5],e[6]))return;
  var ti=L==='en'&&e[10]||L==='nl'&&e[11]||TT(e[2]);
  add(e[7],x,ti,e[3],deb?t.au+jr(e[9])+(e[1]?' · '+hr(e[1]):''):jr(s,1)+(e[1]?' · '+hr(e[1]):'')+(e[9]&&e[9]>s?' → '+jr(e[9],1):''),e[4],src(e[8]),deb,!deb)});
 (d.K||[]).forEach(function(k){if(k[8]&&k[8]<a)return;var x=ds(k[1]);if(x<near)near=x;if(x<=5&&bon(k[6],k[4],k[5]))add(k[6],x,TT(k[0]),k[1],TT(k[2]),k[3],src(k[7]),1)});
 (d.X||[]).forEach(function(k){if(k[4]&&k[4]<a)return;var x=ds(k[1]);if(x<near)near=x;if(x<=5&&!g&&!fa&&bon('expo',0,0))add('expo',x,TT(k[0]),k[1],TT(k[2]),'',src(k[3]),1)});
 var r=out.filter(function(o){return o.x<=2}).length<5?5:2;
 if(!g&&!fa&&!nl&&!ty){
  Object.keys(d.R||{}).forEach(function(c){d.R[c].forEach(function(q){var x=dist(q[3],q[4]);if(x<near)near=x;if(x<=5)out.push({k:'eat',x:x,t:q[0],h:X(q[1])+maps(q[0]+', '+String(q[1]).replace(/\s*\(.*\)$/,'')+', '+ville(c))+' · '+X(TT(q[2])),s:''})})});
  var h=$('dormir')&&HOT&&HOT[m],i={fr:2,en:3,nl:4,de:5,es:6}[L];if(h&&h.C)Object.keys(h.C).forEach(function(c){if(!d.C[c])return;h.C[c].forEach(function(q){var x=dist(q[7],q[8]);if(x<near)near=x;if(x<=5)out.push({k:'bed',x:x,t:q[0],h:X(q[1])+maps(q[0]+', '+q[1]+', '+ville(c))+' · '+X(q[i]||q[2]),s:''})})})}
 return {near:near,r:r,l:out.filter(function(o){return o.x<=r}).sort(function(p,q){return p.x-q.x})}}
function li(o){return '<li class="aut"><b>'+(o.w?TX[L].cont+' · ':'')+X(o.t)+'</b><div class="m">'+IC[o.k]+' '+km(o.x)+' · '+o.h+(o.n?' ('+X(TX[L].d(o.n))+')':'')+o.s+'</div></li>'}
function vide(){var b=$('autB');if(b)b.remove();b=$('autM');if(b)b.remove()}
function put(o){var res=$('res'),t=TX[L],n={},mob=matchMedia('(max-width:700px)').matches;vide();
 o.l.forEach(function(x){n[x.k]=(n[x.k]||0)+1});var ks=['spec','fete','expo','sport','cine','atel','eat','bed'].filter(function(k){return n[k]});
 if(cat!=='all'&&cat!=='none'&&!n[cat])cat='';if(!cat)cat=mob&&o.l.length>4?'none':'all';
 var bar=document.createElement('div');bar.id='autB';
 bar.innerHTML='<button type="button" data-t="all">'+t.all+'<b>'+o.l.length+'</b></button>'+ks.map(function(k){return '<button type="button" data-t="'+k+'">'+IC[k]+' '+X(t.c[k])+'<b>'+n[k]+'</b></button>'}).join('')+'<span class="tyh">'+t.hid+'</span>';
 res.parentNode.insertBefore(bar,res);
 var more=document.createElement('button');more.type='button';more.id='autM';more.textContent=t.more;res.parentNode.insertBefore(more,res.nextSibling);
 var v=[],i=0;function suite(){res.insertAdjacentHTML('beforeend',v.slice(i,i+RM).map(li).join(''));i+=RM;more.hidden=i>=v.length}
 function show(){bar.querySelectorAll('button').forEach(function(b){var y=b.dataset.t===cat;b.classList.toggle('on',y);b.setAttribute('aria-pressed',y)});bar.lastChild.hidden=cat!=='none';
  res.style.display='';res.innerHTML='';i=0;v=cat==='none'?[]:o.l.filter(function(x){return cat==='all'||x.k===cat});suite()}
 bar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cat=cat===b.dataset.t&&mob?'none':b.dataset.t;show()});
 more.addEventListener('click',suite);show()}
function rendu(sc){var msg=$('qkm'),cnt=$('cnt'),res=$('res'),t=TX[L],o=calc();vide();[].slice.call(res.parentNode.children).forEach(function(x){if(x.classList.contains('tyz'))x.remove()});if(!o){msg.textContent=t.loc;setTimeout(function(){if(act())rendu(sc)},400);return}
 msg.textContent='';if(o.near>30){msg.textContent=t.far;cnt.textContent='';res.innerHTML='';return}
 cnt.textContent=o.l.length?t.n(o.l.length,o.r):t.none;if(o.l.length)put(o);else res.innerHTML='';
 if(sc)cnt.scrollIntoView({block:'center',behavior:'smooth'})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#qk button[data-q]');if(!b)return;
 if(b.dataset.q!=='am'){pos=null;vide();return}
 e.preventDefault();e.stopImmediatePropagation();L=lg();cat='';var msg=$('qkm');
 document.querySelectorAll('#qk button').forEach(function(x){x.classList.toggle('on',x===b)});if($('fq'))$('fq').value='';if($('fm'))$('fm').value='';
 if(!navigator.geolocation){msg.textContent=TX[L].deny;return}msg.textContent=TX[L].loc;
 navigator.geolocation.getCurrentPosition(function(p){if(!b.classList.contains('on'))return;pos=[p.coords.latitude,p.coords.longitude];if(window.itaPOS)window.itaPOS(pos);rendu(1)},function(){msg.textContent=TX[L].deny},{enableHighAccuracy:false,timeout:12000,maximumAge:300000})},true);
/* Gratuit, En famille, Sans barrière, type : recalcul sur place ; les autres choix reviennent à la recherche normale */
document.addEventListener('change',function(e){if(!e.target.closest||!e.target.closest('#recherche')||!act())return;
 if(/^(fg|ff|fl|ft)$/.test(e.target.id)){e.stopImmediatePropagation();cat='';rendu(0)}else{pos=null;vide()}},true);
document.addEventListener('input',function(e){if(e.target.id==='fq'&&act()){pos=null;vide();document.querySelectorAll('#qk button').forEach(function(x){x.classList.remove('on')})}},true);
/* changement de métropole : le guide refait la liste, on retire les boutons */
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#mets [data-m],#cities button')&&$('autB')){pos=null;vide();document.querySelectorAll('#qk button').forEach(function(x){x.classList.remove('on')})}},true);
var s=document.createElement('style');s.textContent='#autB{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px;align-items:center}#autB button,#autM{font:inherit;font-size:14px;min-height:36px;padding:0 12px;border-radius:18px;border:1px solid #e9c46a;background:transparent;color:inherit;cursor:pointer;font-weight:600}#autB button b{margin-left:6px;opacity:.8}#autB button.on{background:#e9c46a;color:#0b1d3a}#autB .tyh{font-size:13px;opacity:.75;width:100%}#autB [hidden],#autM[hidden]{display:none!important}#autM{min-height:44px;padding:0 18px;border-radius:22px;margin:10px 0}';document.head.appendChild(s);
})();
