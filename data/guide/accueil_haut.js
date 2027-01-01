/* Haut de l'accueil remonté (demande de Christophe, 25/12/2026) : les 5 drapeaux sur une seule ligne en haut, en-tête resserré,
   « Choisissez votre ville » juste au-dessus des métropoles, visible dès l'ouverture. Accueil du site et de l'appli seulement. Chargé par coeur.js.
   Pour annuler : retirer la ligne accueil_haut.js de coeur.js. */
(function(){
if(window.itaAH)return;window.itaAH=1;
var TX={fr:['Choisissez votre ville','Votre langue','Les villes de la métropole de Lille'],en:['Choose your city','Your language','Towns in the Lille metropolis'],nl:['Kies uw stad','Uw taal','De steden van de metropool Rijsel'],de:['Wählen Sie Ihre Stadt','Ihre Sprache','Die Städte der Metropole Lille'],es:['Elija su ciudad','Su idioma','Las ciudades de la metrópolis de Lille']};
var NA={fr:'Gratuit · Sans inscription · Sélection indépendante · Mise à jour tous les jours · Sans pub',en:'Free · No sign-up · Independent selection · Updated every day · No ads',nl:'Gratis · Zonder registratie · Onafhankelijke selectie · Elke dag bijgewerkt · Zonder reclame',de:'Kostenlos · Ohne Anmeldung · Unabhängige Auswahl · Täglich aktualisiert · Ohne Werbung',es:'Gratis · Sin registro · Selección independiente · Actualizado cada día · Sin publicidad'};/* 1/01/2027, demande de Christophe : ligne « sans pub » sous la phrase d'accueil */
var CSS='.mita .hero.itaH .itaNoAd{margin:10px 0 0;font:700 clamp(13px,1.75vw,17px)/1.45 system-ui,sans-serif;letter-spacing:.06em;color:#f3d27a;text-shadow:0 0 6px rgba(233,196,106,.55);animation:itaGlow 2.6s ease-in-out infinite}'+
'@keyframes itaGlow{0%,100%{text-shadow:0 0 4px rgba(233,196,106,.35);color:#e9c46a}50%{text-shadow:0 0 10px rgba(255,220,130,.95),0 0 22px rgba(233,196,106,.6);color:#ffe7a3}}'+
'@media(prefers-reduced-motion:reduce){.mita .hero.itaH .itaNoAd{animation:none}}'+
'.mita .hero.itaH{padding:clamp(14px,2.2vw,26px) clamp(14px,4vw,44px) clamp(18px,3vw,36px)}'+
'.mita .hero.itaH .itaLg{margin:0 0 14px;padding:0;border:0;background:none;max-width:none}'+
'.mita .hero.itaH .itaLg .pf{flex-wrap:nowrap;justify-content:flex-end;margin:0;gap:8px}'+
'.mita .hero.itaH .itaLg .pf a span{white-space:nowrap;min-height:34px;box-sizing:border-box}.mita .hero.itaH .itaLg .pf a i{display:none;font-style:normal}'+
'.mita .hero.itaH .brand{flex-wrap:nowrap;gap:clamp(10px,2vw,20px)}.mita .hero.itaH .brand>div{min-width:0}.mita .hero.itaH .brand svg{width:clamp(46px,6vw,76px)}'+
'html .mita .hero.itaH h1.mt{font-size:clamp(20px,6.9vw,44px)!important}'+
'.mita .hero.itaH .tag{margin-top:6px;padding-top:6px;font-size:clamp(9px,1.3vw,13px);letter-spacing:clamp(.06em,.8vw,.24em)}'+
'.mita .hero.itaH .lead{font-size:clamp(16px,1.9vw,21px);margin:12px 0 0;max-width:none}'+
'.mita .hero.itaH .edx{margin-top:12px;display:flex;flex-direction:column}.mita .hero.itaH .edx .et{order:-2;font:600 clamp(21px,2.6vw,28px)/1.2 Gelasio,Georgia,serif;letter-spacing:0;text-transform:none;margin:0 0 4px}'+
'.mita .hero.itaH .edx .cptT{order:-1;margin-bottom:10px}.mita .hero.itaH .edx .cptT b{font-size:clamp(17px,2vw,22px)}'+
'@media(max-width:700px){.mita .hero.itaH .itaLg .pf{gap:6px}.mita .hero.itaH .itaLg .pf a{flex:1 1 0;min-width:0}.mita .hero.itaH .itaLg .pf a span{display:flex;justify-content:center;gap:5px;padding:6px 2px;font-size:clamp(11.5px,3.4vw,13px)}.mita .hero.itaH .itaLg .pf a b{display:none}.mita .hero.itaH .itaLg .pf a i{display:inline}}';
function go(){
 var e=document.querySelector('.mita .hero .edx');if(!e)return;var h=e.closest('.hero');if(h.classList.contains('itaH'))return;
 var f=h.querySelector('form.pick'),p=f&&f.querySelector('.pf'),on=p&&p.querySelector('a.on'),L=(on&&on.getAttribute('lang'))||'fr',t=TX[L]||TX.fr;
 var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);h.classList.add('itaH');
 var ld=h.querySelector('.lead');if(ld&&!h.querySelector('.itaNoAd')){var na=document.createElement('p');na.className='itaNoAd';na.textContent=NA[L]||NA.fr;ld.parentNode.insertBefore(na,ld.nextSibling)}
 /* New York ouverte le 26/12/2026 (accord de Christophe) : tuile ajoutée ici tant qu'elle n'est pas dans l'accueil de Squarespace */
 var nyG=e.querySelector('.eg'),nyB=nyG&&nyG.querySelector('a[href*="m=bruxelles"]');
 if(nyB&&!nyG.querySelector('a[href*="m=newyork"]')){var ny=nyB.cloneNode(true);ny.setAttribute('href',nyB.getAttribute('href').replace('m=bruxelles','m=newyork'));
  var nyQ=function(c,v){var x=ny.querySelector(c);if(x)x.textContent=v};nyQ('.fl','🗽');nyQ('.nm',L==='es'?'Nueva York':'New York');nyQ('.sb',{fr:'Manhattan, Brooklyn, Queens…',en:'Manhattan, Brooklyn, Queens…',nl:'Manhattan, Brooklyn, Queens…',de:'Manhattan, Brooklyn, Queens…',es:'Manhattan, Brooklyn, Queens…'}[L]);
  [].forEach.call(ny.querySelectorAll('.bt,.ct'),function(x){x.remove()});nyG.appendChild(ny)}
 /* Marseille, Nice, Barcelone, Madrid ouvertes le 27/12/2026 (accord de Christophe) : tuiles ajoutées comme New York */
 [['marseille','⚓',{fr:'Marseille',es:'Marsella'},'Marseille, Aix, Aubagne, Cassis…'],['nice','🌴',{fr:'Nice',de:'Nizza',es:'Niza'},'Nice, Antibes, Menton…'],['barcelone','🏖️',{fr:'Barcelone',en:'Barcelona',nl:'Barcelona',de:'Barcelona',es:'Barcelona'},'Eixample, Gràcia, Ciutat Vella…'],['madrid','🐻',{fr:'Madrid'},'Sol, Malasaña, Retiro, Salamanca…'],['gand','🏰',{fr:'Gand',en:'Ghent',nl:'Gent',de:'Gent',es:'Gante'},'Graslei, Gravensteen, Patershol…'],['anvers','💎',{fr:'Anvers',en:'Antwerp',nl:'Antwerpen',de:'Antwerpen',es:'Amberes'},'Grote Markt, MAS, KMSKA…']].forEach(function(z){
  if(!nyB||nyG.querySelector('a[href*="m='+z[0]+'"]'))return;var c=nyB.cloneNode(true);c.setAttribute('href',nyB.getAttribute('href').replace('m=bruxelles','m='+z[0]));
  var q=function(k,v){var x=c.querySelector(k);if(x)x.textContent=v};q('.fl',z[1]);q('.nm',z[2][L]||z[2].fr);q('.sb',z[3]);[].forEach.call(c.querySelectorAll('.bt,.ct'),function(x){x.remove()});nyG.appendChild(c)});
 var et=e.querySelector('.et');if(et)et.textContent='✦ '+t[0];
 if(!p)return;
 var lb=p.previousElementSibling;if(lb&&lb.classList.contains('pl'))lb.remove();
 [].forEach.call(p.querySelectorAll('a[lang]'),function(a){var sp=a.querySelector('span'),n=sp.textContent.trim(),g=sp.querySelector('svg');sp.textContent='';if(g)sp.appendChild(g);
  var b=document.createElement('b'),i=document.createElement('i');b.style.fontWeight='inherit';b.textContent=n;i.textContent=a.getAttribute('lang').toUpperCase();i.setAttribute('aria-hidden','true');sp.appendChild(b);sp.appendChild(i);
  a.setAttribute('aria-label',n);if(a===on)a.setAttribute('aria-current','true')});
 var w=document.createElement('div');w.className='pick itaLg notranslate';w.setAttribute('translate','no');w.setAttribute('role','group');w.setAttribute('aria-label',t[1]);w.appendChild(p);h.insertBefore(w,h.firstChild);
 /* 25/12/2026, accord de Christophe : menu « Votre métropole » retiré (les tuiles du haut font ce choix) */
 f.remove();
 /* bloc du bas : seulement les villes de la métropole de Lille ; « Et aussi » (métropoles déjà en haut) retiré */
 var m=h.closest('.mita'),c=m&&[].filter.call(m.querySelectorAll('.cities'),function(x){return x.querySelector('a[href*="?c="],a[href*="&c="]')})[0];if(!c)return;
 var n=c.previousElementSibling;if(n&&n.matches('.note')){var h2=n.previousElementSibling;if(h2&&h2.matches('h2')){var g2=h2.querySelector('span');h2.textContent='';if(g2)h2.appendChild(g2);h2.appendChild(document.createTextNode(' '+t[2]));n.remove()}}
 var d=c.nextElementSibling,k=d&&d.nextElementSibling;if(d&&d.matches('.note')&&k&&k.matches('.cities')&&!k.querySelector('a[href*="?c="],a[href*="&c="]')){d.remove();k.remove()}}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
