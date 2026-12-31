/* Mesure d'audience Matomo (notre serveur, Roubaix), sans cookie : personnes et visites par appli. 31/12/2026.
   Appel : <script defer src="https://app.metropoleintheair.com/data/mesure.js" data-site="1"></script>, après le pied de page.
   Nos appareils (repère ita_nous) ne sont pas comptés ici. « Refuser » coupe Matomo et GoatCounter (skipgc) sur cet appareil. */
(function(){
var s=document.currentScript,site=s&&s.getAttribute('data-site');if(!site)return;
var B='https://mesure.metropoleintheair.com/',K='ita_mesure_non';
function lu(){try{return localStorage.getItem(K)==='1'}catch(e){return false}}
function ecrit(non){try{if(non){localStorage.setItem(K,'1');localStorage.setItem('skipgc','t')}else{localStorage.removeItem(K);localStorage.removeItem('skipgc')}return true}catch(e){return false}}
var nous=/(^|; )ita_nous=1/.test(document.cookie),lance=false,mode='navigateur';
try{if((window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())||navigator.standalone===true||['standalone','fullscreen','minimal-ui'].some(function(d){return matchMedia('(display-mode: '+d+')').matches}))mode='appli installée'}catch(e){}
/* profil « Je suis… » (attribut data-pt) : Habitant, Touriste, Noctambule */
var H=document.documentElement,NOM={habitant:'Habitant',touriste:'Touriste',noctambule:'Noctambule'},prof=H.getAttribute('data-pt')||'',aProfil=s.hasAttribute('data-profils');
function ev(a){if(NOM[prof])window._paq.push(['trackEvent','Profil',a,NOM[prof]])}
/* langue de l'appli (attribut lang de la page) */
var LG={fr:'Français',en:'Anglais',nl:'Néerlandais',de:'Allemand',es:'Espagnol'};
function lgx(){return LG[String(H.lang||'fr').slice(0,2)]||''}
var langue='';
function evL(a){if(langue)window._paq.push(['trackEvent','Langue',a,langue])}
function vue(){langue=lgx();var q=window._paq;q.push(['setCustomUrl',location.origin+location.pathname]);q.push(['setDocumentTitle',(aProfil?(NOM[prof]||'Sans profil')+' · ':'')+mode]);q.push(['trackPageView']);if(aProfil)ev('Utilisé');evL('Utilisée')}
function demarre(){if(lance||nous||lu())return;lance=true;var q=window._paq=window._paq||[];
 q.push(['disableCookies']);q.push(['setTrackerUrl',B+'matomo.php']);q.push(['setSiteId',site]);vue();
 var g=document.createElement('script');g.async=true;g.src=B+'matomo.js';document.head.appendChild(g);
 /* appli laissée ouverte : un retour après 30 minutes est une nouvelle visite */
 var parti=0;document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')parti=Date.now();else if(parti&&Date.now()-parti>18e5&&!lu()){parti=0;vue()}})}
demarre();
new MutationObserver(function(){var n=lgx();if(!n||n===langue)return;langue=n;if(lance&&!lu()){evL('Choisie');evL('Utilisée')}}).observe(H,{attributes:true,attributeFilter:['lang']});
if(aProfil)new MutationObserver(function(){var n=H.getAttribute('data-pt')||'';if(!n||n===prof)return;prof=n;if(nous||lu())return;if(lance){ev('Choisi');ev('Utilisé')}
 try{window.goatcounter&&goatcounter.count&&goatcounter.count({path:'profil-'+n+'-'+(s.getAttribute('data-nom')||site),title:'Profil '+(NOM[n]||n),event:true})}catch(e){}}).observe(H,{attributes:true,attributeFilter:['data-pt']});
/* Information et refus, dans la fenêtre « Infos et mentions » */
var T={fr:["Mesure d'audience : nous comptons les visites sur notre propre serveur en France, sans cookie et de façon anonyme.","Refuser","Vos visites ne sont plus comptées sur cet appareil.","Accepter de nouveau","Choix impossible à enregistrer sur cet appareil."],
en:["Visitor statistics: we count visits on our own server in France, without cookies and anonymously.","Opt out","Your visits are no longer counted on this device.","Opt back in","Your choice could not be saved on this device."],
nl:["Bezoekersstatistieken: we tellen bezoeken op onze eigen server in Frankrijk, zonder cookies en anoniem.","Weigeren","Uw bezoeken worden op dit apparaat niet meer geteld.","Opnieuw toestaan","Uw keuze kon op dit apparaat niet worden opgeslagen."],
de:["Besucherstatistik: Wir zählen Besuche auf unserem eigenen Server in Frankreich, ohne Cookies und anonym.","Ablehnen","Ihre Besuche werden auf diesem Gerät nicht mehr gezählt.","Wieder zulassen","Ihre Auswahl konnte auf diesem Gerät nicht gespeichert werden."],
es:["Medición de audiencia: contamos las visitas en nuestro propio servidor en Francia, sin cookies y de forma anónima.","Rechazar","Sus visitas ya no se cuentan en este dispositivo.","Aceptar de nuevo","No se pudo guardar su elección en este dispositivo."]};
var d=document.getElementById('ftDlg')||document.querySelector('footer');if(!d)return;
var p=document.createElement('div'),t=document.createElement('span'),b=document.createElement('button'),rate=false;
p.id='itaMesure';p.setAttribute('translate','no');p.style.marginTop='8px';t.setAttribute('role','status');
b.type='button';b.style.cssText='background:none;border:0;padding:6px 4px;font:inherit;color:inherit;text-decoration:underline;cursor:pointer';
p.appendChild(t);p.appendChild(document.createTextNode(' '));p.appendChild(b);
var avant=document.getElementById('droits');if(avant&&avant.parentNode&&d.contains(avant))avant.parentNode.insertBefore(p,avant);else d.appendChild(p);
function txt(){var x=T[String(document.documentElement.lang||'fr').slice(0,2)]||T.fr,n=lu();t.textContent=rate?x[4]:x[n?2:0];b.textContent=x[n?3:1]}
b.onclick=function(){var n=!lu();rate=!ecrit(n);if(!rate&&!n){if(lance)vue();else demarre()}txt()};
txt();new MutationObserver(txt).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
