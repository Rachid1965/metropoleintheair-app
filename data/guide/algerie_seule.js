/* 31/12/2026 (Christophe : « une édition Algérie, plus de France, plus d'International ») : quand l'édition Algérie est affichée,
   l'accueil ne montre que l'Algérie : pas de bouton France / International, pas d'« Autres métropoles », pas du compteur
   « dans nos 17 métropoles », pas de la carte « La nuit » (aucune soirée en Algérie). familles.js range l'Algérie à part (famille « dz »).
   Chargé par coeur.js. Pour annuler : retirer la ligne algerie_seule.js de coeur.js. */
(function(){
if(window.itaDZ)return;window.itaDZ=1;
var st=document.createElement('style');
st.textContent='html.itaDZ #itaFam,html.itaDZ #metH,html.itaDZ #mets .cptT,html.itaDZ #acc2N,html.itaDZ #odr-app,html.itaDZ #recherche #cnt,html.itaDZ #recherche .itaDZno{display:none!important}html.itaDZ #manger.sec.alg>h2 button[data-dzs]::before{content:attr(data-dzs)!important}';
document.head.appendChild(st);
function cur(){var b=document.querySelector('#mets .eg button[data-m][aria-pressed=true]');if(b)return b.dataset.m;
 try{return new URLSearchParams(location.search).get('m')||''}catch(e){return ''}}

/* 31/12/2026, 9 h 54 (maquette de Christophe) : accueil Algérie allégé : pas de bouton « Où dormir » en haut, titre « Recherche »,
   case de recherche sans exemple, pas de « Sans barrière de langue », pas de ligne « 0 événements ce jour-là… »,
   « Où manger » : « Des tables choisies » sans « quartier par quartier ». Tout revient tel quel hors de l'Algérie. */
var RQ={fr:'Recherche',en:'Search',nl:'Zoeken',de:'Suche',es:'Búsqueda'},
    MG={fr:'Des tables choisies',en:'Selected restaurants',nl:'Gekozen restaurants',de:'Ausgewählte Restaurants',es:'Restaurantes elegidos'};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||''}catch(e){}q=String(q||'fr').slice(0,2);return RQ[q]?q:'fr'}
function dz(on){var l=lg();
 var h=document.querySelector('#recherche h2');if(h){var tn=null;for(var i=0;i<h.childNodes.length;i++){var n=h.childNodes[i];if(n.nodeType===3&&n.nodeValue.trim()){tn=n;break}}
  if(tn){if(on){var v=' '+RQ[l];if(tn.nodeValue!==v){if(!h.dataset.dzO||h.dataset.dzL!==l){if(tn.nodeValue.trim()!==RQ[l])h.dataset.dzO=tn.nodeValue}h.dataset.dzL=l;tn.nodeValue=v}}
   else if(h.dataset.dzO){tn.nodeValue=h.dataset.dzO;delete h.dataset.dzO}}}
 var f=document.getElementById('fq');if(f){if(on){if(f.placeholder){f.dataset.dzP=f.placeholder;f.placeholder=''}}else if(f.dataset.dzP&&!f.placeholder){f.placeholder=f.dataset.dzP;delete f.dataset.dzP}}
 var c=document.getElementById('fll');if(c){var lb=c.closest('label');if(lb&&lb.classList.contains('itaDZno')!==on)lb.classList.toggle('itaDZno',on)}
 var bt=document.querySelector('#manger h2 button');if(bt&&bt.getAttribute('data-dzs')!==MG[l])bt.setAttribute('data-dzs',MG[l]);
}
function run(){var m=cur(),on=m==='algerie';try{dz(on)}catch(e){}if(document.documentElement.classList.contains('itaDZ')!==on)document.documentElement.classList.toggle('itaDZ',on);/* nom du haut : AlgérieInTheAir (Christophe, 31/12, 9 h) */var b=document.querySelector('#logo-app b');if(b){var t=m==='algerie'?'Algérie':'Metropole';if(b.textContent!==t)b.textContent=t}var dt=m==='algerie'?"AlgérieInTheAir – l'air du temps en Algérie":null;if(dt&&document.title!==dt){window.itaT0=window.itaT0||document.title;document.title=dt}else if(!dt&&window.itaT0&&document.title!==window.itaT0)document.title=window.itaT0}
run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true});new MutationObserver(run).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
setInterval(run,1500);
})();
