/* 31/12/2026 (Christophe : « une édition Algérie, plus de France, plus d'International ») : quand l'édition Algérie est affichée,
   l'accueil ne montre que l'Algérie : pas de bouton France / International, pas d'« Autres métropoles », pas du compteur
   « dans nos 17 métropoles », pas de la carte « La nuit » (aucune soirée en Algérie). familles.js range l'Algérie à part (famille « dz »).
   Même chose pour Baltimore (Christophe, 31/12, 8 h 55 : édition spéciale de la ville, tourisme seulement). Chargé par coeur.js. Pour annuler : retirer la ligne algerie_seule.js de coeur.js. */
(function(){
if(window.itaDZ)return;window.itaDZ=1;
var st=document.createElement('style');
st.textContent='html.itaDZ #itaFam,html.itaDZ #metH,html.itaDZ #mets .cptT,html.itaDZ #acc2N{display:none!important}';
document.head.appendChild(st);
function cur(){var b=document.querySelector('#mets .eg button[data-m][aria-pressed=true]');if(b)return b.dataset.m;
 try{return new URLSearchParams(location.search).get('m')||''}catch(e){return ''}}
function run(){var m=cur(),on=m==='algerie'||m==='baltimore';if(document.documentElement.classList.contains('itaDZ')!==on)document.documentElement.classList.toggle('itaDZ',on);/* nom du haut : AlgérieInTheAir (Christophe, 31/12, 9 h) */var b=document.querySelector('#logo-app b');if(b){var t=m==='algerie'?'Algérie':'Metropole';if(b.textContent!==t)b.textContent=t}var dt=m==='algerie'?"AlgérieInTheAir – l'air du temps en Algérie":null;if(dt&&document.title!==dt){window.itaT0=window.itaT0||document.title;document.title=dt}else if(!dt&&window.itaT0&&document.title!==window.itaT0)document.title=window.itaT0}
run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true});new MutationObserver(run).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
setInterval(run,1500);
})();
