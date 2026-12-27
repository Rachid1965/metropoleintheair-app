/* Comptage des clics vers les billetteries et sites des organisateurs (billets.js, 27/12/2026).
   Anonyme : aucun cookie, aucune donnée personnelle. Chemin dans les statistiques :
   billet/<ville>/<site>  (ex. billet/lille/shotgun.live). Les clics de nos appareils sont marqués « nous: ».
   Préparation de l'affiliation : aucun lien n'est modifié ici. */
(function(){if(window.__itaBillets)return;window.__itaBillets=1;
var NON=/(^|\.)(metropoleintheair\.com|squarespace\.com|google\.[a-z.]+|goo\.gl|openstreetmap\.org|leafletjs\.com|openagenda\.com|apple\.com|waze\.com|citymapper\.com|stats\.metropoleintheair\.com)$/i;
function ville(){var v='';try{v=typeof metro!=='undefined'&&metro?String(metro):''}catch(e){}
 if(!v){try{v=new URLSearchParams(location.search).get('m')||''}catch(e){}}
 return (v||'inconnue').toLowerCase().replace(/[^a-z0-9-]/g,'')}
document.addEventListener('click',function(ev){var a=ev.target&&ev.target.closest?ev.target.closest('a[href]'):null;if(!a)return;
 var u;try{u=new URL(a.href,location.href)}catch(e){return}
 if(!/^https?:$/.test(u.protocol))return;
 var h=u.hostname.toLowerCase().replace(/^www\./,'');
 if(h===location.hostname.replace(/^www\./,'')||NON.test(h))return;
 var app=(location.pathname.split('/')[1]||'').replace(/[^a-z0-9-]/gi,'');
 var v=ville(),p='billet/'+(app&&app!=='index.html'?app+'/':'')+v+'/'+h;
 try{if(window.goatcounter&&typeof goatcounter.count==='function')goatcounter.count({path:p,title:'Clic billetterie : '+h+' ('+v+')',event:true})}catch(e){}
},true)})();
