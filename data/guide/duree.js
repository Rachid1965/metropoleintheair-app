/* Événements de plusieurs jours (demande de Christophe, 20/12/2026). Le guide ne les liste que le jour où ils commencent :
   ce script ajoute sous chaque jour de l'agenda, et sous les résultats de « Je cherche une sortie », une ligne repliée
   « + N événements en cours ce jour-là ». Chargé par compteur.js (site et appli) et par lille/. Données lues dans window.ITA_G. */
(function(){
if(window.itaDUREE)return;window.itaDUREE=1;
var TX={fr:['en cours ce jour-là','en cours ce week-end','événement','événements','Certains ont des jours de relâche ou de fermeture : vérifiez avant de venir.','jusqu’au ','Voir la suite','↗ Y aller'],
 en:['on that day, started earlier','on this weekend, started earlier','event','events','Some have days off or closing days: check before you go.','until ','Show more','↗ Get there'],
 nl:['lopend op die dag','lopend dit weekend','evenement','evenementen','Sommige hebben rust- of sluitingsdagen: kijk na voor u vertrekt.','tot en met ','Meer tonen','↗ Erheen'],
 de:['laufend an diesem Tag','laufend an diesem Wochenende','Veranstaltung','Veranstaltungen','Manche haben spielfreie Tage oder Ruhetage: bitte vorher prüfen.','bis ','Mehr anzeigen','↗ Hin'],
 es:['en curso ese día','en curso este fin de semana','evento','eventos','Algunos tienen días de descanso o de cierre: compruébelo antes de ir.','hasta el ','Ver más','↗ Cómo llegar']};
var LO={fr:'fr-FR',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES'},VI={newyork:'New York, NY, USA',paris:'Paris, France',londres:'London, United Kingdom',bruxelles:'Bruxelles, Belgique',lyon:'Lyon, France',strasbourg:'Strasbourg, France',toulouse:'Toulouse, France',bordeaux:'Bordeaux, France',nantes:'Nantes, France'},
 VQ={westchester:'Westchester County, NY, USA',staten:'Staten Island, NY, USA',newark:'Newark, NJ, USA',rutherford:'East Rutherford, NJ, USA',longisland:'Long Island, NY, USA',williamsburg:'Brooklyn, NY, USA',bushwick:'Brooklyn, NY, USA',dumbo:'Brooklyn, NY, USA',bam:'Brooklyn, NY, USA',crown:'Brooklyn, NY, USA',bayridge:'Brooklyn, NY, USA',coney:'Brooklyn, NY, USA',lic:'Queens, NY, USA',jackson:'Queens, NY, USA',flushing:'Queens, NY, USA',bronx:'Bronx, NY, USA',villeurbanne:'Villeurbanne, France',vaulx:'Vaulx-en-Velin, France',decines:'Décines-Charpieu, France',saintdenis:'Saint-Denis, France',defense:'Nanterre, France',schiltigheim:'Schiltigheim, France',illkirch:'Illkirch-Graffenstaden, France',saintherblain:'Saint-Herblain, France',reze:'Rezé, France',blagnac:'Blagnac, France',merignac:'Mérignac, France'};
var $=function(i){return document.getElementById(i)};
function lg(){var q='';try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||''}catch(e){}q=String(q||navigator.language||'fr').slice(0,2).toLowerCase();return TX[q]?q:'fr'}
function X(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ISO(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function J(n){var x=new Date();return ISO(new Date(x.getFullYear(),x.getMonth(),x.getDate()+n))}
function ND(x){return /^\d\d?$/.test(x)?'2026-12-'+('0'+x).slice(-2):x}
function metro(){var b=document.querySelector('#mets [data-m][aria-pressed=true]');return b?b.dataset.m:'lille'}
function city(){var b=document.querySelector('#cities button[aria-pressed=true]');return b&&b.dataset.c||''}
function data(m){var G=window.ITA_G||{};return m==='lille'?G:G.DS&&G.DS[m]}
function dedans(k,c){var t=window.itaTER&&window.itaTER[c];return !c||k===c||!!(t&&t.k.indexOf(k)>=0)}
/* événements commencés avant « a » et pas encore finis ce jour-là */
function cours(d,a,c,f){return (d.E||[]).filter(function(e){var p=d.P[e[3]];return e[9]&&ND(e[0])<a&&e[9]>=a&&p&&dedans(p[1],c)&&(!f||f(e))}).sort(function(x,y){return x[9]<y[9]?-1:x[9]>y[9]?1:0})}
/* adresse pour « Y aller », aussi utilisée par autour.js */
window.itaVILLE=function(k,m,d){var c=d.C[k],meta=d.meta;return (m==='lille'||meta&&meta.comm)&&c?c[0]+', France':VQ[k]||VI[m]||(meta&&meta.city?meta.city+', '+(meta.country||'France'):'')};
function li(e,d,m,L){var t=TX[L],D=((window.ITA_G||{}).TRAD||{})[L]||{},TT=function(s){return L!=='fr'&&D[s]||s},p=d.P[e[3]],c=d.C[p[1]],
 ti=L==='en'&&e[10]||L==='nl'&&e[11]||TT(e[2]),h=e[1]?(L==='fr'?e[1].replace(':00',' h').replace(':',' h '):L==='nl'?e[1].replace(':','.')+' u':L==='de'?e[1].replace(':00','').replace(':','.')+' Uhr':e[1]):'',
 au=e[9].split('-'),o={day:'numeric',month:'long'};if(+au[0]!==new Date().getFullYear())o.year='numeric';
 var fin=new Intl.DateTimeFormat(LO[L],o).format(new Date(+au[0],au[1]-1,+au[2])),v=window.itaVILLE(p[1],m,d),
 src=e[8]===2?'OpenAgenda':e[8]===3?{paris:'Que faire à Paris',nantes:'Nantes Métropole',bordeaux:'Bordeaux Métropole'}[m]||'':e[8]?'DATAtourisme':'';
 return '<li data-ty="'+X(e[7])+'"><span class="h">✦</span><span>'+X(ti)+' <span class="c">'+X(c?TT(c[0]):'')+'</span><br><span class="v">'+X(TT(p[0]))+' <a class="go" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(p[0]+(v?', '+v:''))+'">'+t[7]+'</a> · '+X(t[5]+fin)+(h?' · '+X(h):'')+(e[4]?' · '+X(TT(e[4])):'')+(src?' <span class="dts">◆ '+X(src)+'</span>':'')+'</span></span></li>'}
function bloc(l,d,m,we){var L=lg(),t=TX[L],x=document.createElement('details');x.className='dur';
 x.innerHTML='<summary>+ '+l.length+' '+(l.length>1?t[3]:t[2])+' <span class="durw">'+t[we?1:0]+'</span></summary>';
 x.addEventListener('toggle',function(){if(!x.open||x.dataset.ok)return;x.dataset.ok=1;var n=0,u=document.createElement('ul'),p=document.createElement('p');p.className='v';p.textContent=t[4];x.appendChild(p);x.appendChild(u);
  var b=document.createElement('button');b.type='button';b.className='durb';b.textContent=t[6];
  function suite(){u.insertAdjacentHTML('beforeend',l.slice(n,n+60).map(function(e){return li(e,d,m,L)}).join(''));n+=60;if(n<l.length)x.appendChild(b);else b.remove()}
  b.addEventListener('click',suite);suite()});
 return x}
function agenda(){var z=$('days');if(!z||z.querySelector('.dur,.dur0'))return;var m=metro(),d=data(m);if(!d||!d.E)return;var c=city(),i=0,n=0;
 [].slice.call(z.querySelectorAll('h3:not(.yhead)')).forEach(function(h){var a=J(i++);if(i>30)return;var u=h.nextElementSibling;while(u&&u.tagName!=='UL')u=u.nextElementSibling;if(!u)return;
  var l=cours(d,a,c);if(l.length){n++;u.parentNode.insertBefore(bloc(l,d,m),u.nextSibling)}});
 if(!n){var s=document.createElement('span');s.className='dur0';s.hidden=true;z.appendChild(s)}}
function val(i){var e=$(i);return e?(e.type==='checkbox'?e.checked:e.value):''}
function cherche(){var r=$('res');if(!r)return;var o=$('durR');if(!o){o=document.createElement('div');o.id='durR';r.parentNode.insertBefore(o,r.nextSibling)}o.innerHTML='';
 var f=val('fd'),am=document.querySelector('#qk button.on[data-q=am]');if(am||String(val('fq')).trim().length>1||!f||/^M:/.test(f))return;
 var m=metro(),d=data(m);if(!d||!d.E)return;var a=f,we=f==='W';if(we){var w=new Date().getDay();a=J(w===0?0:6-w)}
 var h=val('fm'),ty=val('ft'),g=val('fg'),fa=val('ff'),nl=val('fl'),mo=function(s){var x=+s.slice(0,2);return x<12?'m':x<18?'a':'s'};
 var l=cours(d,a,val('fv'),function(e){return (!h||!e[1]||mo(e[1])===h)&&(!ty||e[7]===ty)&&(!g||e[5])&&(!fa||e[6])&&(!nl||/^(expo|sport|fete)$/.test(e[7]))});
 if(l.length)o.appendChild(bloc(l,d,m,we))}
function go(){var z=$('days'),r=$('res');if(!z||!r)return false;
 var s=document.createElement('style');s.textContent='#days details.dur,#durR details.dur{margin:2px 0 12px;border:0;border-radius:0;padding:0;background:none}.dur summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center;gap:8px;color:#8a6a14}.dur summary{font-size:15px}.dur summary .durw{white-space:nowrap}.dur summary::after{content:"▾"}.dur[open] summary::after{content:"▴"}.dur summary::-webkit-details-marker{display:none}.dur summary:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}#durR .dur summary{color:inherit}#durR ul{list-style:none;margin:0;padding:0}#durR li{display:flex;gap:10px;padding:10px 0;border-top:1px solid rgba(154,166,189,.35)}#durR .v{font-size:14px;opacity:.85}#durR a{color:inherit}.durb{font:inherit;font-weight:600;min-height:44px;padding:0 18px;border-radius:22px;border:1px solid #e9c46a;background:transparent;color:inherit;cursor:pointer;margin:8px 0}';document.head.appendChild(s);
 new MutationObserver(agenda).observe(z,{childList:true});new MutationObserver(cherche).observe(r,{childList:true});agenda();cherche();return true}
var n=0;function essai(){if(!go()&&++n<60)setTimeout(essai,250)}
if(document.readyState!=='loading')essai();else document.addEventListener('DOMContentLoaded',essai);
})();
