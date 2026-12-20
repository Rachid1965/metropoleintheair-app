/* Compteur de rendez-vous à venir : total au-dessus du choix de la métropole et nombre par métropole.
   Chargé par guide-data.js (guide du site et de l'appli) et par accueil.html. Chiffres : _compteurs.json (tools/compteurs.py). */
(function(){
if(window.itaCPT)return;window.itaCPT=1;
var B=/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/';
function lg(){var q=null;try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')}catch(e){}
 q=String(q||navigator.language||'fr').slice(0,2);return TX[q]?q:'fr'}
var TX={fr:['rendez-vous à venir','dans nos {n} métropoles','fr-FR','rendez\u2011vous'],en:['upcoming events','across our {n} cities','en-GB','events'],
 nl:['komende activiteiten','in onze {n} steden','nl-BE','activiteiten'],de:['kommende Termine','in unseren {n} Metropolen','de-DE','Termine'],es:['próximos eventos','en nuestras {n} metrópolis','es-ES','eventos']};
var J=null;
/* guide allégé : aperçu avec ?apercu=1, gardé jusqu'à la fermeture de l'onglet (allege.js) */
(function(){var v=/[?&]apercu=1/.test(location.search);try{/* le guide réécrit l'adresse : on relit celle d'arrivée */v=v||/[?&]apercu=1/.test(performance.getEntriesByType('navigation')[0].name)}catch(e){}try{if(v)sessionStorage.setItem('ita-apercu','1');v=v||sessionStorage.getItem('ita-apercu')}catch(e){}
 if(!v)return;var s=document.createElement('script');s.src=B+'data/guide/allege.js';document.head.appendChild(s)})();
/* recherche sur téléphone : ferme le clavier (recherche.js) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/recherche.js';s.async=true;document.head.appendChild(s)})();
function put(){if(!J)return;var L=lg(),t=TX[L],F=function(n){return n.toLocaleString(t[2],{useGrouping:'always'})};
 document.querySelectorAll('#mets .eg,.edx .eg:not(.sx)').forEach(function(g){
  var w=g.parentNode;
  if(!w.querySelector('.cptT')){var d=document.createElement('div');d.className='cptT';d.setAttribute('translate','no');
   d.innerHTML='<b>'+F(J.total)+'</b> '+t[0]+' <i>'+t[1].replace('{n}',Object.keys(J.metropoles).length)+'</i>';w.insertBefore(d,w.firstChild)}
  g.querySelectorAll('button[data-m],a[href]').forEach(function(x){if(x.querySelector('.cptN'))return;
   var m=x.getAttribute('data-m')||((x.getAttribute('href')||'').match(/[?&]m=([a-z]+)/)||[])[1],n=J.metropoles[m];if(!n)return;
   var s=document.createElement('span');s.className='cptN';s.textContent=F(n)+' '+t[3];x.appendChild(s)})})}
function css(){var s=document.createElement('style');s.textContent=
 '.cptT{font:15px/1.4 system-ui,-apple-system,sans-serif;color:#f5ecd6;margin:0 0 14px}.cptT b{font:700 30px/1.1 Georgia,serif;color:#e9c46a;margin-right:4px;font-variant-numeric:tabular-nums}.cptT i{font-style:normal;opacity:.8}'+
 '.eg .cptN,.mets .eg span.cptN{display:block;margin-top:6px;font:700 12.5px/1.2 system-ui,-apple-system,sans-serif;color:#e9c46a;opacity:1}'+
 '@media(max-width:700px){.cptT{font-size:14px}.cptT b{font-size:26px}.eg .cptN,.mets .eg span.cptN{font-size:10.5px}}';document.head.appendChild(s)}
function go(){css();fetch(B+'data/guide/_compteurs.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j||!j.total)return;J=j;put();setTimeout(put,1500);setTimeout(put,5000)}).catch(function(){})}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
