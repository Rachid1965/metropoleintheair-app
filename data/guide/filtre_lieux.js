/* « Où manger » et « Où dormir » suivent la ville cherchée (demande de Christophe, 21/12/2026).
   - Ville choisie dans « Où ? » : les listes sont déjà limitées à cette ville ; un bouton permet d'élargir à toute la métropole.
   - Nom de ville tapé dans la recherche (« Roubaix », « jazz Roubaix »…) avec « Où ? » sur Métropole : les listes sont
     limitées à cette ville, avec le même bouton pour élargir.
   - Ville sans hôtel dans la sélection : toute la métropole est montrée, avec une phrase qui le dit.
   Chargé par compteur.js (guide du site et de l'appli). */
(function(){
if(window.itaFL)return;window.itaFL=1;
var TX={fr:['📍 Adresses à {v} seulement','Élargir à toute la métropole','📍 Toute la métropole','Revenir à {v}','Pas d’adresse à {v} dans notre sélection : voici celles de toute la métropole.'],
 en:['📍 Places in {v} only','Widen to the whole metro area','📍 Whole metro area','Back to {v}','No address in {v} in our selection: here are those for the whole metro area.'],
 nl:['📍 Alleen adressen in {v}','Uitbreiden naar de hele metropool','📍 Hele metropool','Terug naar {v}','Geen adres in {v} in onze selectie: hier zijn die van de hele metropool.'],
 de:['📍 Nur Adressen in {v}','Auf die ganze Metropole erweitern','📍 Ganze Metropole','Zurück zu {v}','Keine Adresse in {v} in unserer Auswahl: hier die der ganzen Metropole.'],
 es:['📍 Solo direcciones en {v}','Ampliar a toda la metrópoli','📍 Toda la metrópoli','Volver a {v}','Ninguna dirección en {v} en nuestra selección: aquí están las de toda la metrópoli.']};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||''}catch(e){}q=String(q||'fr').slice(0,2);return TX[q]?q:'fr'}
function N(s){return ' '+String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '}
function X(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function metro(){var b=document.querySelector('#mets [data-m][aria-pressed=true]');return b?b.dataset.m:'lille'}
function communes(){var G=window.ITA_G||{},m=metro();return (m==='lille'?G.C:(G.DS&&G.DS[m]||{}).C)||{}}
function nom(c){var b=document.querySelector('#cities button[data-c="'+c+'"]');return b?b.textContent.trim():((communes()[c]||[])[0]||c)}
// ville cherchée : « Où ? » d'abord, sinon un nom de ville dans le texte de la recherche
function zone(){var fv=document.getElementById('fv');if(fv&&fv.value)return {c:fv.value,src:'ou'};
 var fq=document.getElementById('fq'),q=fq?N(fq.value):'';if(q.length<4)return null;
 var C=communes(),best=null;Object.keys(C).forEach(function(c){var n=N(C[c][0]);if(n.length>2&&q.indexOf(n)>=0&&(!best||n.length>best.n))best={c:c,n:n.length}});
 return best?{c:best.c,src:'texte'}:null}
var last='',busy=false,tm=null;
function pressed(){var b=document.querySelector('#cities button[aria-pressed=true]');if(b)b.setAttribute('aria-pressed','true')} // relance « Où dormir »
function redraw(){var e=document.getElementById('eat');if(e){e.innerHTML='';if(typeof renderEat==='function'){try{renderEat()}catch(z){}}}pressed()}
function groupes(box){var out=[];[].forEach.call(box.querySelectorAll('h3'),function(h){if(h.closest('.itaz'))return;var g=[h],p=h.parentNode;
  if(p.id==='eat'||(p.parentNode&&p.parentNode.id==='eat'&&p.tagName==='DIV'&&!p.classList.contains('rsem'))){out.push({t:h.textContent.trim(),els:[p.id==='eat'?h:p]});return}
  var s=h.nextElementSibling;while(s&&s.tagName!=='H3'){g.push(s);s=s.nextElementSibling}out.push({t:h.textContent.trim(),els:g})});return out}
var again=false;function apply(){if(window.itaVAD)return; /* 22/12/2026 : listes et « ÉLARGIR » gérés par adresses.js */if(busy)return;busy=true;again=false;try{
 var z=zone(),key=z?metro()+'|'+z.c+'|'+z.src:'';if(key!==last){last=key;if(window.itaLarge){window.itaLarge=false;if(z&&z.src==='ou'||!z){redraw();again=true}}}
 var t=TX[lg()],wide=!!window.itaLarge;
 ['eat','dodo'].forEach(function(id){var box=document.getElementById(id);if(!box)return;
  [].forEach.call(box.querySelectorAll('.itaz'),function(b){b.remove()});
  var gs=groupes(box);gs.forEach(function(g){g.els.forEach(function(el){el.style.display=''})});
  if(!z||!gs.length)return;var v=nom(z.c),vn=N(v);
  var sec=box.closest('section');var vide=id==='dodo'&&sec&&sec.querySelector('#dodo')&&document.getElementById('dormir')&&document.getElementById('dormir').itaVide===z.c;
  // filtre par le texte : seulement la ville cherchée (sauf si élargi)
  if(z.src==='texte'&&!wide){var has=gs.some(function(g){return N(g.t)===vn});if(has)gs.forEach(function(g){if(N(g.t)!==vn)g.els.forEach(function(el){el.style.display='none'})});else vide=true}
  var bar=document.createElement('p');bar.className='itaz';
  bar.innerHTML=vide&&!wide?X(t[4].replace('{v}',v)):X((wide?t[2]:t[0]).replace('{v}',v))+' <button type="button">'+X(wide?t[3].replace('{v}',v):t[1])+'</button>';
  if(vide&&!wide&&z.src==='texte')bar.innerHTML=X(t[4].replace('{v}',v));
  var at=box.querySelector('.rsem .rst');if(at)at.parentNode.insertBefore(bar,at.nextSibling);else box.insertBefore(bar,box.firstChild);
  var bt=bar.querySelector('button');if(bt)bt.onclick=function(){window.itaLarge=!window.itaLarge;if(z.src==='ou')redraw();setTimeout(apply,250);
   setTimeout(function(){var s=box.closest('section');if(s)s.scrollIntoView({behavior:'smooth',block:'start'})},120)}});
}catch(e){console.warn('filtre_lieux',e)}finally{setTimeout(function(){busy=false;if(again)setTimeout(apply,250)},0)}}

// Nom de ville tapé dans la recherche (Christophe, 21/12/2026) : après une courte pause, la ville passe dans « Où ? »
// et disparaît du texte. Les autres critères (Quand ?, type…) s'appliquent alors normalement, et les listes restent courtes.
var EXCL={' centre ':1,' forest ':1,' est ':1,' ouest ':1};
var HT={fr:'📍 {v} choisi dans « Où ? »',en:'📍 {v} selected in “Where?”',nl:'📍 {v} gekozen bij “Waar?”',de:'📍 {v} bei „Wo?“ gewählt',es:'📍 {v} elegido en «¿Dónde?»'};
function strip(o,name){var nc=[],ix=[];for(var i=0;i<o.length;i++){var b=o[i].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(b==='œ')b='oe';if(b==='æ')b='ae';
  b=b.replace(/[^a-z0-9]/g,' ');for(var j=0;j<b.length;j++){nc.push(b[j]);ix.push(i)}}
 var ns=' '+nc.join('')+' ',t=N(name),k=ns.indexOf(t);if(k<0)return null;
 var a=ix[k]||0,e=(ix[k+t.length-2]||o.length-1)+1;var before=o.slice(0,a).replace(/(^|\s)(à|a|au|in|en|dans|de|du|d'|d’|te|nach|im|op|van|of)\s*$/i,' '),after=o.slice(e);
 return (before+' '+after).replace(/\s+/g,' ').trim()}
var tq=null;
function bascule(){var fv=document.getElementById('fv'),fq=document.getElementById('fq');if(!fv||!fq||fv.value)return;var q=N(fq.value);if(q.length<4)return;
 var C=communes(),best=null;Object.keys(C).forEach(function(c){var n=N(C[c][0]);if(n.length>4&&!EXCL[n]&&q.indexOf(n)>=0&&(!best||n.length>best.n.length))best={c:c,n:n}});if(!best)return;
 if(![].some.call(fv.options,function(o){return o.value===best.c}))return;
 var rest=strip(fq.value,C[best.c][0]);if(rest===null)return;
 fv.value=best.c;fv.dispatchEvent(new Event('change',{bubbles:true}));fq.value=rest;fq.dispatchEvent(new Event('input',{bubbles:true}));
 var h=document.getElementById('itaOuH');if(!h){h=document.createElement('p');h.id='itaOuH';h.style.cssText='margin:6px 0 0;font-size:13px;opacity:.9';fv.parentNode.appendChild(h)}
 h.textContent=HT[lg()].replace('{v}',nom(best.c));clearTimeout(h.tm);h.tm=setTimeout(function(){h.textContent=''},6000)}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='fq'){clearTimeout(tq);tq=setTimeout(bascule,700)}});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id==='fq'){clearTimeout(tq);bascule()}},true);
function soon(){clearTimeout(tm);tm=setTimeout(apply,80)}
function hook(){var e=document.getElementById('eat'),fv=document.getElementById('fv'),fq=document.getElementById('fq');if(!e||!fv||!fq)return false;
 var st=document.createElement('style');st.textContent='.itaz{margin:0 0 12px!important;font-size:14px;column-span:all}.itaz button{margin-left:6px;font:inherit;font-size:13px;padding:4px 12px;border-radius:16px;border:1px solid currentColor;background:none;color:inherit;cursor:pointer}';document.head.appendChild(st);
 fv.addEventListener('change',soon);fq.addEventListener('input',soon);
 var mo=new MutationObserver(function(){if(!busy)soon()});['eat','dodo'].forEach(function(id){var b=document.getElementById(id);if(b)mo.observe(b,{childList:true,subtree:true})});
 var d=document.getElementById('dodo');if(!d){var n=0,iv=setInterval(function(){var b=document.getElementById('dodo');if(b){mo.observe(b,{childList:true,subtree:true});clearInterval(iv);soon()}else if(++n>40)clearInterval(iv)},250)}
 var ms=document.getElementById('mets');if(ms)new MutationObserver(soon).observe(ms,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 soon();return true}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>60)clearInterval(iv)},250)}
})();
