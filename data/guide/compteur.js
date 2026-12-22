/* Chargeur (22/12/2026) : ce fichier est appelé par le site, l'appli et guide-data.js, et reste 10 min en mémoire dans les navigateurs.
   Il ne fait que demander coeur.js avec une adresse renouvelée toutes les 2 minutes : un changement se voit donc tout de suite.
   NE PAS modifier ici : tout le code est dans coeur.js. */
(function(){
if(window.itaCHG)return;window.itaCHG=1;
/* masque tout de suite l'ancien haut de page */
(function(){if(document.getElementById('itaEarly'))return;var s=document.createElement('style');s.id='itaEarly';s.textContent='header.top .mk,header.top h1,header.top #sub,header.top #dt,header.top .algs,#temps-forts,#q1,#q2,#frl,#cities{display:none!important}html:not(.ita-ok) #recherche,html:not(.ita-ok) #pour-vous,html:not(.ita-ok) #prefb,html:not(.ita-ok) header.top .geo,html:not(.ita-ok) section.sec,html:not(.ita-ok) footer{display:none!important}html:not(.ita-ok),html:not(.ita-ok) body,html:not(.ita-ok) .mita{background:#0b1d3a!important}html:not(.ita-ok) header.top .w{visibility:hidden}';(document.head||document.documentElement).appendChild(s);var G=(/^app\./.test(location.hostname)&&/^\/(index\.html)?$/.test(location.pathname))||/^\/metropoleintheair/.test(location.pathname);if(!G)document.documentElement.classList.add('ita-ok');setTimeout(function(){document.documentElement.classList.add('ita-ok')},5000)})();
var s=document.createElement('script');s.src=(/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/')+'data/guide/coeur.js?t='+Math.floor(Date.now()/12e4);s.async=true;(document.head||document.documentElement).appendChild(s);
})();
