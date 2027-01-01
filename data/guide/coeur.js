/* Contenu de l'ancien compteur.js (22/12/2026) : compteur et chargement des petits programmes du guide. Chargé par compteur.js. */
/* Compteur de rendez-vous à venir : total au-dessus du choix de la métropole et nombre par métropole.
   Chargé par guide-data.js (guide du site et de l'appli) et par accueil.html. Chiffres : _compteurs.json (tools/compteurs.py). */
(function(){
if(window.itaCPT)return;window.itaCPT=1;
/* masque tout de suite l'ancien haut de page (évite qu'il apparaisse avant la mise en place par recherche_haut.js) */
(function(){if(document.getElementById('itaEarly'))return;var s=document.createElement('style');s.id='itaEarly';s.textContent='header.top .mk,header.top h1,header.top #sub,header.top #dt,header.top .algs,#temps-forts,#q1,#q2,#frl,#cities{display:none!important}html:not(.ita-ok) #recherche,html:not(.ita-ok) #pour-vous,html:not(.ita-ok) #prefb,html:not(.ita-ok) header.top .geo,html:not(.ita-ok) section.sec,html:not(.ita-ok) footer{display:none!important}html:not(.ita-ok),html:not(.ita-ok) body,html:not(.ita-ok) .mita{background:#0b1d3a!important}html:not(.ita-ok) header.top .w{visibility:hidden}';(document.head||document.documentElement).appendChild(s);var G=(/^app\./.test(location.hostname)&&/^\/(index\.html|algerie\/)?$/.test(location.pathname))||/^\/metropoleintheair/.test(location.pathname);if(!G)document.documentElement.classList.add('ita-ok');setTimeout(function(){document.documentElement.classList.add('ita-ok')},5000)})();
/* 22/12/2026 : adresse renouvelée toutes les 2 minutes, pour qu'un changement se voie tout de suite malgré le cache de 10 min de GitHub Pages */
var NT='?t='+Math.floor(Date.now()/12e4);
var B=/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/';
function lg(){var q=null;try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')}catch(e){}
 q=String(q||navigator.language||'fr').slice(0,2);return TX[q]?q:'fr'}
var TX={fr:['événements à venir','dans nos {n} métropoles','fr-FR','événements'],en:['upcoming events','across our {n} cities','en-GB','events'],
 nl:['komende activiteiten','in onze {n} steden','nl-BE','activiteiten'],de:['kommende Termine','in unseren {n} Metropolen','de-DE','Termine'],es:['próximos eventos','en nuestras {n} metrópolis','es-ES','eventos']};
var J=null;
/* recherche sur téléphone : ferme le clavier (recherche.js) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/recherche.js'+NT;s.async=true;document.head.appendChild(s)})();
/* recherche dans toute la base : temps forts, restaurants, hôtels, lieux (recherche_tout.js) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/recherche_tout.js'+NT;s.async=true;document.head.appendChild(s)})();
/* « Où manger » et « Où dormir » suivent la ville cherchée, avec un bouton pour élargir (filtre_lieux.js, 21/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/filtre_lieux.js'+NT;s.async=true;document.head.appendChild(s)})();
/* « Où manger » et « Où dormir » : autour de moi, par quartier, ÉLARGIR (adresses.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/adresses.js'+NT;s.async=true;document.head.appendChild(s)})();
/* agenda : un menu déroulant par jour (jours.js, 21/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/jours.js'+NT;s.async=true;document.head.appendChild(s)})();
/* prochains passages Londres, Bruxelles et New York (transports.js, 27/12/2026) : les villes ouvertes au public sont dans PUB (transports.js) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/transports.js'+NT;s.async=true;document.head.appendChild(s)})();
/* « Autour de moi » : toutes les catégories (autour.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/autour.js'+NT;s.async=true;document.head.appendChild(s)})();
/* longues listes rangées en cartes déroulantes, par quartier, type ou moment (reduit.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/reduit.js'+NT;s.async=true;document.head.appendChild(s)})();
/* bas du guide : fond bleu nuit et rubriques en cartes (bas.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/bas.js'+NT;s.async=true;document.head.appendChild(s)})();
/* métropoles par ordre alphabétique : guide, accueil du site et de l'appli (tri_metro.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/tri_metro.js'+NT;s.async=true;document.head.appendChild(s)})();
/* « en continu » déjà terminé à la date choisie : retiré de la recherche par jour (fin_en_cours.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/fin_en_cours.js'+NT;s.async=true;document.head.appendChild(s)})();
/* événements de plusieurs jours, affichés chaque jour où ils sont en cours (duree.js) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/duree.js'+NT;s.async=true;document.head.appendChild(s)})();
/* plan des sorties : noms des quartiers sans chevauchement, carte bien centrée (plan_noms.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/plan_noms.js'+NT;s.async=true;document.head.appendChild(s)})();
/* nouvelle présentation de l'accueil, ouverte au public le 25/12/2026 (Christophe) : La nuit (teaser), onglets, Mes envies en 3 étapes (accueil2.js, 25/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/accueil2.js'+NT;s.async=true;document.head.appendChild(s)})();
/* deux applis, France et International : choix à la première ouverture, bouton France / International, villes de l'appli choisie (familles.js, 25/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/familles.js'+NT;s.async=true;document.head.appendChild(s)})();
/* édition Algérie seule : sans France / International ni autres métropoles (algerie_seule.js, 31/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/algerie_seule.js'+NT;s.async=true;document.head.appendChild(s)})();
/* accueil plus compact : moins de vide, cartes du bas plus basses (compact.js, 26/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/compact.js'+NT;s.async=true;document.head.appendChild(s)})();
/* accueil du site et de l'appli : 5 drapeaux sur une ligne, « Choisissez votre ville » dès l'ouverture (accueil_haut.js, 25/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/accueil_haut.js'+NT;s.async=true;document.head.appendChild(s)})();
/* 30/12/2026 (Christophe : « je ne vois toujours pas Gand et Anvers sur l'appli ») : une ville vient d'ouvrir mais l'appareil a gardé l'ancienne liste en mémoire :
   les données du guide sont rechargées, puis la page une seule fois */
(function(){try{var G=window.ITA_G&&window.ITA_G.DS;if(!G||sessionStorage.getItem('ita-maj'))return;
 fetch(B+'data/guide/_compteurs.json'+NT,{cache:'no-store'}).then(function(r){return r.json()}).then(function(c){
  var v=Object.keys(c.metropoles||{}).some(function(k){var m=G[k]&&G[k].meta;return m&&m.from&&new Date(m.from)>new Date()});if(!v)return;
  sessionStorage.setItem('ita-maj','1');
  var vide=window.caches?caches.open('ita-data').then(function(o){return o.keys().then(function(l){return Promise.all(l.filter(function(q){return /guide-data/.test(q.url)}).map(function(q){return o.delete(q)}))})}):Promise.resolve();
  return vide.catch(function(){}).then(function(){return Promise.all(['','-fr','-en','-nl','-de','-es'].filter(function(x){return !x||x==='-'+lg()}).map(function(x){return fetch(B+'data/guide/guide-data'+x+'.js',{cache:'reload'}).then(function(r){return r.text()})}))}).then(function(){location.reload()})
 }).catch(function(){})}catch(e){}})();
/* annonce Gand et Anvers retirée le 31/12/2026 (Christophe) */
/* vœux 2027, jusqu'au dimanche 3/01/2027 inclus (voeux.js, 1/01/2027) */
(function(){if(new Date()>=new Date('2027-01-04T00:00:00+01:00'))return;var s=document.createElement('script');s.src=B+'data/guide/voeux.js'+NT;s.async=true;document.head.appendChild(s)})();
/* bas de page allégé : sources et mentions dans une fenêtre (pied_popup.js, 27/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/pied_popup.js'+NT;s.async=true;document.head.appendChild(s)})();
/* comptage anonyme des clics vers les billetteries, par ville et par site (billets.js, 27/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/billets.js'+NT;s.async=true;document.head.appendChild(s)})();
/* « Mentions légales » dans la langue affichée (langue_liens.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/langue_liens.js'+NT;s.async=true;document.head.appendChild(s)})();
/* mention de droits en bas de page (droits.js, 22/12/2026) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/droits.js'+NT;s.async=true;document.head.appendChild(s)})();
/* accessibilité : contrastes, repères, bouton Aa, déclaration (a11y.js, 26/12/2026) */
(function(){if(!window.ITA_A11Y)window.ITA_A11Y={app:'metropole',nom:'MetropoleInTheAir'};var s=document.createElement('script');s.src=B+'data/a11y/a11y.js'+NT;s.async=true;document.head.appendChild(s)})();
/* rubrique « Sport et loisirs » du guide (data/sport/sport.js) : pages du guide seulement, métropoles qui ont des données */
(function(){var G=(/^app\./.test(location.hostname)&&/^\/(index\.html)?$/.test(location.pathname))||/^\/metropoleintheair/.test(location.pathname);if(!G)return;var s=document.createElement('script');s.src='https://app.metropoleintheair.com/data/sport/sport.js?v=9';var t=document.createElement('script');t.src='https://app.metropoleintheair.com/data/guide/contacts.js?v=1';t.async=true;document.head.appendChild(t);s.async=true;document.head.appendChild(s)})();
/* recherche par mot en haut du guide, à la place du titre (recherche_haut.js) */
(function(){var s=document.createElement('script');s.src=B+'data/guide/recherche_haut.js'+NT;s.async=true;document.head.appendChild(s)})();
function put(){if(!J)return;var L=lg(),t=TX[L],F=function(n){return n.toLocaleString(t[2],{useGrouping:'always'})};
 document.querySelectorAll('#mets .eg,.edx .eg:not(.sx)').forEach(function(g){
  var w=g.parentNode;
  var d=w.querySelector('.cptT');if(!d){d=document.createElement('div');d.className='cptT';d.setAttribute('translate','no');w.insertBefore(d,w.firstChild)}
   var h='<b>'+F(J.total)+'</b> '+t[0]+' <i>'+t[1].replace('{n}',Object.keys(J.metropoles).length)+'</i>';if(d.innerHTML!==h)d.innerHTML=h;
  g.querySelectorAll('button[data-m],a[href]').forEach(function(x){
   var m=x.getAttribute('data-m')||((x.getAttribute('href')||'').match(/[?&]m=([a-z]+)/)||[])[1],n=J.metropoles[m]||(J.apercu||{})[m];if(!n)return; /* apercu : édition pas encore ouverte, sa tuile n'existe qu'avec le lien d'aperçu */
   var s=x.querySelector('.cptN');if(!s){s=document.createElement('span');s.className='cptN';x.appendChild(s)}var v=F(n)+' '+t[3];if(s.textContent!==v)s.textContent=v})})}
function css(){var s=document.createElement('style');s.textContent=
 '#mets>span{display:none!important}.cptT{font:15px/1.4 system-ui,-apple-system,sans-serif;color:#f5ecd6;margin:0 0 14px}.cptT b{font:700 30px/1.1 Georgia,serif;color:#e9c46a;margin-right:4px;font-variant-numeric:tabular-nums}.cptT i{font-style:normal;opacity:.8}'+
 '.eg .cptN,.mets .eg span.cptN{display:block;margin-top:6px;font:700 12.5px/1.2 system-ui,-apple-system,sans-serif;color:#e9c46a;opacity:1}'+
 '@media(max-width:700px){header.top .lgsw{float:none;justify-content:flex-end;margin:0 0 8px}.cptT{font-size:clamp(10.5px,3.4vw,14px);white-space:nowrap;margin-bottom:10px}.cptT b{font-size:clamp(18px,5.8vw,26px);margin-right:2px}.eg .cptN,.mets .eg span.cptN{font-size:10.5px}}'+
 /* téléphone (22/12/2026) : textes et boutons plus coupés, marges réduites sur le site, fenêtre de bienvenue affichée seulement après la réponse au bandeau cookies */
 '@media(max-width:700px){.mita .cptT{white-space:normal!important;text-wrap:balance}html #recherche .qk{display:flex!important;flex-wrap:wrap;justify-content:center}html #recherche .qk button{white-space:nowrap;padding:0 10px!important}html #recherche #fq{box-sizing:border-box;max-width:100%}.sqs-code-container .mita header.top .w{padding-left:12px;padding-right:12px}.sqs-code-container #recherche .sr{padding-left:10px;padding-right:10px}}'+
 '.mita .ob p,#ob p{color:#f5ecd6}';document.head.appendChild(s);
 var k=document.createElement('style');k.textContent='@media(max-width:700px){body:has(.gdpr-cookie-banner) #ob{display:none!important}body:has(.gdpr-cookie-banner){overflow:auto!important}}';document.head.appendChild(k)}
/* les derniers chiffres connus sont gardés sur l'appareil : le compteur s'affiche tout de suite, puis se met à jour */
function go(){css();try{var c=JSON.parse(localStorage.getItem('ita-cpt')||'null');if(c&&c.total){J=c;put();setTimeout(put,300)}}catch(e){}
 fetch(B+'data/guide/_compteurs.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j||!j.total)return;J=j;try{localStorage.setItem('ita-cpt',JSON.stringify(j))}catch(e){}put();setTimeout(put,1500);setTimeout(put,5000)}).catch(function(){})}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
