/* Classement Année › Mois › Jour pour toutes les applis de ville (30/12/2026, demande de Christophe :
   « pas de défilement d'événements mais un classement An, Mois, Jour », « le vérifier pour toutes les apps »).
   Chargé en fin de page, après le script de l'appli. Il remplace :
   - AGD (Agenda) et byType(liste, avec date) (Pour vous, Pas loin, mois de l'agenda) par des menus Année › Mois › Jour ;
   - la liste des expositions et les résultats de « Chercher » (regroupés dans la page) ;
   tout est fermé à l'arrivée ; ce qui est déjà commencé (expositions…) va dans « En cours ».
   « Pour vous » est fermé à l'arrivée. 5 langues. */
(function(){
if(window.__amj)return;window.__amj=1;
function lg(){try{return ['fr','en','nl','de','es'].indexOf(L)>=0?L:'fr'}catch(e){return 'fr'}}
function ev(){try{return EVS}catch(e){return []}}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var LOC={fr:'fr-FR',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES'};
var CUR={fr:'🖼️ En cours',en:'🖼️ On now',nl:'🖼️ Nu bezig',de:'🖼️ Laufend',es:'🖼️ En curso'};
function td(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function mlab(m){return cap(new Date(m+'-15T12:00:00').toLocaleDateString(LOC[lg()],{month:'long'}))}
function dlab(d){try{return fdate(d,true)}catch(e){return cap(new Date(d+'T12:00:00').toLocaleDateString(LOC[lg()],{weekday:'long',day:'numeric',month:'long'}))}}
function det(lab,n,inner,cls){return '<details class="day '+(cls||'')+'"><summary>'+lab+'<span class="c">'+n+'</span></summary><div class="in">'+inner+'</div></details>'}
if(!document.getElementById('amjCss')){var st=document.createElement('style');st.id='amjCss';st.textContent='details.day details.day{margin:6px 0}details.amjY>summary{font-weight:700}';document.head.appendChild(st)}
/* items : [{d,end,html}] ; leaf(liste du jour) -> html */
function tree(items,leaf){
 var t=td(),cur=[],Y={};
 items.forEach(function(x){if(x.end&&x.end>x.d&&x.d<=t){cur.push(x);return}var d=x.d<t?t:x.d,y=d.slice(0,4),m=d.slice(0,7);Y[y]=Y[y]||{};Y[y][m]=Y[y][m]||{};(Y[y][m][d]=Y[y][m][d]||[]).push(x)});
 var h=cur.length?det(esc(CUR[lg()]),cur.length,leaf(cur),'amjC'):'';
 Object.keys(Y).sort().forEach(function(y){var ny=0,hm='';Object.keys(Y[y]).sort().forEach(function(m){var nm=0,hd='';Object.keys(Y[y][m]).sort().forEach(function(d){var l=Y[y][m][d];nm+=l.length;hd+=det(esc(dlab(d)),l.length,leaf(l))});ny+=nm;hm+=det('📅 '+esc(mlab(m)),nm,hd)});h+=det('📆 '+y,ny,hm,'amjY')});
 return h}
var OB=window.byType,OA=window.AGD;
function cards(l,sd){var E=ev();return l.map(function(x){return card(x.e,E.indexOf(x.e),sd)}).join('')}
if(typeof OB==='function')window.byType=function(list,showDate){
 if(!showDate||!list||list.length<2)return OB(list,showDate);
 return tree(list.map(function(e){return {d:e.d,end:e.end,e:e}}),function(l){return l.length>6?OB(l.map(function(x){return x.e}),false):cards(l,false)})};
if(typeof OA==='function')window.AGD=function(keys,days){
 var list=[];keys.forEach(function(k){(days[k]||[]).forEach(function(e){list.push({d:k,e:e})})});
 return tree(list,function(l){return l.length>6?OB(l.map(function(x){return x.e}),false):cards(l,false)})};
/* listes de fiches déjà affichées (expositions, résultats de recherche) */
function regroup(el){
 if(!el)return;var cs=[].slice.call(el.children).filter(function(c){return c.classList&&c.classList.contains('card')});
 if(cs.length<2)return;var E=ev(),it=[];
 cs.forEach(function(c){var b=c.querySelector('[data-ics]'),e=b?E[+b.getAttribute('data-ics')]:null;if(e)it.push({d:e.d,end:e.end,html:c.outerHTML})});
 if(it.length!==cs.length)return;
 var h=tree(it,function(l){return l.map(function(x){return x.html}).join('')});
 el.dataset.amj='1';el.innerHTML=h}
function watch(id){var el=document.getElementById(id);if(!el)return;regroup(el);
 new MutationObserver(function(){var f=el.firstElementChild;if(f&&f.classList.contains('card'))regroup(el)}).observe(el,{childList:true})}
function init(){watch('ex');watch('qR');var pv=document.getElementById('pour-vous');if(pv)pv.open=false;
 try{if(typeof window.render==='function')window.render()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* 30/12/2026 (Christophe : « ne redescend pas totalement lorsqu'on la relance ») : à chaque ouverture ou relance, l'appli repart du haut */
(function(){if(window.__itaTop)return;window.__itaTop=1;try{history.scrollRestoration='manual'}catch(e){}
var top=function(){try{window.scrollTo(0,0)}catch(e){}},cache=0;
top();window.addEventListener('load',function(){top();setTimeout(top,300)});
window.addEventListener('pageshow',function(e){if(e.persisted)top()});
document.addEventListener('visibilitychange',function(){if(document.hidden)cache=Date.now();else if(cache&&Date.now()-cache>600000)top()});
})();

/* Bas de page : « Infos et mentions » sur la même ligne que « Accessibilité » (30/12/2026, demande de Christophe) */
(function(){if(window.__itaFtLigne)return;window.__itaFtLigne=1;
function go(){var b=document.getElementById('ftBtn'),a=document.getElementById('itaAaF');if(!b||!a||b.dataset.ligne)return;var l=a.parentNode,old=b.parentNode;b.dataset.ligne=1;
 var s=document.createElement('span');s.textContent=' · ';s.className='ftSep';l.insertBefore(s,l.firstChild);l.insertBefore(b,l.firstChild);
 if(old&&old!==l&&!old.textContent.trim())old.parentNode.removeChild(old);
 b.style.cssText+='display:inline;padding:0;margin:0';var f=b.closest('footer');if(f){f.style.paddingTop='5px';f.style.paddingBottom='6px';f.style.lineHeight='1.35'}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();setTimeout(go,800);})();
