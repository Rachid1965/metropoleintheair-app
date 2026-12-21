/* DunkerqueInTheAir – fonctions réservées à l'appli Android/iPhone (ajouté seulement dans la version native).
   Notifications locales : chaque matin à 10 h, les sorties du jour qui correspondent à « Mes envies » et au choix « Où ? ».
   Programmées sur le téléphone, 14 jours à l'avance, recalculées à chaque ouverture. Aucun serveur. */
(function(){
 var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
 var LN=C.Plugins&&C.Plugins.LocalNotifications;
 // Pas de service worker dans l'appli native : les fichiers sont déjà sur le téléphone.
 try{if(navigator.serviceWorker){navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})});if(window.caches)caches.keys().then(function(k){k.forEach(function(n){caches.delete(n)})})}}catch(e){}
 if(!LN)return;
 var K='cor_notif';function get(){try{return localStorage.getItem(K)}catch(e){return null}}function set(v){try{localStorage.setItem(K,v)}catch(e){}}
 var TX={
  fr:{q:'🔔 Les sorties du jour, chaque matin ?',p:'Chaque matin à 10 h, un petit message avec les sorties du jour qui correspondent à vos envies. Rien d\'autre. Vous pourrez arrêter à tout moment, en bas de l\'appli.',y:'Oui, me prévenir',n:'Non merci',on:'🔔 Notifications : activées · arrêter',off:'🔕 Notifications : désactivées · activer',t:'Aujourd\'hui à Dunkerque',m:function(n){return ' … et '+n+(n>1?' autres':' autre')},den:'Les notifications sont bloquées pour cette appli. Autorisez-les dans les réglages du téléphone (Applis › DunkerqueInTheAir › Notifications).'},
  en:{q:'🔔 Today\'s outings, every morning?',p:'Every morning at 10 am, a short message with today\'s outings that match your interests. Nothing else. You can stop at any time, at the bottom of the app.',y:'Yes, notify me',n:'No thanks',on:'🔔 Notifications: on · turn off',off:'🔕 Notifications: off · turn on',t:'Today in Dunkirk',m:function(n){return ' … and '+n+' more'},den:'Notifications are blocked for this app. Allow them in your phone settings (Apps › DunkerqueInTheAir › Notifications).'},
  nl:{q:'🔔 Elke ochtend de uitjes van de dag?',p:'Elke ochtend om 10 uur een kort bericht met de uitjes van vandaag die bij uw interesses passen. Verder niets. U kunt altijd stoppen, onderaan de app.',y:'Ja, graag',n:'Nee, bedankt',on:'🔔 Meldingen: aan · uitzetten',off:'🔕 Meldingen: uit · aanzetten',t:'Vandaag in Duinkerke',m:function(n){return ' … en nog '+n},den:'Meldingen zijn geblokkeerd voor deze app. Sta ze toe in de instellingen van uw telefoon (Apps › DunkerqueInTheAir › Meldingen).'},
  de:{q:'🔔 Jeden Morgen die Ausflüge des Tages?',p:'Jeden Morgen um 10 Uhr eine kurze Nachricht mit den heutigen Veranstaltungen, die zu Ihren Interessen passen. Sonst nichts. Sie können jederzeit unten in der App aufhören.',y:'Ja, benachrichtigen',n:'Nein danke',on:'🔔 Benachrichtigungen: an · ausschalten',off:'🔕 Benachrichtigungen: aus · einschalten',t:'Heute in Dünkirchen',m:function(n){return ' … und '+n+' weitere'},den:'Benachrichtigungen sind für diese App gesperrt. Erlauben Sie sie in den Telefoneinstellungen (Apps › DunkerqueInTheAir › Benachrichtigungen).'},
  es:{q:'🔔 ¿Las salidas del día, cada mañana?',p:'Cada mañana a las 10, un breve mensaje con las salidas de hoy que encajan con sus intereses. Nada más. Puede pararlo cuando quiera, al pie de la app.',y:'Sí, avisarme',n:'No, gracias',on:'🔔 Notificaciones: activadas · desactivar',off:'🔕 Notificaciones: desactivadas · activar',t:'Hoy en Dunkerque',m:function(n){return ' … y '+n+' más'},den:'Las notificaciones están bloqueadas para esta app. Permítalas en los ajustes del teléfono (Apps › DunkerqueInTheAir › Notificaciones).'}
 };
 function x(){return TX[window.L]||TX[typeof L!=='undefined'?L:'fr']||TX.fr}
 function lang(){return typeof L!=='undefined'?L:'fr'}
 // ---- calcul des rappels ----
 function liste(){var out={};try{
  var ev=typeof EVS!=='undefined'?EVS:[];var nk=typeof NEAR_KM!=='undefined'?NEAR_KM:20;
  for(var i=0;i<ev.length;i++){var e=ev[i];
   if(e.end&&e.end>e.d)continue;                      // expositions et longues périodes : pas de rappel quotidien
   if(!(e.key===CFG.key||e.dist<=nk))continue;
   if(typeof matches==='function'&&!matches(e))continue;
   (out[e.d]=out[e.d]||[]).push(e)}
 }catch(err){}return out}
 function titreDe(e){var l=lang();return (l!=='fr'&&e[l])||e.t}
 function heure(h){return h&&typeof ftime==='function'?' ('+ftime(h)+')':''}
 function plan(){
  var par=liste(),N=[],now=new Date(),t=x();
  for(var k=0;k<14;k++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k,10,0,0);
   if(d<=new Date(now.getTime()+60000))continue;
   var iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   var l=(par[iso]||[]).slice().sort(function(a,b){return (a.key===CFG.key?0:1)-(b.key===CFG.key?0:1)||String(a.h||'99').localeCompare(String(b.h||'99'))});
   if(!l.length)continue;
   var seen={},u=[];l.forEach(function(e){var c=titreDe(e);if(!seen[c]){seen[c]=1;u.push(e)}});
   var corps=u.slice(0,3).map(function(e){return '• '+titreDe(e)+heure(e.h)}).join('\n')+(u.length>3?t.m(u.length-3):'');
   N.push({id:1000+k,title:t.t+' · '+u.length,body:corps,largeBody:corps,schedule:{at:d,allowWhileIdle:true},extra:{d:iso}})}
  return N}
 var tm=null;
 function prog(){clearTimeout(tm);tm=setTimeout(async function(){
  try{var p=await LN.getPending();if(p&&p.notifications&&p.notifications.length)await LN.cancel({notifications:p.notifications.map(function(n){return{id:n.id}})});
   if(get()!=='on')return;var ok=await LN.checkPermissions();if(ok.display!=='granted')return;
   var N=plan();if(N.length)await LN.schedule({notifications:N});window.__notifPlan=N;
  }catch(err){console.warn('notif',err)}},800)}
 // ---- interface : question au premier lancement + interrupteur en bas de page ----
 function pied(){var b=document.getElementById('notifBtn');
  if(!b){var f=document.querySelector('footer');if(!f)return;b=document.createElement('button');b.id='notifBtn';b.type='button';
   b.style.cssText='display:block;margin:10px auto 4px;background:none;border:1px solid currentColor;border-radius:18px;padding:6px 14px;color:inherit;font:inherit;font-size:13px;cursor:pointer;opacity:.9';
   b.onclick=function(){if(get()==='on'){set('off');pied();prog()}else activer()};f.insertBefore(b,f.firstChild)}
  b.textContent=get()==='on'?x().on:x().off}
 async function activer(){var r;try{r=await LN.requestPermissions()}catch(e){r={display:'denied'}}
  if(r.display==='granted'){set('on');essai()}else{set('off');alert(x().den)}pied();prog()}
 // notification d'essai 5 secondes après l'activation : les sorties d'aujourd'hui (ou de demain)
 async function essai(){try{var par=liste(),t=x(),d=new Date(),iso=function(z){return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0')};
  var l=par[iso(d)]||[];if(!l.length){d.setDate(d.getDate()+1);l=par[iso(d)]||[]}
  var corps=l.length?l.slice(0,3).map(function(e){return '• '+titreDe(e)+heure(e.h)}).join('\n')+(l.length>3?t.m(l.length-3):''):'✓';
  await LN.schedule({notifications:[{id:999,title:'DunkerqueInTheAir · '+l.length,body:corps,largeBody:corps,schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]})}catch(e){console.warn('essai',e)}}
 function question(){if(get())return;
  if(document.querySelector('.ov.on')){setTimeout(question,2500);return}
  var o=document.createElement('div');o.className='ov on';o.id='ovN';var t=x();
  o.innerHTML='<div class="sheet"><h3 style="text-align:center;margin:0 0 8px">'+t.q+'</h3><p style="text-align:center;margin:8px 0 4px">'+t.p+'</p><button class="cta" type="button" id="nY">'+t.y+'</button><button class="cta alt" type="button" id="nN">'+t.n+'</button></div>';
  document.body.appendChild(o);
  document.getElementById('nY').onclick=function(){o.remove();activer()};
  document.getElementById('nN').onclick=function(){o.remove();set('off');pied()}}
 // recalcul après chaque affichage (langue, envies, « Où ? », nouvelles données)
 var R=window.render;if(typeof R==='function'){window.render=function(){var r=R.apply(this,arguments);try{pied()}catch(e){}prog();return r}}
 function go(){pied();prog();setTimeout(question,4000)}
 if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
