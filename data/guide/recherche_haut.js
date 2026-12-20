/* Recherche en haut du guide (demandes de Christophe, 20/12/2026) : le titre MetropoleInTheAir et les lignes de présentation
   (sous-titre, ligne du numéro) sont masqués, et la rubrique « Je cherche une sortie » (#recherche) est placée juste après
   les tuiles des métropoles ; le menu « Toute la métropole » (doublon du champ « Où ? ») est masqué et sa phrase passe sous « Où ? ».
   Chargé par compteur.js : site ET appli. */
(function(){
if(window.itaHQ)return;window.itaHQ=1;
function go(){var h=document.querySelector('header.top h1'),mets=document.getElementById('mets'),r=document.getElementById('recherche');
 if(!h||!mets||!r)return false;
 h.style.display='none';['sub','dt'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none'});
 var old=document.getElementById('hq');if(old&&old.form)old.form.remove();
 if(r.previousElementSibling!==mets){
  var st=document.createElement('style');st.textContent='header.top #recherche{margin:16px 0 8px;padding:0;max-width:none}header.top #recherche>.sr{margin:0}';document.head.appendChild(st);
  mets.parentNode.insertBefore(r,mets.nextSibling)}
 // menu « Toute la métropole » (créé par allege.js) : doublon du champ « Où ? » de la recherche -> masqué ;
 // la phrase sur le choix de la ville passe sous le champ « Où ? »
 if(!document.getElementById('itaHQs')){var s2=document.createElement('style');s2.id='itaHQs';s2.textContent='header.top .algs{display:none!important}#recherche .geo{margin:6px 0 2px;font-size:13px;opacity:.85}';document.head.appendChild(s2)}
 var g=document.querySelector('header.top .geo'),f=r.querySelector('.f');if(g&&f)f.parentNode.insertBefore(g,f.nextSibling);
 return true}
if(!go()){var n=0,iv=setInterval(function(){if(go()||++n>60)clearInterval(iv)},250)}
})();
