/* Rubrique « Sport et loisirs » commune aux applis MetropoleInTheAir.
   Données : https://app.metropoleintheair.com/data/sport/<cle>.json (tools/sport.py, Data ES, Licence Ouverte 2.0).
   Réglage : window.ITA_SPORT={key,home:[lat,lng],commune} ; sinon pris dans CFG (applis par ville).
   Filtre « Où ? » : window.itaOK(clé commune) si l'appli le fournit (Dunkerque), sinon window.itaL (appli lilloise).
   Pas d'horaires ni de tarifs (absents de la source) : renvoi vers le site du lieu. */
(function(){
if(window.__itaSport)return;window.__itaSport=1;
let C=window.ITA_SPORT||(typeof CFG!=='undefined'&&CFG&&CFG.key?{key:CFG.key,home:CFG.home,commune:CFG.commune}:null);
// Guide MetropoleInTheAir (plusieurs métropoles) : la rubrique suit la métropole choisie ; seulement celles qui ont des données
const MULTI=['lille','lyon','paris','strasbourg','toulouse','bordeaux','nantes','montpellier','londres','bruxelles'];
const curM=()=>{const b=document.querySelector('#mets button[aria-pressed="true"]');let m=b&&b.dataset.m;if(!m)try{m=localStorage.getItem('ita-metro')}catch(e){}return m||''};
const multi=!C;
const BASE='https://app.metropoleintheair.com/data/sport/';
const CATS=[['piscine','🏊'],['raquettes','🎾'],['golf','⛳'],['glisse','⛸️'],['escalade','🧗'],['nautique','🛶'],['equitation','🐴'],['nature','🥾'],['libre','🏀'],['loisirs','🎳'],['forme','💪']];
const TX={
fr:{h:'Sport et loisirs',i:'Lieux ouverts au public, du plus proche au plus loin. Horaires et tarifs : voir le site du lieu ou appeler avant de venir.',all:'Toutes les catégories',back:'← Catégories',go:'🧭 Y aller',site:'🌐 Site',none:'Rien dans cette catégorie ici.',more:'Afficher plus',src:'Source : recensement des équipements sportifs (Data ES), ministère chargé des Sports.',
 c:{piscine:'Piscines et baignade',raquettes:'Tennis, padel, squash',golf:'Golf',glisse:'Patinoire, skate, roller',escalade:'Escalade et accrobranche',nautique:'Activités nautiques',equitation:'Équitation',nature:'Randonnée et parcours',libre:'City-stades et fitness en accès libre',loisirs:'Bowling, karting, loisirs',forme:'Salles de forme'}},
en:{h:'Sport and leisure',i:'Places open to the public, nearest first. Opening hours and prices: see the venue’s website or call ahead.',all:'All categories',back:'← Categories',go:'🧭 Directions',site:'🌐 Website',none:'Nothing in this category here.',more:'Show more',src:'Source: national sports facilities census (Data ES), French Ministry of Sport.',
 c:{piscine:'Swimming pools and bathing',raquettes:'Tennis, padel, squash',golf:'Golf',glisse:'Ice rink, skate, roller',escalade:'Climbing and tree-top parks',nautique:'Water sports',equitation:'Horse riding',nature:'Hiking and fitness trails',libre:'Free-access courts and outdoor fitness',loisirs:'Bowling, karting, fun',forme:'Gyms'}},
nl:{h:'Sport en vrije tijd',i:'Plekken open voor publiek, dichtstbijzijnde eerst. Openingstijden en prijzen: zie de website van de plek of bel vooraf.',all:'Alle categorieën',back:'← Categorieën',go:'🧭 Route',site:'🌐 Website',none:'Niets in deze categorie hier.',more:'Meer tonen',src:'Bron: nationale inventaris van sportvoorzieningen (Data ES), Frans ministerie van Sport.',
 c:{piscine:'Zwembaden en zwemplekken',raquettes:'Tennis, padel, squash',golf:'Golf',glisse:'IJsbaan, skate, rolschaatsen',escalade:'Klimmen en klimparken',nautique:'Watersport',equitation:'Paardrijden',nature:'Wandelen en trimparcours',libre:'Vrij toegankelijke pleintjes en fitness',loisirs:'Bowling, karting, vrije tijd',forme:'Fitnesscentra'}},
de:{h:'Sport und Freizeit',i:'Öffentlich zugängliche Orte, die nächsten zuerst. Öffnungszeiten und Preise: siehe Website des Ortes oder vorher anrufen.',all:'Alle Kategorien',back:'← Kategorien',go:'🧭 Route',site:'🌐 Website',none:'Hier nichts in dieser Kategorie.',more:'Mehr anzeigen',src:'Quelle: nationales Verzeichnis der Sportstätten (Data ES), französisches Sportministerium.',
 c:{piscine:'Schwimmbäder und Badestellen',raquettes:'Tennis, Padel, Squash',golf:'Golf',glisse:'Eisbahn, Skate, Rollschuh',escalade:'Klettern und Kletterparks',nautique:'Wassersport',equitation:'Reiten',nature:'Wandern und Trimm-dich-Pfade',libre:'Frei zugängliche Plätze und Outdoor-Fitness',loisirs:'Bowling, Kart, Freizeit',forme:'Fitnessstudios'}},
es:{h:'Deporte y ocio',i:'Lugares abiertos al público, del más cercano al más lejano. Horarios y precios: ver la web del lugar o llamar antes.',all:'Todas las categorías',back:'← Categorías',go:'🧭 Cómo llegar',site:'🌐 Web',none:'Nada en esta categoría aquí.',more:'Ver más',src:'Fuente: censo nacional de instalaciones deportivas (Data ES), Ministerio de Deportes de Francia.',
 c:{piscine:'Piscinas y baño',raquettes:'Tenis, pádel, squash',golf:'Golf',glisse:'Patinaje, skate, patines',escalade:'Escalada y parques de aventura',nautique:'Deportes náuticos',equitation:'Equitación',nature:'Senderismo y circuitos',libre:'Pistas y fitness de acceso libre',loisirs:'Bolera, karting, ocio',forme:'Gimnasios'}}};
const L=()=>{const l=(document.documentElement.lang||'fr').slice(0,2);return TX[l]?l:'fr'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r);return 6371*Math.hypot(x,(c-a)*r)};
const OK=()=>{if(multi)return()=>true;if(typeof window.itaOK==='function')return window.itaOK;const g=window.itaL;if(g&&g.city){const c=g.city,T=window.itaTER||{};return k=>k===c||!!(T[c]&&T[c].k.includes(k))}return()=>true};
let D=null,cat='',n=20,sig='';
const st=document.createElement('style');
st.textContent='#sport .spg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(170px,calc(50% - 4px)),1fr));gap:8px;margin:6px 0 4px}#sport .spg button{display:flex;align-items:center;gap:8px;text-align:left;padding:10px;border-radius:12px;border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;font:inherit;font-size:14px;cursor:pointer}#sport .spi{font-style:normal;font-size:24px;line-height:1;flex:none;width:30px;text-align:center}#sport .spg span{flex:1;min-width:0;overflow-wrap:normal;word-break:normal;hyphens:auto;line-height:1.25}#sport .spg b{white-space:nowrap;flex:none;margin-left:auto;font-size:12px;opacity:.7}#sport .spc{border:1px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;margin:8px 0;background:var(--card,#fff)}#sport .spc h4{margin:0 0 3px;font-size:15px}#sport .spc .t{font-size:12.5px;opacity:.8}#sport .spc .w{font-size:13px;margin:4px 0 6px}#sport .spc a{display:inline-block;margin-right:12px;font-size:13.5px;font-weight:600}#sport .sph{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0}#sport .sph button,#sport .spm{border:0;background:none;color:inherit;font:inherit;font-weight:600;cursor:pointer;padding:4px 0;text-decoration:underline}#sport .src{font-size:11.5px;opacity:.65;margin-top:8px}#sport .intro{font-size:13px}#sport.alg h2 button .spPill{margin-left:auto;flex:none;font:700 13px/1 Inter,system-ui,sans-serif;color:#e9c46a;background:#14223b;border-radius:999px;padding:6px 11px;letter-spacing:.02em}#sport.alg h2 button::after{margin-left:14px!important}#sport.alg #spBody{padding:0 2px 6px}#sport.alg .spg button,#sport.alg .spc{color:#14213d}';
document.head.appendChild(st);
function place(){
 const ex=document.getElementById('sport');
 if(ex&&!(ex.tagName==='DETAILS'&&document.querySelector('section.alg')))return ex;
 if(ex){const w=document.getElementById('sport-w');(w||ex).remove()}
 if(document.querySelector('section.alg')){ // appli lilloise : même présentation que « Où manger »
  const g=document.createElement('section');g.className='sec w alg';g.id='sport';g.setAttribute('translate','no');
  g.innerHTML='<h2><button type="button" aria-expanded="false"><span>✦</span> <b id="spH" style="color:inherit;font:inherit"></b> <small id="spN" class="spPill"></small></button></h2><div id="spBody"><p class="lead" id="spI"></p><div id="spB"></div><p class="src" id="spS"></p></div>';
  const ref=document.getElementById('manger')||document.querySelector('footer');ref.parentNode.insertBefore(g,ref);
  g.querySelector('h2 button').addEventListener('click',e=>{e.stopPropagation();const o=g.classList.toggle('ouv');e.currentTarget.setAttribute('aria-expanded',String(o))});
  g.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;e.preventDefault();const v=b.getAttribute('data-sp');if(v==='+'){n+=20}else{cat=v==='-'?'':v;n=20}draw(true)});
  return g}
 const d=document.createElement('details');d.className='sec';d.id='sport';d.setAttribute('translate','no');
 d.innerHTML='<summary><span class="ic">🏊</span><span class="h" id="spH"></span><span class="c" id="spN"></span></summary><div class="body"><p class="intro" id="spI"></p><div id="spB"></div><p class="src" id="spS"></p></div>';
 const ref=document.getElementById('manger')||document.getElementById('dormir');
 const pl=document.getElementById('pas-loin');
 if(ref&&ref.parentNode)ref.parentNode.insertBefore(d,ref);
 else if(pl&&pl.parentNode)pl.parentNode.insertBefore(d,pl.nextSibling);
 else{const s=document.createElement('section');s.className='sec w';s.id='sport-w';s.appendChild(d);const f=document.querySelector('footer');(f&&f.parentNode?f.parentNode.insertBefore(s,f):document.body.appendChild(s))}
 d.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;e.preventDefault();const v=b.getAttribute('data-sp');if(v==='+'){n+=20}else{cat=v==='-'?'':v;n=20}draw(true)});
 return d}
function draw(force){
 if(!D)return;const l=L(),x=TX[l],ok=OK();
 const s=l+'|'+(document.getElementById('ou')||{}).value+'|'+(window.itaL&&window.itaL.city)+'|'+cat+'|'+n+'|'+!!document.querySelector('section.alg')+'|'+!!document.getElementById('sport');if(!force&&s===sig)return;sig=s;
 const el=place(),h=C.home||[D.lieux[0]?.la,D.lieux[0]?.lo];
 const LI=D.lieux.filter(p=>!p.k||ok(p.k)).map(p=>Object.assign({d:km(h[0],h[1],p.la,p.lo)},p)).sort((a,b)=>a.d-b.d);
 el.querySelector('#spH').textContent=x.h;el.querySelector('#spN').textContent=LI.length;el.querySelector('#spI').textContent=x.i;el.querySelector('#spS').textContent=/OpenStreetMap/.test(D.source||'')?({fr:'Source : © contributeurs OpenStreetMap (ODbL).',en:'Source: © OpenStreetMap contributors (ODbL).',nl:'Bron: © OpenStreetMap-bijdragers (ODbL).',de:'Quelle: © OpenStreetMap-Mitwirkende (ODbL).',es:'Fuente: © colaboradores de OpenStreetMap (ODbL).'})[l]:x.src;
 const B=el.querySelector('#spB');
 if(!cat){const cnt={};LI.forEach(p=>p.cat.forEach(c=>cnt[c]=(cnt[c]||0)+1));
  B.innerHTML='<div class="spg">'+CATS.filter(([k])=>cnt[k]).map(([k,i])=>`<button type="button" data-sp="${k}"><i class="spi">${i}</i><span>${esc(x.c[k])}</span><b>${cnt[k]}</b></button>`).join('')+'</div>';return}
 const ic=(CATS.find(c=>c[0]===cat)||['',''])[1],L2=LI.filter(p=>p.cat.includes(cat));
 B.innerHTML=`<div class="sph"><strong>${ic} ${esc(x.c[cat])} · ${L2.length}</strong><button type="button" data-sp="-">${x.back}</button></div>`+
  (L2.length?L2.slice(0,n).map(p=>`<div class="spc"><h4>${esc(p.n)}</h4>${/OpenStreetMap/.test(D.source||'')?'':`<div class="t">${esc(p.t.join(' · '))}</div>`}<div class="w">📍 ${(p.a||p.c)?esc(p.a||p.c)+' · ':''}${p.d<1?Math.round(p.d*1000)+' m':p.d.toFixed(p.d<10?1:0).replace('.',l==='en'?'.':',')+' km'}</div><a href="https://www.google.com/maps/dir/?api=1&destination=${p.la},${p.lo}" target="_blank" rel="noopener">${x.go}</a>${p.tel?`<a href="tel:${esc(p.tel.replace(/[^+\d]/g,''))}">${({fr:'📞 Appeler',en:'📞 Call',nl:'📞 Bellen',de:'📞 Anrufen',es:'📞 Llamar'})[l]}</a>`:''}${p.u?`<a href="${esc(p.u)}" target="_blank" rel="noopener">${x.site}</a>`:''}</div>`).join('')+(L2.length>n?`<button type="button" class="spm" data-sp="+">${x.more} (${L2.length-n})</button>`:''):`<p>${x.none}</p>`)}
const CACHE={};
function load(k){if(CACHE[k])return Promise.resolve(CACHE[k]);return fetch(BASE+k+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.lieux&&j.lieux.length)CACHE[k]=j;return CACHE[k]||null}).catch(()=>null)}
if(!multi){load(C.key).then(j=>{if(!j)return;D=j;draw(true);setInterval(()=>draw(false),1000)})}
else{let cur=null,busy=false;
 const tick=()=>{if(busy||!document.getElementById('manger')||!document.getElementById('mets'))return;const m=curM();if(m===cur)return draw(false);
  cur=m;const el=document.getElementById('sport');
  if(!MULTI.includes(m)){D=null;if(el)el.style.display='none';return}
  busy=true;load(m).then(j=>{busy=false;if(!j||cur!==m)return;D=j;C={key:m,home:j.centre};cat='';n=20;const e=place();e.style.display='';draw(true)})};
 setInterval(tick,1000);tick()}
})();
/* « Mentions légales » dans la langue affichée, pour toutes les applis qui chargent ce module (22/12/2026) */
(function(){if(window.itaLL)return;var s=document.createElement('script');s.src='https://app.metropoleintheair.com/data/guide/langue_liens.js?t='+Math.floor(Date.now()/12e4);s.async=true;document.head.appendChild(s)})();
/* Mention « Appli indépendante » dans la langue affichée (26/12/2026) */
(function(){if(window.itaIndep)return;var s=document.createElement('script');s.src='https://app.metropoleintheair.com/data/guide/independante.js?t='+Math.floor(Date.now()/12e4);s.async=true;document.head.appendChild(s)})();
