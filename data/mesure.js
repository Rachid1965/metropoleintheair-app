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
/* Circuit dans l'appli (attribut data-circuit) : rubriques ouvertes = pages virtuelles ; boutons = événements.
   Jamais transmis : mots tapés, position, envies cochées, réponses au sondage, contenu d'un signalement. */
if(s.hasAttribute('data-circuit'))(function(){
var ok=function(){return lance&&!lu()},E=function(a,b,c){if(ok())window._paq.push(['trackEvent',a,b,c])};
var RUB={chercher:'Chercher',maville:'Ma ville',durable:'Ma ville durable',sport:'Sport et loisirs','pour-vous':'Pour vous',expos:'Expositions',agenda:'Agenda',manger:'Où manger',dormir:'Où dormir','pas-loin':'Autour de la ville'};
var MV={act:'Actualités',sig:'Signaler un problème',dem:'Démarches',son:'Sondage',bus:'Bus en temps réel',srv:'Services utiles',app:'Autres applis'};
var SP={piscine:'Piscines et baignade',raquettes:'Tennis, padel, squash',golf:'Golf',glisse:'Patinoire, skate, roller',escalade:'Escalade et accrobranche',nautique:'Activités nautiques',equitation:'Équitation',nature:'Randonnée et parcours',loisirs:'Bowling, karting, loisirs'};
var CAT=[['🎭','Spectacles et concerts'],['🎉','Fêtes et marchés'],['✂','Ateliers'],['🖼','Expositions'],['🎬','Cinéma'],['⚽','Sport']];
var BT={btnProf:'Mes envies',itaAa:'Accessibilité',itaAaF:'Accessibilité',itaShr:"Partager l'appli",itaBus:'Bus gratuits',ftBtn:'Infos et mentions',inst:"Installer l'appli",instBtn:"Installer l'appli",ptChip:'Changer de profil'};
function page(slug,titre){if(!ok())return;var q=window._paq;q.push(['setCustomUrl',location.origin+location.pathname+slug]);q.push(['setDocumentTitle','Rubrique · '+titre]);q.push(['trackPageView'])}
function nomRub(d){return RUB[d.id]||d.id}
function titre(el){var c=el.closest('.card');if(!c)return '';var b=c.querySelector('[data-ics]');
 try{if(b&&typeof EVS!=='undefined'&&EVS[+b.dataset.ics])return String(EVS[+b.dataset.ics].t).slice(0,120)}catch(e){}
 var n=c.querySelector('.n');return n?n.textContent.trim().replace(/^[^\p{L}\p{N}]+/u,'').slice(0,120):''}
function detail(d){var t=(d.querySelector('summary')||{}).textContent||'',k=d.dataset.k||'';
 for(var i=0;i<CAT.length;i++)if(t.indexOf(CAT[i][0])>=0)return CAT[i][1];
 if(k==='x')return 'Où sortir';if(k==='v')return 'Boire un verre';if(k==='c')return 'Commencer la nuit';
 if(d.dataset.m||/^\d{4}(-\d\d)?$/.test(k))return 'Un mois';return 'Un jour'}
document.addEventListener('click',function(e){try{
 if(!ok()||!e.target.closest)return;
 var x=e.target.closest('summary');
 if(x){var d=x.parentElement;if(!d||d.tagName!=='DETAILS'||d.open)return;
  if(d.classList.contains('sec'))return page(d.id,nomRub(d));
  if(d.dataset.k==='x')return page('nuit/ou-sortir','La nuit · Où sortir');
  var r=d.parentElement.closest('details.sec');return E('Détail ouvert',r?nomRub(r):'La nuit',detail(d))}
 x=e.target.closest('button,a[href]');if(!x)return;var D=x.dataset;
 if(BT[x.id])return E('Bouton',"Utilisé",BT[x.id]);
 if(D.v==='jour'||D.v==='nuit')return e.isTrusted&&page(D.v,D.v==='jour'?'Le jour':'La nuit');
 if(x.closest('.mvT')&&MV[D.p]){if(!x.classList.contains('on'))page('maville/'+D.p,'Ma ville · '+MV[D.p]);return}
 if(SP[D.sp])return page('sport/'+D.sp,'Sport et loisirs · '+SP[D.sp]);
 if(D.f&&x.closest('#nuF'))return E('Filtre','La nuit',['Ce soir','Demain','Ce week-end','Tout'][+D.f]||'Autre');
 if(D.ics!=null)return E('Sortie','Ajout à son agenda',titre(x)||'Sans titre');
 if(x.tagName!=='A')return;
 var u=x.getAttribute('href')||'',t=titre(x),S=x.closest('details.sec'),o=S?nomRub(S):'La nuit',h='';
 if(u.indexOf('tel:')===0)return E('Lien','Appel',t||o);
 if(!/^https?:/.test(u))return;
 h=new URL(u).hostname.replace(/^www\./,'');
 if(/\/maps\/dir\//.test(u))return E('Lien','Itinéraire',t||o);
 if(h==='app.metropoleintheair.com')return E('Lien','Autre appli InTheAir',new URL(u).pathname);
 E('Lien','Site ouvert',t||h)
}catch(err){}},true);
document.addEventListener('change',function(e){var x=e.target;if(x&&x.id==='ou')E('Filtre','Où ?',String(x.value||'Tout'));else if(x&&x.closest&&x.closest('#agenda')&&x.tagName==='SELECT')E('Filtre','Agenda','Un jour choisi')},true);
/* recherche : seulement « avec » ou « sans » résultat, jamais les mots tapés */
var tq;document.addEventListener('input',function(e){if(!e.target||e.target.id!=='q')return;clearTimeout(tq);tq=setTimeout(function(){if(e.target.value.trim().length<2)return;var r=document.getElementById('qR');E('Recherche','Faite',r&&r.children.length?'Avec résultats':'Sans résultat')},2000)},true);
/* rubrique passée à l'écran (une fois par ouverture) : comparée aux rubriques ouvertes, elle montre ce qui n'attire pas */
if('IntersectionObserver' in window){var fait={},att={},io=new IntersectionObserver(function(L){L.forEach(function(i){var d=i.target,k=d.id;clearTimeout(att[k]);if(!i.isIntersecting||fait[k])return;att[k]=setTimeout(function vu(){if(!ok()||fait[k])return;var p=document.getElementById('ptOv');if((p&&!p.hidden)||document.querySelector('.ov.on,dialog[open]')){att[k]=setTimeout(vu,1000);return}fait[k]=1;E('Rubrique',"Vue à l'écran",nomRub(d));io.unobserve(d)},1000)})},{threshold:0});
 var obs=function(){document.querySelectorAll('details.sec').forEach(function(d){if(!d.__itaO&&d.id){d.__itaO=1;io.observe(d)}})};obs();setTimeout(obs,3000);setTimeout(obs,8000)}
})();
/* Information et refus, dans la fenêtre « Infos et mentions » */
var T={fr:["Mesure d'audience : nous comptons les visites et les rubriques ouvertes sur notre propre serveur en France, sans cookie et de façon anonyme.","Refuser","Vos visites ne sont plus comptées sur cet appareil.","Accepter de nouveau","Choix impossible à enregistrer sur cet appareil."],
en:["Visitor statistics: we count visits and the sections opened on our own server in France, without cookies and anonymously.","Opt out","Your visits are no longer counted on this device.","Opt back in","Your choice could not be saved on this device."],
nl:["Bezoekersstatistieken: we tellen bezoeken en geopende rubrieken op onze eigen server in Frankrijk, zonder cookies en anoniem.","Weigeren","Uw bezoeken worden op dit apparaat niet meer geteld.","Opnieuw toestaan","Uw keuze kon op dit apparaat niet worden opgeslagen."],
de:["Besucherstatistik: Wir zählen Besuche und geöffnete Rubriken auf unserem eigenen Server in Frankreich, ohne Cookies und anonym.","Ablehnen","Ihre Besuche werden auf diesem Gerät nicht mehr gezählt.","Wieder zulassen","Ihre Auswahl konnte auf diesem Gerät nicht gespeichert werden."],
es:["Medición de audiencia: contamos las visitas y las secciones abiertas en nuestro propio servidor en Francia, sin cookies y de forma anónima.","Rechazar","Sus visitas ya no se cuentan en este dispositivo.","Aceptar de nuevo","No se pudo guardar su elección en este dispositivo."]};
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
