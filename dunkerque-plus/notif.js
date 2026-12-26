/* Notifications sur téléphone – web push standard, envoyées par le serveur InTheAir (OVH, France). Aucun service extérieur. */
(function(){var API=window.MV_API||'https://api.metropoleintheair.com/maville/dunkerque',KEY='mvdk_push';
var L=function(){return String(document.documentElement.lang||'fr').slice(0,2)},i=function(){return {fr:0,en:1,nl:2,de:3,es:4}[L()]||0};
var TX={on:['🔔 Recevoir les alertes de la ville','🔔 Get city alerts','🔔 Waarschuwingen van de stad ontvangen','🔔 Warnungen der Stadt erhalten','🔔 Recibir las alertas de la ciudad'],ok:['🔔 Alertes activées (toucher pour arrêter)','🔔 Alerts on (tap to stop)','🔔 Waarschuwingen aan (tik om te stoppen)','🔔 Warnungen aktiviert (tippen zum Beenden)','🔔 Alertas activadas (tocar para parar)'],
 off:["Voulez-vous vraiment ne plus recevoir les alertes de la ville ?","Do you really want to stop receiving city alerts?","Wilt u echt geen waarschuwingen van de stad meer ontvangen?","Möchten Sie wirklich keine Warnungen der Stadt mehr erhalten?","¿Seguro que no quiere recibir más las alertas de la ciudad?"],
 no:["Les notifications sont bloquées pour ce site : autorisez-les dans les réglages du navigateur (cadenas à gauche de l'adresse).","Notifications are blocked for this site: allow them in your browser settings (padlock next to the address).","Meldingen zijn geblokkeerd: sta ze toe in de browserinstellingen (slotje naast het adres).","Benachrichtigungen sind blockiert: erlauben Sie sie in den Browsereinstellungen (Schloss neben der Adresse).","Las notificaciones están bloqueadas: permítalas en los ajustes del navegador (candado junto a la dirección)."],
 ios:["Sur iPhone : ajoutez d'abord l'appli à l'écran d'accueil (Partager › Sur l'écran d'accueil), puis ouvrez-la depuis l'icône.","On iPhone: first add the app to your Home Screen (Share › Add to Home Screen), then open it from the icon.","Op iPhone: voeg de app eerst toe aan het beginscherm (Deel › Zet op beginscherm) en open ze via het icoon.","Auf dem iPhone: zuerst die App zum Home-Bildschirm hinzufügen (Teilen › Zum Home-Bildschirm) und über das Symbol öffnen.","En iPhone: primero añada la app a la pantalla de inicio (Compartir › Añadir a pantalla de inicio) y ábrala desde el icono."],
 ko:['Les notifications ne sont pas disponibles sur ce navigateur.','Notifications are not available in this browser.','Meldingen zijn niet beschikbaar in deze browser.','Benachrichtigungen sind in diesem Browser nicht verfügbar.','Las notificaciones no están disponibles en este navegador.'],
 err:["L'activation n'a pas abouti, réessayez dans un instant.","Activation failed, please try again shortly.","Activeren mislukt, probeer het zo opnieuw.","Aktivierung fehlgeschlagen, bitte gleich erneut versuchen.","La activación falló, inténtelo de nuevo en un momento."]};
var REG=null,SUB=null;
function b64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');s+='===='.slice((s.length%4)||4);var r=atob(s),a=new Uint8Array(r.length);for(var k=0;k<r.length;k++)a[k]=r.charCodeAt(k);return a}
function post(o){return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function id(){try{return localStorage.getItem(KEY)||''}catch(e){return ''}}
window.MV_PUSH_ID=id;
function on(){return !!(SUB&&id()&&window.Notification&&Notification.permission==='granted')}
function msg(t){var b=document.getElementById('mvNoM');if(b)b.textContent=t}
if('serviceWorker' in navigator&&'PushManager' in window){navigator.serviceWorker.register('sw.js',{scope:'./'}).then(function(r){REG=r;return navigator.serviceWorker.ready}).then(function(r){REG=r;return r.pushManager.getSubscription()}).then(function(s){SUB=s;
  if(s&&id())post({type:'abonnement',sub:s.toJSON(),langue:L(),profil:window.MV_MODE||''}).catch(function(){});  /* rafraîchit la langue côté serveur */
  if(!s)try{localStorage.removeItem(KEY)}catch(e){}btn()}).catch(function(e){console.warn('sw',e)})}
async function activer(){var c=await fetch(API+'/push').then(function(r){return r.json()});if(!c||!c.cle)throw 0;
 if(Notification.permission!=='granted'){var p=await Notification.requestPermission();if(p!=='granted')return false}
 var s=await REG.pushManager.getSubscription();if(!s)s=await REG.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(c.cle)});
 var j=await post({type:'abonnement',sub:s.toJSON(),langue:L(),profil:window.MV_MODE||''});if(!j||!j.success)throw 0;
 SUB=s;try{localStorage.setItem(KEY,j.id)}catch(e){}return true}
async function couper(){var s=SUB||(REG&&await REG.pushManager.getSubscription());if(s){await post({type:'desabonnement',endpoint:s.endpoint}).catch(function(){});await s.unsubscribe().catch(function(){})}SUB=null;try{localStorage.removeItem(KEY)}catch(e){}}
function btn(){var sec=document.getElementById('maville');if(!sec)return;var body=sec.querySelector('.body');if(!body)return;var b=document.getElementById('mvNo');
 if(!b){var w=document.createElement('div');w.style.margin='2px 0 8px';w.innerHTML='<button type="button" class="mvB" id="mvNo"></button><div class="n" id="mvNoM"></div>';body.insertBefore(w,body.querySelector('.mvT'));b=document.getElementById('mvNo');
  b.onclick=async function(){var ios=/iPhone|iPad/.test(navigator.userAgent)&&!(navigator.standalone||matchMedia('(display-mode: standalone)').matches);
   if(ios){msg(TX.ios[i()]);return}
   if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window)){msg(TX.ko[i()]);return}
   if(Notification.permission==='denied'){msg(TX.no[i()]);return}
   if(!REG){msg('…');var n=0;while(!REG&&n++<40)await new Promise(function(r){setTimeout(r,250)});if(!REG){msg(TX.ko[i()]);return}}
   try{if(on()){if(!confirm(TX.off[i()]))return;await couper()}else if(!(await activer())){msg(TX.no[i()]);btn();return}msg('')}catch(e){msg(TX.err[i()])}
   btn()}}
 b.textContent=on()?TX.ok[i()]:TX.on[i()];b.classList.toggle('l',on())}
setInterval(btn,1500);new MutationObserver(btn).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('mvmode',function(e){if(SUB&&id())post({type:'abonnement',sub:SUB.toJSON(),langue:L(),profil:e.detail}).catch(function(){})});
})();
