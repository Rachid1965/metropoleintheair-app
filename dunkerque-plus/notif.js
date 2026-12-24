/* Notifications (OneSignal, web push) – démo Ma ville Dunkerque */
(function(){var APP='31508742-3c0b-44d1-b0d6-670c772b4aa6';
var L=function(){return String(document.documentElement.lang||'fr').slice(0,2)},i=function(){return {fr:0,en:1,nl:2,de:3,es:4}[L()]||0};
var TX={on:['🔔 Recevoir les alertes de la ville','🔔 Get city alerts','🔔 Waarschuwingen van de stad ontvangen','🔔 Warnungen der Stadt erhalten','🔔 Recibir las alertas de la ciudad'],ok:['🔔 Alertes activées (toucher pour arrêter)','🔔 Alerts on (tap to stop)','🔔 Waarschuwingen aan (tik om te stoppen)','🔔 Warnungen aktiviert (tippen zum Beenden)','🔔 Alertas activadas (tocar para parar)'],
 off:["Voulez-vous vraiment ne plus recevoir les alertes de la ville ?","Do you really want to stop receiving city alerts?","Wilt u echt geen waarschuwingen van de stad meer ontvangen?","Möchten Sie wirklich keine Warnungen der Stadt mehr erhalten?","¿Seguro que no quiere recibir más las alertas de la ciudad?"],
 no:["Les notifications sont bloquées pour ce site : autorisez-les dans les réglages du navigateur (cadenas à gauche de l'adresse).","Notifications are blocked for this site: allow them in your browser settings (padlock next to the address).","Meldingen zijn geblokkeerd: sta ze toe in de browserinstellingen (slotje naast het adres).","Benachrichtigungen sind blockiert: erlauben Sie sie in den Browsereinstellungen (Schloss neben der Adresse).","Las notificaciones están bloqueadas: permítalas en los ajustes del navegador (candado junto a la dirección)."],
 ios:["Sur iPhone : ajoutez d'abord l'appli à l'écran d'accueil (Partager › Sur l'écran d'accueil), puis ouvrez-la depuis l'icône.","On iPhone: first add the app to your Home Screen (Share › Add to Home Screen), then open it from the icon.","Op iPhone: voeg de app eerst toe aan het beginscherm (Deel › Zet op beginscherm) en open ze via het icoon.","Auf dem iPhone: zuerst die App zum Home-Bildschirm hinzufügen (Teilen › Zum Home-Bildschirm) und über das Symbol öffnen.","En iPhone: primero añada la app a la pantalla de inicio (Compartir › Añadir a pantalla de inicio) y ábrala desde el icono."],
 ko:['Les notifications ne sont pas disponibles sur ce navigateur.','Notifications are not available in this browser.','Meldingen zijn niet beschikbaar in deze browser.','Benachrichtigungen sind in diesem Browser nicht verfügbar.','Las notificaciones no están disponibles en este navegador.']};
var OS=null,ready=false;
window.OneSignalDeferred=window.OneSignalDeferred||[];
var s=document.createElement('script');s.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.defer=true;document.head.appendChild(s);
OneSignalDeferred.push(async function(o){try{await o.init({appId:APP,serviceWorkerPath:'dunkerque-plus/sw.js',serviceWorkerParam:{scope:'/dunkerque-plus/'},notifyButton:{enable:false}});OS=o;ready=true;o.User.PushSubscription.addEventListener('change',btn);btn()}catch(e){window.__osErr=String(e&&e.message||e);console.warn('OneSignal',e);btn()}});
function on(){try{return !!(OS&&OS.User.PushSubscription.optedIn&&Notification.permission==='granted')}catch(e){return false}}
function msg(t){var b=document.getElementById('mvNoM');if(b)b.textContent=t}
function btn(){var sec=document.getElementById('maville');if(!sec)return;var body=sec.querySelector('.body');if(!body)return;var b=document.getElementById('mvNo');
 if(!b){var w=document.createElement('div');w.style.margin='2px 0 8px';w.innerHTML='<button type="button" class="mvB" id="mvNo"></button><div class="n" id="mvNoM"></div>';body.insertBefore(w,body.querySelector('.mvT'));b=document.getElementById('mvNo');
  b.onclick=async function(){var ios=/iPhone|iPad/.test(navigator.userAgent)&&!(navigator.standalone||matchMedia('(display-mode: standalone)').matches);
   if(ios){msg(TX.ios[i()]);return}
   if(!('Notification' in window)||!('serviceWorker' in navigator)){msg(TX.ko[i()]);return}
   if(Notification.permission==='denied'){msg(TX.no[i()]);return}
   if(!ready){msg('…');var n=0;while(!ready&&n++<40)await new Promise(function(r){setTimeout(r,250)});if(!ready){msg(TX.ko[i()]+(window.__osErr?' ('+window.__osErr+')':''));return}}
   try{if(on()){if(!confirm(TX.off[i()]))return;await OS.User.PushSubscription.optOut()}else{await OS.Notifications.requestPermission();await OS.User.PushSubscription.optIn();try{OS.User.addTag('langue',L());OS.User.addTag('profil',window.MV_MODE||'inconnu')}catch(e){}}}catch(e){msg(String(e&&e.message||e))}
   if(Notification.permission==='denied')msg(TX.no[i()]);else msg('');btn()}}
 b.textContent=on()?TX.ok[i()]:TX.on[i()];b.classList.toggle('l',on())}
setInterval(btn,1500);document.addEventListener('mvmode',function(e){try{if(OS&&OS.User.PushSubscription.optedIn)OS.User.addTag('profil',e.detail)}catch(x){}});new MutationObserver(btn).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
