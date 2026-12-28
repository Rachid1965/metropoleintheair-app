/* Recherche sur téléphone : le clavier se ferme pour laisser voir les résultats.
   1) touche « Rechercher » du clavier ; 2) bouton « Voir les résultats » ; 3) dès qu'on fait glisser la page.
   Guide (#fq → #res), chargé par compteur.js ; applis des communes (#q → #qHint), copie recherche.js. */
(function(){
if(window.itaRCH)return;window.itaRCH=1;
var MAP={fq:'res',q:'qHint'},TX={fr:'Voir les résultats',en:'Show results',nl:'Resultaten bekijken',de:'Ergebnisse ansehen',es:'Ver los resultados'};
var touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches,st=0;
function isF(x){return x&&x.tagName==='INPUT'&&MAP[x.id]&&document.getElementById(MAP[x.id])}
function lg(x){var q='';try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||''}catch(e){}
 var h=document.documentElement.lang;if(x.id==='q')q=h||q;q=String(q||h||'fr').slice(0,2);return TX[q]?q:'fr'}
function see(x){x.blur();if(x.value.trim().length<2)return;
 setTimeout(function(){var r=document.getElementById(MAP[x.id]);if(r)window.scrollTo({top:Math.max(0,r.getBoundingClientRect().top+window.pageYOffset-90),behavior:'smooth'})},300)}
function btn(x){if(!touch)return;var id='rch-'+x.id,b=document.getElementById(id);
 if(!b){b=document.createElement('button');b.type='button';b.id=id;
  b.style.cssText='display:none;width:100%;min-height:46px;margin:8px 0 2px;border:0;border-radius:10px;background:#e9c46a;color:#0b1d3a;font:700 16px/1.2 system-ui,-apple-system,sans-serif;cursor:pointer';
  b.setAttribute('translate','no');b.addEventListener('click',function(){see(x)});
  var w=x.id==='q'?x.parentNode:x;w.parentNode.insertBefore(b,w.nextSibling)}
 b.textContent=TX[lg(x)]+' ↓';b.style.display=x.value.trim().length>=2?'block':'none'}
document.addEventListener('focusin',function(e){if(isF(e.target)){st=Date.now();btn(e.target)}});
document.addEventListener('input',function(e){if(isF(e.target))btn(e.target)});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&isF(e.target)){e.preventDefault();see(e.target)}});
document.addEventListener('touchmove',function(e){var a=document.activeElement;if(isF(a)&&e.target!==a&&Date.now()-st>600)a.blur()},{passive:true});
})();
