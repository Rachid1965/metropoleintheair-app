/* Notifications (OneSignal, web push) – démo Ma ville Dunkerque. S'active quand ONESIGNAL_APP_ID est renseigné. */
(function(){var ONESIGNAL_APP_ID='31508742-3c0b-44d1-b0d6-670c772b4aa6';if(!ONESIGNAL_APP_ID)return;
var L=function(){return String(document.documentElement.lang||'fr').slice(0,2)},i=function(){return {fr:0,en:1,nl:2,de:3,es:4}[L()]||0};
var TX={on:['🔔 Recevoir les alertes de la ville','🔔 Get city alerts','🔔 Waarschuwingen van de stad ontvangen','🔔 Warnungen der Stadt erhalten','🔔 Recibir las alertas de la ciudad'],ok:['🔔 Alertes activées','🔔 Alerts on','🔔 Waarschuwingen aan','🔔 Warnungen aktiviert','🔔 Alertas activadas'],
 ios:["Sur iPhone : ajoutez d'abord l'appli à l'écran d'accueil (Partager › Sur l'écran d'accueil), puis ouvrez-la depuis l'icône.","On iPhone: first add the app to your Home Screen (Share › Add to Home Screen), then open it from the icon.","Op iPhone: voeg de app eerst toe aan het beginscherm (Deel › Zet op beginscherm) en open ze via het icoon.","Auf dem iPhone: zuerst die App zum Home-Bildschirm hinzufügen (Teilen › Zum Home-Bildschirm) und über das Symbol öffnen.","En iPhone: primero añada la app a la pantalla de inicio (Compartir › Añadir a pantalla de inicio) y ábrala desde el icono."]};
var s=document.createElement('script');s.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.defer=true;document.head.appendChild(s);
window.OneSignalDeferred=window.OneSignalDeferred||[];
OneSignalDeferred.push(async function(OS){
 await OS.init({appId:ONESIGNAL_APP_ID,serviceWorkerPath:'dunkerque-plus/sw.js',serviceWorkerParam:{scope:'/dunkerque-plus/'},notifyButton:{enable:false},allowLocalhostAsSecureOrigin:false});
 function btn(){var sec=document.getElementById('maville');if(!sec)return;var b=document.getElementById('mvNo');if(!b){b=document.createElement('button');b.id='mvNo';b.type='button';b.className='mvB';var body=sec.querySelector('.body');body&&body.insertBefore(b,body.querySelector('.mvT'))}
  var on=OS.Notifications.permission&&OS.User.PushSubscription.optedIn;b.textContent=on?TX.ok[i()]:TX.on[i()];b.classList.toggle('l',!!on);
  b.onclick=async function(){var ios=/iPhone|iPad/.test(navigator.userAgent)&&!(navigator.standalone||matchMedia('(display-mode: standalone)').matches);if(ios){alert(TX.ios[i()]);return}
   if(OS.User.PushSubscription.optedIn){await OS.User.PushSubscription.optOut()}else{await OS.Notifications.requestPermission();await OS.User.PushSubscription.optIn();try{OS.User.addTag('langue',L())}catch(e){}}btn()}}
 btn();OS.User.PushSubscription.addEventListener('change',btn);new MutationObserver(btn).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 setInterval(function(){if(!document.getElementById('mvNo'))btn()},1500);
});})();
