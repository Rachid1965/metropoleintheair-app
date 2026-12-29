/* Appli Lille (29/12/2026, demandes de Christophe, 22 h 20 → 23 h 31 ; mis en public à 23 h 31) : « Le jour » rangé comme les applis de ville :
   🔎 Chercher et 📍 Où ? sur une ligne, tuiles Le jour / La nuit sous le compteur, titres courts (L'Agenda, En cours, Géolocalisation…),
   La nuit : Où sortir ce soir ?, puis Ce soir/Demain/Ce week-end/Tout, puis Année › Mois › Jour ; résultats de recherche en Année › Mois › Jour.
   Source : tools/lille/jour_ville.js ; copié dans lille/ par tools/lille_build.py, chargé entre jour_nuit.js et modele-nuit.js. */
(function(){
var M=window.ITA_MOD;if(M){M.jour='#pour-vous,section.sec:not(#recherche)';M.mois=1}
var W={fr:{ch:'Chercher',ph:'Ex. : concert, expo, jazz…',ou:'Où ?',plus:'Plus de choix',moins:'Moins de choix'},
en:{ch:'Search',ph:'E.g. concert, exhibition, jazz…',ou:'Where?',plus:'More options',moins:'Fewer options'},
nl:{ch:'Zoeken',ph:'Bv. concert, expo, jazz…',ou:'Waar?',plus:'Meer keuzes',moins:'Minder keuzes'},
de:{ch:'Suchen',ph:'Z. B. Konzert, Ausstellung, Jazz…',ou:'Wo?',plus:'Mehr Optionen',moins:'Weniger Optionen'},
es:{ch:'Buscar',ph:'Ej.: concierto, expo, jazz…',ou:'¿Dónde?',plus:'Más opciones',moins:'Menos opciones'}};
var IC={'pour-vous':'💛',agenda:'📅',expos:'🖼️',carte:'🗺️',sport:'🏊',manger:'🍽️',dormir:'🛏️','temps-forts':'⭐'};
var ORD=['agenda','expos','carte','sport','manger','dormir'];
/* titres courts demandés par Christophe (29/12, 22 h 39) : L'Agenda, En cours, Géolocalisation */
var TI={agenda:{fr:'L’Agenda',en:'Agenda',nl:'Agenda',de:'Kalender',es:'Agenda'},expos:{fr:'En cours',en:'On now',nl:'Nu bezig',de:'Laufend',es:'En curso'},carte:{fr:'Géolocalisation',en:'Geolocation',nl:'Geolocatie',de:'Geolokalisierung',es:'Geolocalización'},'pour-vous':{fr:'Pour vous',en:'For you',nl:'Voor u',de:'Für Sie',es:'Para usted'}};
function lg(){var l=(document.documentElement.lang||'fr').slice(0,2);return W[l]?l:'fr'}
function $(i){return document.getElementById(i)}
var css='.jvC{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 4px;padding:6px 10px;border-radius:16px;background:rgba(245,236,214,.08);border:1px solid rgba(233,196,106,.35)}'
+'.jvC .lb{font-weight:700;color:#e9c46a;white-space:nowrap;font-size:17px}.jvC input#fq{flex:1;min-width:0;height:40px;margin:0;font-size:16px;border-radius:20px;padding:0 16px}'
+'.jvC #rch-fq{flex:1 1 100%;margin:0!important}'
+'.jvO{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 6px;padding:8px 12px;border-radius:16px;background:rgba(245,236,214,.08);border:1px solid rgba(233,196,106,.35);color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:44px}'
+'.jvO .lb{font-weight:700;color:#e9c46a;white-space:nowrap}.jvO .v{flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jvO .n{font-size:13px;opacity:.8;white-space:nowrap}'
+'.jvP{display:block;margin:-2px 0 2px auto;background:none!important;border:0!important;box-shadow:none!important;padding:4px 2px!important;color:#e9c46a;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;min-height:36px}'
+'html.jvOn #metF,html.jvOn #metH,html.jvOn #prefb{display:none!important}'
+'html.jvOn #recherche.jvMin .sr>h2,html.jvOn #recherche.jvMin #qk,html.jvOn #recherche.jvMin #qkm,html.jvOn #recherche.jvMin .kw,html.jvOn #recherche.jvMin .f,html.jvOn #recherche.jvMin .geo,html.jvOn #recherche.jvMin .ck,html.jvOn #recherche.jvMin .tyz{display:none!important}'
+'html.jvOn #recherche.jvVide{display:none!important}html.jvOn #recherche .kw label{display:none}'
+'html.jvOn section.sec:not(#recherche)>h2>button>span:first-child{display:none}'
+'html.jvOn section.sec:not(#recherche)>h2>button::before{display:none!important;content:none!important}'
+'html.jvOn section.sec:not(#recherche)>h2>button .jvI{margin-right:8px;font-size:1.05em}'
+'html.jvOn section.sec:not(#recherche)>h2>button{grid-template-columns:auto 1fr auto 24px!important;grid-template-rows:auto!important;min-height:46px!important;align-items:center;font-size:19px!important;padding-top:4px!important;padding-bottom:4px!important}'
+'html.jvOn section.sec:not(#recherche){margin-top:8px!important;margin-bottom:0!important}html.jvOn section.sec:not(#recherche)>h2{margin:0!important;font-size:19px!important}'
+'html.jvOn .jnW{padding-top:4px!important}html.jvOn .jn{margin:4px 0 8px!important;gap:8px!important}html.jvOn .jn .t{padding:8px 6px 7px!important}html.jvOn .jn .t .i{font-size:22px!important}'
+'html.jvOn #pour-vous{margin:8px 0 0!important;justify-self:stretch;width:auto!important;padding-left:0!important;padding-right:0!important;padding-top:0!important;padding-bottom:0!important}html.jvOn #pour-vous .pv{padding:4px 12px!important;margin:0!important}'
+'html.jvOn #pour-vous .pv>h2{margin:0!important;font-size:19px!important}html.jvOn #pour-vous .pv>h2>button{display:flex!important;align-items:center;gap:8px;min-height:44px!important;padding:2px 50px 2px 0!important;width:100%;color:#f5ecd6!important}html.jvOn #pour-vous .pv>h2>button::after{top:50%!important;margin-top:-7px!important;bottom:auto!important}'
+'html.jvOn #pour-vous .pv>h2>button>span:first-child{display:none}html.jvOn #pour-vous .pv>h2>button::before{display:none!important;content:none!important}html.jvOn #pour-vous .pv>h2>button{position:relative!important}html.jvOn #pour-vous .pvn{position:absolute!important;right:44px!important;top:13px!important;transform:none!important;margin:0!important}html.jvOn header.top{padding-bottom:6px!important;margin-bottom:0!important}'
+'html.jvOn #nu>details.nuM>summary,html.jvOn #nu details.nuJ2>summary{min-height:40px!important;padding-top:6px!important;padding-bottom:6px!important}html.jvOn #nu>details.nuM{margin-top:6px!important}html.jvOn #nuO{margin:4px 0 8px!important}'
+'#recherche.jvGr #res>li:not(.itx):not(:has(.kwo)){display:none!important}#jvR details{border:1px solid rgba(233,196,106,.35);border-radius:12px;margin:6px 0;background:rgba(245,236,214,.05)}#jvR details.jvM,#jvR details.jvJ{margin-left:6px}#jvR summary{display:flex;align-items:center;gap:8px;padding:6px 12px;min-height:40px;font-weight:700;cursor:pointer;list-style:none}#jvR summary::-webkit-details-marker{display:none}#jvR summary .t{flex:1}#jvR summary .c{font-size:13px;padding:1px 9px;border-radius:10px;background:rgba(0,0,0,.35);color:#e9c46a}#jvR summary::after{content:"▾";opacity:.8}#jvR details[open]>summary::after{content:"▴"}#jvR details.jvJ>summary{font-weight:600}#jvR .in{padding:0 6px 6px}#jvR ul.res{margin:0;padding:0}'
+'html.jvOn #nuI{display:none!important}html.jvOn #nuF{flex-wrap:nowrap!important;gap:6px!important;justify-content:space-between}html.jvOn #nuF button{padding:6px 10px!important;font-size:14px!important;white-space:nowrap;flex:1 1 auto;min-height:38px}html.jvOn #mets .jnW{padding:0!important;margin:6px 0 0!important;max-width:none!important;width:auto!important}html.jvOn .jvNW{margin-top:4px}'
+'html.jvOn #nu>details.nuA>summary{min-height:40px!important;padding-top:6px!important;padding-bottom:6px!important;font-weight:700}html.jvOn #nu details.nuM{margin:6px 0 0 6px}html.jvOn #nu details.nuM>summary{min-height:40px!important;padding-top:6px!important;padding-bottom:6px!important}html.jvOn #nu>details.nuA{margin-top:6px!important}'
+'html.jvOn #nu details.nuJ2{margin:6px 0 0 6px}html.jvOn #nu details.nuM>summary{font-weight:700}'
+'html.jvOn section.sec:not(#recherche)>h2>button>small{grid-area:1/3!important;margin:0 4px 0 8px}'
+'html.jvOn section.sec:not(#recherche)>h2>button::after{grid-area:1/4!important}';
var plein=false;
function etat(){var r=$('recherche'),q=$('fq');if(!r||!q)return;var v=q.value.trim();
 r.classList.toggle('jvMin',!plein);if((plein||v)&&r.hidden)r.hidden=false;r.classList.toggle('jvVide',!plein&&!v);
 var p=$('jvP');if(p){var t=W[lg()][plein?'moins':'plus']+(plein?' ▴':' ▾');if(p.textContent!==t)p.textContent=t}}
function ouLab(){var o=$('jvO'),f=$('metF');if(!o||!f)return;var x=W[lg()],L=f.innerText.split('\n').map(function(s){return s.trim()}).filter(Boolean);
 var nm=f.querySelector('.nm'),ct=f.querySelector('.ct'),v=nm?nm.textContent.trim():(L[0]||''),n=ct?ct.textContent.replace(/(\d)([^\d\s])/,'$1 $2').trim():'';function st(c,t){var e=o.querySelector(c);if(e.textContent!==t)e.textContent=t}st('.lb','📍 '+x.ou);st('.v',v);st('.n',n)}
function nom(b,t){var tn=[].filter.call(b.childNodes,function(n){return n.nodeType===3&&n.nodeValue.trim()});if(!tn.length){var x=document.createTextNode('');b.insertBefore(x,b.querySelector('.pvn,small:last-child'));tn=[x]}if(tn[0].nodeValue!==' '+t)tn[0].nodeValue=' '+t;tn.slice(1).forEach(function(n){n.nodeValue=''})}
function titres(){Object.keys(TI).forEach(function(id){var s=$(id);var b=s&&s.querySelector(id==='pour-vous'?'.pv>h2>button':':scope>h2>button');if(b)nom(b,TI[id][lg()]||TI[id].fr)});
 ['pour-vous'].concat(ORD,['temps-forts']).forEach(function(id){var s=$(id);if(!s)return;var b=s.querySelector(id==='pour-vous'?'.pv>h2>button':':scope>h2>button');if(!b||b.querySelector('.jvI'))return;
 var i=document.createElement('span');i.className='jvI';i.setAttribute('aria-hidden','true');i.textContent=IC[id];var f0=b.firstElementChild;b.insertBefore(i,f0&&f0.tagName==='SPAN'?f0.nextSibling:b.firstChild)})}
function ranger(){var o2=$('nuO'),nf=$('nuF');if(o2&&nf&&nf.parentNode===o2.parentNode&&o2.nextElementSibling!==nf)nf.parentNode.insertBefore(o2,nf);
 var pv=$('pour-vous'),ag=$('agenda'),jw=document.querySelector('.jnW'),cp=document.querySelector('#mets .cptT');if(pv&&ag&&ag.previousElementSibling!==pv)ag.parentNode.insertBefore(pv,ag);
 /* tuiles Le jour / La nuit remontées sous le compteur (Christophe, 29/12, 22 h 53) */ if(jw&&cp&&cp.nextElementSibling!==jw)cp.parentNode.insertBefore(jw,cp.nextSibling);
 var ln=$('la-nuit'),ref=$('pour-vous')||ag;if(ln&&ref&&ln.parentNode&&!ln.parentNode.classList.contains('jvNW')){var nw=document.createElement('div');nw.className='w jvNW';ref.parentNode.insertBefore(nw,ref);nw.appendChild(ln)}
 var par=null,last=null;ORD.forEach(function(id){var s=$(id);if(!s)return;if(!par){par=s.parentNode;last=s;return}
 if(s.parentNode===par&&last.nextElementSibling!==s)par.insertBefore(s,last.nextElementSibling);last=s})}

/* Résultats de recherche rangés en menus Année › Mois › Jour (Christophe, 29/12, 23 h 04) */
var GR={fr:['En cours','Lieux'],en:['On now','Places'],nl:['Nu bezig','Plaatsen'],de:['Laufend','Orte'],es:['En curso','Lugares']};
var LOCS={fr:'fr-FR',en:'en-GB',nl:'nl-NL',de:'de-DE',es:'es-ES'},MN={};
function mois(l){if(MN[l])return MN[l];var a=[];for(var m=0;m<12;m++){var d=new Date(2027,m,15);a.push([d.toLocaleDateString(LOCS[l],{month:'long'}).toLowerCase(),m]);a.push([d.toLocaleDateString(LOCS[l],{month:'short'}).toLowerCase().replace('.',''),m])}a.sort(function(x,y){return y[0].length-x[0].length});return MN[l]=a}
function dateDe(txt){var t=txt.toLowerCase(),h=t.split(' · ')[0],dep=h.split('→')[0],L=mois(lg()),m=-1;for(var i=0;i<L.length;i++){if(L[i][0].length>2&&dep.indexOf(L[i][0])>=0){m=L[i][1];break}}
 var dm=dep.match(/\b([0-3]?\d)\b/);if(m<0||!dm)return null;var ym=dep.match(/\b(20\d\d)\b/),now=new Date(),y=ym?+ym[1]:now.getFullYear();if(!ym&&m<now.getMonth()-1)y++;
 return {d:new Date(y,m,+dm[1]),r:h.indexOf('→')>=0}}
var RB=false,ROP={},OBR=null;
function cap(x){return x.charAt(0).toUpperCase()+x.slice(1)}
var SIG='';
function regroup(){var res=$('res'),rc=$('recherche');if(!res||RB)return;var qq=$('fq'),box=$('jvR');
 if(!qq||qq.value.trim().length<2){if(rc&&rc.classList.contains('jvGr'))rc.classList.remove('jvGr');if(box&&box.firstChild)box.innerHTML='';SIG='';return}
 var lis=[].slice.call(res.children).filter(function(e){return e.tagName==='LI'&&!e.classList.contains('itx')&&!e.querySelector('.kwo')});
 var sig=lg()+'|'+lis.length+'|'+lis.map(function(e){var b=e.querySelector('b');return b?b.textContent:''}).join('¦');
 if(sig===SIG&&box&&box.firstChild)return;SIG=sig;
 RB=true;try{if(!box){box=document.createElement('div');box.id='jvR';res.parentNode.insertBefore(box,res)}
 if(rc&&!rc.classList.contains('jvGr'))rc.classList.add('jvGr');
 [].forEach.call(box.querySelectorAll('details[data-k]'),function(d){ROP[d.dataset.k]=d.open});
 var auj=new Date();auj.setHours(0,0,0,0);var Y={},ec=[],fin=[];
 lis.forEach(function(li0){var li=li0.cloneNode(true),b=li.querySelector('b'),tx=b?b.textContent:'';var d=dateDe(tx);
  if(!d){if(/·/.test(tx))ec.push(li);else fin.push(li);return}
  if(d.r&&d.d<=auj){ec.push(li);return}var y=d.d.getFullYear(),mo=d.d.getMonth(),j=d.d.getDate();
  ((((Y[y]=Y[y]||{})[mo]=Y[y][mo]||{})[j]=Y[y][mo][j]||{dt:d.d,l:[]}).l).push(li)});
 var x=GR[lg()]||GR.fr,ys=Object.keys(Y).sort();
 function det(k,lab,n,cls){return '<details class="jvG '+cls+'" data-k="'+k+'"'+((ROP[k]!==undefined?ROP[k]:(cls==='jvY'&&ys.length===1&&!ec.length))?' open':'')+'><summary><span class="t">'+lab+'</span><span class="c">'+n+'</span></summary><div class="in"></div></details>'}
 var mk=function(h){var t=document.createElement('div');t.innerHTML=h;return t.firstChild},frag=document.createDocumentFragment();
 function ul(L){var u=document.createElement('ul');u.className='res';L.forEach(function(li){u.appendChild(li)});return u}
 if(ec.length){var e=mk(det('ec','🖼️ '+x[0],ec.length,'jvY'));e.querySelector('.in').appendChild(ul(ec));frag.appendChild(e)}
 ys.forEach(function(y){var ny=0;Object.keys(Y[y]).forEach(function(m){Object.keys(Y[y][m]).forEach(function(j){ny+=Y[y][m][j].l.length})});var ey=mk(det(y,'📆 '+y,ny,'jvY'));frag.appendChild(ey);
  Object.keys(Y[y]).sort(function(a,b){return a-b}).forEach(function(m){var nm=0,J=Y[y][m];Object.keys(J).forEach(function(j){nm+=J[j].l.length});
   var em=mk(det(y+'-'+m,cap(new Date(+y,+m,15).toLocaleDateString(LOCS[lg()],{month:'long'})),nm,'jvM'));ey.querySelector('.in').appendChild(em);
   Object.keys(J).sort(function(a,b){return a-b}).forEach(function(j){var g=J[j],ej=mk(det(y+'-'+m+'-'+j,cap(g.dt.toLocaleDateString(LOCS[lg()],{weekday:'long',day:'numeric',month:'long'})),g.l.length,'jvJ'));
    ej.querySelector('.in').appendChild(ul(g.l));em.querySelector('.in').appendChild(ej)})})});
 if(fin.length)frag.appendChild(ul(fin));
 box.innerHTML='';box.appendChild(frag)}finally{RB=false;if(OBR)OBR.takeRecords()}}
function vigie(){var res=$('res');if(!res||res.dataset.jvO)return;res.dataset.jvO=1;OBR=new MutationObserver(function(){if(!RB)regroup()});OBR.observe(res,{childList:true});regroup()}
function go(){vigie();var mets=$('mets'),q=$('fq'),r=$('recherche');if(!mets||!q||!r)return;document.documentElement.classList.add('jvOn');
 if(!$('jvC')){var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var c=document.createElement('div');c.className='jvC';c.id='jvC';c.innerHTML='<label class="lb" for="fq">🔎 <span id="jvCh"></span></label>';
  var cpt=mets.querySelector('.cptT');mets.insertBefore(c,cpt?cpt.nextSibling:mets.firstChild);c.appendChild(q);
  var p=document.createElement('button');p.type='button';p.className='jvP';p.id='jvP';mets.insertBefore(p,c.nextSibling);p.onclick=function(){plein=!plein;etat();if(plein)r.scrollIntoView({block:'start',behavior:'smooth'})};
  var o=document.createElement('button');o.type='button';o.className='jvO';o.id='jvO';o.setAttribute('aria-controls','terG');o.innerHTML='<span class="lb"></span><span class="v"></span><span class="n"></span><span aria-hidden="true">▾</span>';
  mets.insertBefore(o,p.nextSibling);o.onclick=function(){$('metF').click();setTimeout(function(){o.setAttribute('aria-expanded',$('metF').getAttribute('aria-expanded')||'false')},50)};
  q.addEventListener('input',etat);if($('pour-vous'))new MutationObserver(function(){titres()}).observe($('pour-vous'),{childList:true});new MutationObserver(function(){if(r.hidden&&(plein||q.value.trim()))r.hidden=false}).observe(r,{attributes:true,attributeFilter:['hidden']});new MutationObserver(ouLab).observe($('metF'),{childList:true,subtree:true,characterData:true})}
 var x=W[lg()];if($('jvCh').textContent!==x.ch)$('jvCh').textContent=x.ch;if(q.placeholder!==x.ph)q.placeholder=x.ph;titres();ranger();ouLab();etat()}
go();document.addEventListener('DOMContentLoaded',go);addEventListener('load',function(){go();setTimeout(go,1200)});
new MutationObserver(function(){setTimeout(go,0);setTimeout(go,400)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});setInterval(function(){if(document.documentElement.classList.contains('jvOn'))titres()},1500);
})();
