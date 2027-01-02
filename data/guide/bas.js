/* Bas du guide (demande de Christophe, 22/12/2026) : plus de bande claire ni de vide avant le pied de page ; fond bleu nuit
   jusqu'en bas, rubriques (plan, agenda, en cours, sport, manger, dormir) en cartes déroulantes : 3 colonnes sur ordinateur,
   2 sur tablette, 1 sur téléphone ; une rubrique ouverte prend toute la largeur. Chargé par compteur.js. */
(function(){
if(window.itaBAS)return;window.itaBAS=1;
var IDS=['carte','agenda','expos','sport','manger','dormir'];
var TX={fr:['Les lieux du mois sur la carte','30 jours, puis mois par mois','Marchés, expositions, animations','Piscines, tennis, escalade, loisirs','Des tables choisies, quartier par quartier','Hôtels et chambres d’hôtes choisis'],
en:['This month’s venues on the map','30 days, then month by month','Markets, exhibitions, attractions','Pools, tennis, climbing, leisure','Selected restaurants, area by area','Selected hotels and B&Bs'],
nl:['De locaties van deze maand op de kaart','30 dagen, daarna maand per maand','Markten, tentoonstellingen, animatie','Zwembaden, tennis, klimmen, vrije tijd','Gekozen restaurants, per wijk','Gekozen hotels en B&B’s'],
de:['Die Orte des Monats auf der Karte','30 Tage, dann Monat für Monat','Märkte, Ausstellungen, Attraktionen','Schwimmbäder, Tennis, Klettern, Freizeit','Ausgewählte Restaurants nach Viertel','Ausgewählte Hotels und Pensionen'],
es:['Los lugares del mes en el mapa','30 días y luego mes a mes','Mercados, exposiciones, animaciones','Piscinas, tenis, escalada, ocio','Restaurantes elegidos, barrio a barrio','Hoteles y casas de huéspedes elegidos']};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||''}catch(e){}q=String(q||'fr').slice(0,2);return TX[q]?q:'fr'}
var $=function(i){return document.getElementById(i)};
// pastille sous la flèche de chaque carte (Christophe, 22/12/2026) : lieux du plan, rendez-vous de l'agenda, événements en cours, adresses des sélections ; « Sport et loisirs » remplit la sienne
function nb(i){var o;if(i==='carte')return document.querySelectorAll('#carte path.leaflet-interactive[fill="#e9c46a"]').length;
 if(i==='agenda')return document.querySelectorAll('#days li').length;
 if(i==='expos')return document.querySelectorAll('#cont li').length+($('ex')?[].filter.call($('ex').children,function(e){return e.tagName!=='P'}).length:0); /* 2/01/2027 : le message « Pas d'exposition… » ne compte pas */
 if(i==='manger'||i==='dormir'){var vb=document.querySelector((i==='manger'?'#vad-eat':'#vad-dodo')+' .vadi b'),vm=vb&&/^(\d+)/.exec(vb.textContent.replace(/\s/g,''));if(vm)return +vm[1];o=document.querySelector((i==='manger'?'#vad-eat':'#vad-dodo')+' option[value="*"]');o=o&&/\((\d+)\)\s*$/.exec(o.textContent);return o?+o[1]:-1}return -1}
function pastille(b,i){if(i==='sport')return;var n=nb(i),p=b.querySelector('.itaN');if(n<0||(n===0&&i==='expos')){if(p)p.remove();return}
 var t=n.toLocaleString({fr:'fr-FR',en:'en-GB',nl:'nl-NL',de:'de-DE',es:'es-ES'}[lg()]);
 if(!p){p=document.createElement('small');p.className='spPill itaN';b.insertBefore(p,b.firstElementChild?b.firstElementChild.nextSibling:null)} // jamais en dernier : allege.js réécrit le dernier nœud (le titre)
 if(p.textContent!==t)p.textContent=t}
function range(m){var g=$('itaBas'),p=$('carte')||$('agenda');if(!g){if(!p||!p.classList.contains('alg'))return;g=document.createElement('div');g.id='itaBas';p.parentNode.insertBefore(g,p)}
 var t=TX[lg()];IDS.forEach(function(i,k){var s=$(i);if(!s)return;if(s.parentNode!==g){var av=null;for(var j=k+1;j<IDS.length&&!av;j++){var x=$(IDS[j]);if(x&&x.parentNode===g)av=x}g.insertBefore(s,av)}
  var b=s.querySelector('h2 button');if(b&&b.getAttribute('data-bs')!==t[k])b.setAttribute('data-bs',t[k]);if(b)pastille(b,i)});
 // « Pour vous » sans idée du moment : 0, pour que chaque carte ait son nombre
 var v=document.querySelector('#pour-vous .pv>h2 button');if(v&&!v.querySelector('.pvn')){var z=document.createElement('span');z.className='pvn';z.textContent='0';v.appendChild(z)}}
function go(){var m=document.querySelector('.mita');if(!m||!$('agenda'))return false;
 var s=document.createElement('style');s.id='itaBasS';s.textContent=
 // vide laissé par Squarespace : le bloc garde la hauteur de l'ancienne page
 'body:has(.mita){background:#0b1d3a!important}.page-section:has(.mita){min-height:0!important;background:#0b1d3a}.page-section:has(.mita) .content-wrapper{padding-bottom:0!important;min-height:0!important}.fluid-engine:has(.mita){display:block!important;min-height:0!important}.fe-block:has(.mita),.fe-block:has(.mita) .sqs-block{height:auto!important;min-height:0!important}'+
 '.mita{background:#16376b!important}#itaShr,#itaShr span{color:#0b1d3a!important;opacity:1!important}.mita>header.top{padding-bottom:14px}'+
 '#itaBas{color-scheme:dark;background:linear-gradient(180deg,#16376b,#0b1d3a);padding:8px 20px 28px;color:#f5ecd6;display:grid;gap:10px;grid-template-columns:minmax(0,1fr);--bg:#0f2446;--card:#13294f;--ink:#f5ecd6;--mute:#c3c4c8;--line:rgba(233,196,106,.28)}'+
 '#itaBas>.sec.alg{margin:0!important;max-width:none!important;padding:0 16px!important;border:1px solid rgba(233,196,106,.4);border-radius:14px;background:rgba(245,236,214,.07);color:#f5ecd6}#itaBas>.sec.alg.ouv{grid-column:1/-1;padding-bottom:20px!important;background:#0f2446}'+
 '#itaBas>.sec.alg>h2{border:0!important;font-size:20px!important;color:#f5ecd6!important}#itaBas>.sec.alg.ouv>h2{font-size:24px!important;border-bottom:1px solid rgba(233,196,106,.28)!important}'+
 '#itaBas>.sec.alg>h2 button{display:grid;grid-template-columns:auto minmax(0,1fr) 52px;align-items:center;gap:4px 8px;min-height:76px;align-content:center;color:inherit!important}#itaBas>.sec.alg>h2 button>span:first-child{grid-area:1/1}#itaBas>.sec.alg>h2 button::after{grid-area:1/3;justify-self:center;margin:0!important}#itaBas #sport.alg>h2 button::after{margin:0!important}header.top #pour-vous .pv>h2,header.top #pour-vous .pv>h3{color:#f5ecd6!important}'+
 '#itaBas>.sec.alg>h2 button .spPill,#pour-vous .pv>h2 .pvn{grid-area:2/3;justify-self:center;margin:0;padding:3px 9px;border-radius:20px;background:#0b1d3a;color:#e9c46a;font:700 13px/1.3 Inter,system-ui,sans-serif;letter-spacing:0;opacity:1;white-space:nowrap}#pour-vous .pv>h2 button:has(.pvn){position:relative;min-height:60px!important;padding-right:64px!important}#pour-vous .pv>h2 button:has(.pvn)::after{position:absolute;right:21px;top:10px;margin:0!important}#pour-vous .pv>h2 .pvn{position:absolute;right:26px;bottom:4px;transform:translateX(50%)}#itaBas>.sec.alg:hover:not(.ouv){background:rgba(233,196,106,.13)}'+
 '#itaBas>.sec.alg>h2 button::before{content:attr(data-bs);grid-area:2/1/3/3;font:400 13.5px/1.4 Inter,system-ui,sans-serif;color:#c9c8c4;padding-left:28px;margin-top:3px}'+
 '#itaBas .algx,#itaBas h3,#itaBas .lead{color:#f5ecd6}#itaBas .dur summary{color:#e9c46a}'+
 '#itaBas li .h{color:#e9c46a!important}#itaBas .leaflet-bar a,#itaBas .leaflet-bar a span{color:#0b1d3a!important}#itaBas #sport h4{color:#f5ecd6!important}#itaBas #sport .spg button,#itaBas #sport .spc{color:#f5ecd6!important}.sqs-code-container .mita>footer.ft{padding-bottom:58px!important}'+
 '.mita>footer.ft{margin-top:0!important;background:#0b1d3a;border-top:1px solid rgba(233,196,106,.22)}'+
 '@media(max-width:430px){#itaBas>.sec.alg{padding:0 8px 0 12px!important}#itaBas>.sec.alg>h2 button{column-gap:6px}#itaBas>.sec.alg:not(.ouv)>h2{font-size:19px!important}#itaBas>.sec.alg>h2 button::before{font-size:13px;padding-left:24px}}@media(min-width:701px){#itaBas{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1000px){#itaBas{grid-template-columns:repeat(3,minmax(0,1fr));padding-left:max(20px,calc((100% - 1200px)/2));padding-right:max(20px,calc((100% - 1200px)/2))}}';
 document.head.appendChild(s);range();var tm=0;
 new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(range,60)}).observe(m,{childList:true,subtree:true});return true}
var n=0;(function essai(){if(!go()&&++n<60)setTimeout(essai,200)})();
})();
