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
function base(){return location.origin+location.pathname+(aProfil&&NOM[prof]?prof+'/':'')} /* le profil est dans l'adresse comptée : un parcours par profil */
function vue(){langue=lgx();var q=window._paq;q.push(['setCustomUrl',base()]);q.push(['setDocumentTitle',(aProfil?(NOM[prof]||'Sans profil')+' · ':'')+mode]);q.push(['trackPageView']);if(aProfil)ev('Utilisé');evL('Utilisée')}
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
var BT={btnProf:'Mes envies',itaAa:'Accessibilité',itaAaF:'Accessibilité',itaShr:"Partager l'appli",itaBus:'Bus gratuits',ftBtn:'Infos et mentions',itaDn:'Vos données de navigation',inst:"Installer l'appli",instBtn:"Installer l'appli",ptChip:'Changer de profil'};
function page(slug,titre){if(!ok())return;var q=window._paq;q.push(['setCustomUrl',base()+slug]);q.push(['setDocumentTitle','Rubrique · '+titre]);q.push(['trackPageView'])}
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
/* Lien « Vos données de navigation » en bas de page, à côté des autres, et sa fenêtre (texte validé le 31/12/2026) */
(function(){var fb=document.getElementById('ftBtn');if(!fb||!s.hasAttribute('data-circuit'))return;
var P={"fr": ["Vos données de navigation", "Afin d'améliorer la qualité de la navigation et l'ergonomie de nos applications, nous utilisons vos données de navigation de façon anonyme : les rubriques ouvertes, les boutons et les liens utilisés, le profil, la langue et la commune choisis, et les recherches avec ou sans résultat. Nous ne savons pas qui vous êtes, et les mots que vous tapez ne nous sont jamais transmis. Cette mesure se fait sans cookie, avec une adresse IP tronquée, sur notre propre serveur en France. Seuls des totaux peuvent être présentés à nos partenaires, comme les mairies. Vous pouvez refuser cette mesure à tout moment dans « Infos et mentions », en bas de l'application.", "Vos choix sont gardés dans votre navigateur. Vos envies ne nous sont jamais transmises. La langue, le profil et la commune choisis sont seulement comptés, de façon anonyme.", "Fermer"], "en": ["Your browsing data", "To improve navigation and ease of use in our apps, we use your browsing data anonymously: the sections opened, the buttons and links used, the profile, language and town chosen, and searches with or without results. We do not know who you are, and the words you type are never sent to us. This measurement uses no cookies and a shortened IP address, on our own server in France. Only totals may be shown to our partners, such as town councils. You can opt out at any time in “Info and legal”, at the bottom of the app.", "Your choices are kept in your browser. Your interests are never sent to us. The language, profile and town chosen are only counted, anonymously.", "Close"], "nl": ["Uw navigatiegegevens", "Om de navigatie en het gebruiksgemak van onze apps te verbeteren, gebruiken we uw navigatiegegevens anoniem: de geopende rubrieken, de gebruikte knoppen en links, het gekozen profiel, de gekozen taal en gemeente, en zoekopdrachten met of zonder resultaat. We weten niet wie u bent, en de woorden die u typt worden nooit naar ons verstuurd. Deze meting gebeurt zonder cookies, met een ingekort IP-adres, op onze eigen server in Frankrijk. Alleen totalen kunnen aan onze partners, zoals gemeenten, worden getoond. U kunt deze meting op elk moment weigeren via „Info en juridisch”, onderaan de app.", "Uw keuzes worden in uw browser bewaard. Uw interesses worden nooit naar ons verstuurd. De gekozen taal, het profiel en de gemeente worden alleen geteld, anoniem.", "Sluiten"], "de": ["Ihre Navigationsdaten", "Um die Navigation und die Bedienbarkeit unserer Apps zu verbessern, verwenden wir Ihre Navigationsdaten anonym: die geöffneten Rubriken, die genutzten Schaltflächen und Links, das gewählte Profil, die gewählte Sprache und Gemeinde sowie Suchen mit oder ohne Ergebnis. Wir wissen nicht, wer Sie sind, und die eingegebenen Wörter werden nie an uns übermittelt. Diese Messung erfolgt ohne Cookies, mit gekürzter IP-Adresse, auf unserem eigenen Server in Frankreich. Nur Summen können unseren Partnern, etwa Stadtverwaltungen, gezeigt werden. Sie können diese Messung jederzeit unter „Infos und Impressum“ am Ende der App ablehnen.", "Ihre Auswahl bleibt in Ihrem Browser gespeichert. Ihre Interessen werden nie an uns übermittelt. Sprache, Profil und Gemeinde werden nur anonym gezählt.", "Schließen"], "es": ["Sus datos de navegación", "Para mejorar la navegación y la ergonomía de nuestras aplicaciones, utilizamos sus datos de navegación de forma anónima: las secciones abiertas, los botones y enlaces utilizados, el perfil, el idioma y el municipio elegidos, y las búsquedas con o sin resultado. No sabemos quién es usted, y las palabras que escribe nunca se nos envían. Esta medición se hace sin cookies, con la dirección IP abreviada, en nuestro propio servidor en Francia. Solo se pueden presentar totales a nuestros socios, como los ayuntamientos. Puede rechazar esta medición en cualquier momento en «Información y avisos», al final de la aplicación.", "Sus elecciones se guardan en su navegador. Sus intereses nunca se nos envían. El idioma, el perfil y el municipio elegidos solo se cuentan, de forma anónima.", "Cerrar"]};
var st=document.createElement('style');st.textContent='#itaDn{border:0;background:none;color:var(--ink,inherit);font:inherit;text-decoration:underline;cursor:pointer;padding:0}#itaDnD{margin:auto;max-width:520px;width:calc(100% - 32px);max-height:85vh;overflow:auto;box-sizing:border-box;border:0;border-radius:14px;padding:18px;text-align:left;font-size:14px;line-height:1.5;color:#17323b;background:#fff}#itaDnD::backdrop{background:rgba(0,0,0,.45)}#itaDnD h4{margin:0 36px 8px 0;font-size:16px}#itaDnD p{margin:0 0 10px}#itaDnD .x{position:absolute;top:4px;right:4px;min-width:44px;min-height:44px;border:0;background:none;font-size:18px;cursor:pointer;color:inherit}';document.head.appendChild(st);
var a=document.createElement('button'),D=document.createElement('dialog'),x=document.createElement('button'),h=document.createElement('h4'),p1=document.createElement('p'),p2=document.createElement('p'),p3=document.createElement('p'),o=document.createElement('span'),b=document.createElement('button'),rate=false;
a.type=x.type=b.type='button';a.id='itaDn';a.setAttribute('translate','no');D.id='itaDnD';D.setAttribute('translate','no');x.className='x';x.textContent='✕';h.id='itaDnT';D.setAttribute('aria-labelledby','itaDnT');o.setAttribute('role','status');b.style.cssText='border:1px solid currentColor;border-radius:20px;background:none;color:inherit;font:inherit;padding:8px 16px;min-height:40px;cursor:pointer';
p3.appendChild(o);p3.appendChild(b);[x,h,p1,p2,p3].forEach(function(e){D.appendChild(e)});document.body.appendChild(D);
var ac=document.getElementById('itaAaF')||fb;ac.insertAdjacentElement('afterend',a);ac.insertAdjacentText('afterend',' · ');var CO={fr:'Vos données',en:'Your data',nl:'Uw gegevens',de:'Ihre Daten',es:'Sus datos'};
function t(){var l=String(H.lang||'fr').slice(0,2),v=P[l]||P.fr,w=T[l]||T.fr,n=lu();a.textContent=CO[l]||CO.fr;h.textContent=v[0];p1.textContent=v[1];p2.textContent=v[2];x.setAttribute('aria-label',v[3]);o.textContent=rate?w[4]+' ':n?w[2]+' ':'';b.textContent=w[n?3:1]}
a.onclick=function(){t();if(D.showModal)D.showModal();else D.setAttribute('open','')};
function f(){if(D.close)D.close();else D.removeAttribute('open')}x.onclick=f;D.addEventListener('click',function(e){if(e.target===D)f()});
b.onclick=function(){var n=!lu();rate=!ecrit(n);if(!rate&&!n){if(lance)vue();else demarre()}t();txt()};
t();new MutationObserver(t).observe(H,{attributes:true,attributeFilter:['lang']})})();
})();
