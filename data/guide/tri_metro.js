/* Métropoles par ordre alphabétique (demande de Christophe, 22/12/2026) : tuiles du guide, « Nos éditions » de l'accueil, menus de choix.
   Tri sur le nom affiché dans la langue de la page, sans « Métropole de » ; les éditions à venir (« Bientôt ») restent après, triées aussi.
   Une nouvelle édition se range toute seule. Chargé par coeur.js (guide, accueil du site et de l'appli). */
(function(){
if(window.itaTRI)return;window.itaTRI=1;
function nom(s){return String(s||'').replace(/[\s\u00a0]+/g,' ').trim().replace(/^(m[ée]tropole|metropool|metr[óo]polis|m[ée]tropole)\s+(de la |de l['’]|d['’]|de |du |von )?/i,'').replace(/^(greater|grand)\s+/i,'')}
var cmp=function(a,b){return a.s-b.s||a.n.localeCompare(b.n,'fr',{sensitivity:'base'})};
function range(p,el,cle){if(el.length<2)return;var o=el.map(function(x){return {x:x,n:nom(cle(x)),s:x.classList.contains('itaSoon')?1:0}}).sort(cmp);
 if(o.every(function(z,i){return z.x===el[i]}))return;
 var fin=el[el.length-1].nextSibling,f=document.createDocumentFragment();o.forEach(function(z){f.appendChild(z.x)});p.insertBefore(f,fin&&fin.parentNode===p?fin:null)}
function enf(p,q){return [].filter.call(p.children,function(x){return x.matches(q)})}
function tout(){
 [].forEach.call(document.querySelectorAll('#mets .eg:not(.sx),.edx .eg:not(.sx)'),function(g){
  range(g,enf(g,'button[data-m],a[href*="m="],button.itaSoon'),function(x){var n=x.querySelector('.nm');return n?n.textContent:x.dataset.n||x.textContent})});
 [].forEach.call(document.querySelectorAll('select[name=m]'),function(s){var v=s.value;range(s,enf(s,'option'),function(x){return x.textContent});if(s.value!==v)s.value=v});
 [].forEach.call(document.querySelectorAll('.cities'),function(c){var l=enf(c,'a[href*="m="]');if(l.length)range(c,l,function(x){return x.textContent})})}
var t=0;function go(){tout();new MutationObserver(function(){clearTimeout(t);t=setTimeout(tout,40)}).observe(document.getElementById('mets')||document.body,{childList:true,subtree:true})}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
