/* Guide allégé (demande de Christophe, 20/12/2026) : phrase d'accroche et temps forts retirés, villes et quartiers
   en menu déroulant, rubriques du bas repliées (téléphone, tablette et ordinateur). Chargé par guide-data.js (tools/guide_build.py) sur le site et dans l'appli. */
(function(){
if(window.itaALG)return;window.itaALG=1;
function go(){
var $=function(i){return document.getElementById(i)},cb=$('cities');if(!cb||!$('recherche'))return;
var s=document.createElement('style');s.textContent=
'#q1,#q2,#frl,#temps-forts,#cities{display:none!important}'+
'.algs{display:block;width:100%;max-width:440px;min-height:52px;margin:18px 0 0;padding:0 44px 0 16px;border-radius:10px;border:1px solid #e9c46a;font:600 17px/1.2 Inter,system-ui,sans-serif;color:#0b1d3a;-webkit-appearance:none;appearance:none;cursor:pointer;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 14 9\' fill=\'none\' stroke=\'%230b1d3a\' stroke-width=\'2\'%3E%3Cpath d=\'M2 2l5 5 5-5\'/%3E%3C/svg%3E") no-repeat right 16px center/15px}'+
'.algs:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}'+
'.sec.alg{padding:0}.sec.alg>h2{margin:0;border-bottom:1px solid var(--line)}.sec.alg>h2 button{display:flex;align-items:center;gap:8px;width:100%;min-height:62px;padding:0;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}'+
'.sec.alg>h2 button::after{content:"";margin-left:auto;margin-right:6px;width:10px;height:10px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-3px) rotate(45deg);flex:none}.sec.alg.ouv>h2 button::after{transform:translateY(3px) rotate(225deg)}'+
'.sec.alg:not(.ouv):not(#carte)>:not(h2){display:none!important}#carte.alg:not(.ouv){position:relative;overflow:hidden}#carte.alg:not(.ouv)>:not(h2){position:absolute!important;left:0;right:0;visibility:hidden!important}.sec.alg.ouv{padding-bottom:22px}.sec.alg.ouv>h2{margin-bottom:14px}.sec.alg>h2 button:hover{color:#8a6a14}.sec.alg>h2 button:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}'+
'@media(max-width:700px){.sec.alg>h2{font-size:22px}#recherche{padding-top:22px;padding-bottom:22px}'+
'.sr{padding:18px 16px}#recherche .f{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}#recherche .ck{gap:0 16px!important}.sr select{text-overflow:ellipsis;padding:0 4px 0 10px}}'+
'#cont>h3{display:none}#cont li{grid-template-columns:18px minmax(0,1fr)!important}.algx{font-size:20px;margin:22px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--gold)}'+
'footer.ft{padding:10px 0!important;margin-top:24px!important}footer.ft p{font-size:9px!important;line-height:1.35!important;margin:2px 0!important;-webkit-text-size-adjust:none;text-size-adjust:none}footer.ft p b{font-size:11px!important}';
document.head.appendChild(s);
// villes ou quartiers : menu déroulant relié aux boutons d'origine (masqués)
var m=document.createElement('select');m.className='algs';m.id='algs';cb.parentNode.insertBefore(m,cb);
function sync(){var b=[].slice.call(cb.querySelectorAll('button')),k=b.map(function(x){return (x.dataset.c||'')+'='+x.textContent.trim()}).join('|');
 if(k!==m.dataset.k){m.dataset.k=k;m.innerHTML='';b.forEach(function(x){m.add(new Option(x.textContent.trim(),x.dataset.c||''))})}
 var on=b.filter(function(x){return x.getAttribute('aria-pressed')==='true'})[0];if(on)m.value=on.dataset.c||'';m.setAttribute('aria-label',cb.getAttribute('aria-label')||'');m.style.display=b.length?'':'none'}
m.addEventListener('change',function(){var v=m.value;[].forEach.call(cb.querySelectorAll('button'),function(x){if((x.dataset.c||'')===v)x.click()})});
new MutationObserver(sync).observe(cb,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});sync();
// « Événements en cours » : ce qui se visite en continu (« En ce moment » de l'agenda) puis les expositions
(function(){var x=$('expos'),c=$('cont'),e=$('ex');if(!x||!c||!e)return;var l=document.documentElement.lang;try{l=LANG}catch(z){}
 var t={fr:['Événements en cours','Expositions'],en:['Events on now','Exhibitions'],nl:['Lopende evenementen','Tentoonstellingen'],de:['Laufende Veranstaltungen','Ausstellungen'],es:['Eventos en curso','Exposiciones']}[l]||['Événements en cours','Expositions'];
 var h=x.querySelector('h2');h.innerHTML='<span>✦</span> ';h.appendChild(document.createTextNode(t[0]));
 var p=e.previousElementSibling,d=p&&p.classList.contains('tyz')?p:e; // rangée de boutons déjà placée au-dessus des expositions
 c.classList.add('ag');x.insertBefore(c,d);var k=document.createElement('h3');k.className='algx';k.textContent=t[1];x.insertBefore(k,d)})();
// le guide réécrivait sans fin les rangées de boutons (.tyz) : une réécriture identique est désormais ignorée
(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;
 function fix(b){if(b.itaFix)return;b.itaFix=1;var v=null;Object.defineProperty(b,'innerHTML',{configurable:true,get:function(){return d.get.call(this)},set:function(h){if(h===v)return;v=h;d.set.call(this,h)}})}
 function all(){[].forEach.call(document.querySelectorAll('.tyz'),fix)}all();new MutationObserver(all).observe(document.body,{childList:true,subtree:true})})();
// « Où manger » : sélection de la semaine (_restos_semaine.json). Affichée jusqu’à la date « au » ; ensuite, la liste habituelle revient.
(function(){var e=$('eat');if(!e)return;var ap=false;try{ap=/[?&]restos=1/.test(performance.getEntriesByType('navigation')[0].name);if(ap)sessionStorage.setItem('ita-restos','1');ap=ap||!!sessionStorage.getItem('ita-restos')}catch(z){}
 var VI={paris:'Paris, France',londres:'London, United Kingdom',bruxelles:'Bruxelles, Belgique',lyon:'Lyon, France',strasbourg:'Strasbourg, France',toulouse:'Toulouse, France',bordeaux:'Bordeaux, France',nantes:'Nantes, France'},VQ={villeurbanne:'Villeurbanne, France',vaulx:'Vaulx-en-Velin, France',decines:'Décines-Charpieu, France',schiltigheim:'Schiltigheim, France',illkirch:'Illkirch-Graffenstaden, France',saintherblain:'Saint-Herblain, France',reze:'Rezé, France',merignac:'Mérignac, France',blagnac:'Blagnac, France',saintdenis:'Saint-Denis, France',defense:'Hauts-de-Seine, France'};var J=null,B=/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/';
 var TX={fr:['Sélection du {a} au {b}','Choisie d’après les avis publics, les guides et la presse. Appelez avant de venir, surtout entre le 24 décembre et le 1er janvier.','Y aller'],en:['Selection for {a} to {b}','Chosen from public reviews, guides and the press. Call before you go, especially between 24 December and 1 January.','Get there'],nl:['Selectie van {a} tot {b}','Gekozen op basis van openbare beoordelingen, gidsen en de pers. Bel vooraf, zeker tussen 24 december en 1 januari.','Erheen'],de:['Auswahl vom {a} bis {b}','Ausgewählt nach öffentlichen Bewertungen, Restaurantführern und Presse. Rufen Sie vorher an, besonders zwischen dem 24. Dezember und dem 1. Januar.','Hinkommen'],es:['Selección del {a} al {b}','Elegida según opiniones públicas, guías y prensa. Llame antes de ir, sobre todo entre el 24 de diciembre y el 1 de enero.','Cómo llegar']},
  LO={fr:'fr-FR',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES'},LI=['fr','en','nl','de','es'];
 var TN={fr:'Choisie d’après les avis publics, les guides et la presse. Appelez avant de venir.',en:'Chosen from public reviews, guides and the press. Call before you go.',nl:'Gekozen op basis van openbare beoordelingen, gidsen en de pers. Bel vooraf.',de:'Ausgewählt nach öffentlichen Bewertungen, Restaurantführern und Presse. Rufen Sie vorher an.',es:'Elegida según opiniones públicas, guías y prensa. Llame antes de ir.'};
 var x=function(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML};
 function put(){try{ // métropole, ville et langue lues dans la page (les variables du guide ne sont pas accessibles)
  var mb=document.querySelector('#mets [data-m][aria-pressed=true]'),metro=mb?mb.dataset.m:'',s=J&&J[metro];if(!s||(s.apercu&&!ap)||e.querySelector('.rsem'))return;var n=new Date(),iso=n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2);if(s.suivante&&iso>=s.suivante.du)s=s.suivante;var au=s.au.split('-');if(n>new Date(+au[0],au[1]-1,+au[2],23,59))return;
  var G=window.ITA_G||{},C0=(metro==='lille'?G.C:(G.DS&&G.DS[metro]||{}).C)||{},cbs=[].slice.call(cb.querySelectorAll('button')),city=(cbs.filter(function(z){return z.getAttribute('aria-pressed')==='true'})[0]||{dataset:{}}).dataset.c||'';if(city&&!s.C[city])return;var nm=function(c){var z=cbs.filter(function(q){return q.dataset.c===c})[0];return z?z.textContent.trim():C0[c][0]};
  var LG=document.documentElement.lang,l=LO[LG]?LG:'fr',t=TX[l],k=LI.indexOf(l);
  var f=function(d,o){return new Intl.DateTimeFormat(LO[l],o).format(new Date(d+'T12:00'))},mm=s.du.slice(0,7)===s.au.slice(0,7);
  var h='<div class="rsem"><p class="rst"><b>'+x(t[0].replace('{a}',f(s.du,mm?{day:'numeric'}:{day:'numeric',month:'long'}).replace('.','')+(l==='de'&&mm?'.':'')).replace('{b}',f(s.au,{day:'numeric',month:'long'})))+'</b><br>'+x(s.du>'2027-01-01'?TN[l]:t[1])+'</p>';
  Object.keys(C0).filter(function(c){return s.C[c]&&(!city||city===c)}).forEach(function(c){h+='<h3>'+x(nm(c))+'</h3>'+s.C[c].map(function(r){
   return '<p><b>'+x(r[0])+'</b> – '+x(r[1])+'. '+x(r[2+k]||r[2])+' <a class="go" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(r[0]+', '+r[1]+', '+(metro==='lille'?C0[c][0]+', France':metro!=='londres'&&VQ[c]||VI[metro]))+'">↗ '+x(t[2])+'</a></p>'}).join('')});
  e.innerHTML=h+'</div>'}catch(z){console.warn('restos',z)}}
 fetch(B+'data/guide/_restos_semaine.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){J=j;put();new MutationObserver(put).observe(e,{childList:true})}).catch(function(){});
 var y=document.createElement('style');y.textContent='.eat:has(.rsem){columns:auto}.rst{margin:0 0 14px!important;color:var(--mute)}.rst b{font-size:18px;color:var(--ink)}.mita .rsem h3{margin:24px 0 6px!important;padding-bottom:5px;border-bottom:2px solid var(--gold)}#eat .rsem p{margin:10px 0!important}#manger:has(.rsem) .lead{display:none!important}@media(min-width:701px){.rsem{columns:2 340px;column-gap:28px}.rsem h3{break-after:avoid}.rsem p{break-inside:avoid}}';document.head.appendChild(y)})();
// rubriques repliables (tous les écrans)
['carte','agenda','expos','manger'].forEach(function(i){var x=$(i);if(!x)return;var h=x.querySelector('h2');if(!h)return;x.classList.add('alg');
 var b=document.createElement('button');b.type='button';b.setAttribute('aria-expanded','false');while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);
 b.addEventListener('click',function(){var o=x.classList.toggle('ouv');b.setAttribute('aria-expanded',o);
  if(o&&i==='carte'){try{window.dispatchEvent(new Event('resize'));setTimeout(function(){if(typeof renderMap==='function')renderMap()},60)}catch(e){}}})});
}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
