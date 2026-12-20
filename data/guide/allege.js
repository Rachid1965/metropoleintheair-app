/* Guide allégé (demande de Christophe, 20/12/2026) : phrase d'accroche et temps forts retirés, villes et quartiers
   en menu déroulant, rubriques du bas repliées sur téléphone. Chargé par guide-data.js (tools/guide_build.py) sur le site et dans l'appli. */
(function(){
if(window.itaALG)return;window.itaALG=1;
function go(){
var $=function(i){return document.getElementById(i)},cb=$('cities');if(!cb||!$('recherche'))return;
var s=document.createElement('style');s.textContent=
'#q1,#q2,#frl,#temps-forts,#cities{display:none!important}'+
'.algs{display:block;width:100%;max-width:440px;min-height:52px;margin:18px 0 0;padding:0 44px 0 16px;border-radius:10px;border:1px solid #e9c46a;font:600 17px/1.2 Inter,system-ui,sans-serif;color:#0b1d3a;-webkit-appearance:none;appearance:none;cursor:pointer;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 14 9\' fill=\'none\' stroke=\'%230b1d3a\' stroke-width=\'2\'%3E%3Cpath d=\'M2 2l5 5 5-5\'/%3E%3C/svg%3E") no-repeat right 16px center/15px}'+
'.algs:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}'+
'@media(max-width:700px){.sec.alg{padding:0}.sec.alg>h2{margin:0;font-size:22px;border-bottom:1px solid var(--line)}.sec.alg>h2 button{display:flex;align-items:center;gap:8px;width:100%;min-height:62px;padding:0;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}'+
'.sec.alg>h2 button::after{content:"";margin-left:auto;margin-right:6px;width:10px;height:10px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-3px) rotate(45deg);flex:none}.sec.alg.ouv>h2 button::after{transform:translateY(3px) rotate(225deg)}'+
'.sec.alg:not(.ouv)>:not(h2){display:none!important}.sec.alg.ouv{padding-bottom:22px}.sec.alg.ouv>h2{margin-bottom:14px}#recherche{padding-top:22px;padding-bottom:22px}'+
'.sr{padding:18px 16px}#recherche .f{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}#recherche .ck{gap:0 16px!important}.sr select{text-overflow:ellipsis;padding:0 4px 0 10px}}'+
'#cont>h3{display:none}#cont li{grid-template-columns:18px minmax(0,1fr)!important}.algx{font-size:20px;margin:22px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--gold)}'+
'footer.ft{padding:10px 0!important;margin-top:24px!important}footer.ft p{font-size:9px!important;line-height:1.35!important;margin:2px 0!important;-webkit-text-size-adjust:none;text-size-adjust:none}footer.ft p b{font-size:11px!important}'+
'@media(min-width:701px){.sec.alg>h2 button{all:unset}}';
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
// rubriques repliables (téléphone)
['carte','agenda','expos','manger'].forEach(function(i){var x=$(i);if(!x)return;var h=x.querySelector('h2');if(!h)return;x.classList.add('alg');
 var b=document.createElement('button');b.type='button';b.setAttribute('aria-expanded','false');while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);
 b.addEventListener('click',function(){var o=x.classList.toggle('ouv');b.setAttribute('aria-expanded',o);
  if(o&&i==='carte'){try{window.dispatchEvent(new Event('resize'));setTimeout(function(){if(typeof renderMap==='function')renderMap()},60)}catch(e){}}})});
}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
