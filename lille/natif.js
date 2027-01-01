/* MetropoleInTheAir-Lille – fonctions réservées à l'appli Android (1/01/2027, comme Dunkerque).
   Notifications locales : chaque matin à 10 h, les sorties du jour ; pour l'habitant qui a choisi sa commune, celles de sa commune d'abord.
   Programmées sur le téléphone, 14 jours à l'avance, recalculées à chaque ouverture. Aucun serveur. Sur le web, ce fichier ne fait rien. */
(function(){
 var C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
 var LN=C.Plugins&&C.Plugins.LocalNotifications;if(!LN)return;
 var HUB='https://app.metropoleintheair.com',K='mel_notif';
 function get(k){try{return localStorage.getItem(k||K)}catch(e){return null}}function set(v){try{localStorage.setItem(K,v)}catch(e){}}
 var TX={
  fr:{q:'🔔 Les sorties du jour, chaque matin ?',p:"Chaque matin à 10 h, un petit message avec les sorties du jour dans la métropole (ou dans votre commune si vous l'avez choisie). Rien d'autre. Vous pourrez arrêter à tout moment, en bas de l'appli.",y:'Oui, me prévenir',n:'Non merci',on:'🔔 Notifications : activées · arrêter',off:'🔕 Notifications : désactivées · activer',t:"Aujourd'hui dans la métropole",tc:"Aujourd'hui à ",m:function(n){return ' … et '+n+(n>1?' autres':' autre')},den:"Les notifications sont bloquées pour cette appli. Autorisez-les dans les réglages du téléphone (Applis › MetropoleInTheAir-Lille › Notifications)."},
  en:{q:"🔔 Today's outings, every morning?",p:"Every morning at 10 am, a short message with today's outings in the metropolis (or in your town if you chose one). Nothing else. You can stop at any time, at the bottom of the app.",y:'Yes, notify me',n:'No thanks',on:'🔔 Notifications: on · turn off',off:'🔕 Notifications: off · turn on',t:'Today in the Lille metropolis',tc:'Today in ',m:function(n){return ' … and '+n+' more'},den:'Notifications are blocked for this app. Allow them in your phone settings (Apps › MetropoleInTheAir-Lille › Notifications).'},
  nl:{q:'🔔 Elke ochtend de uitjes van de dag?',p:'Elke ochtend om 10 uur een kort bericht met de uitjes van vandaag in de metropool (of in uw gemeente als u die koos). Verder niets. U kunt altijd stoppen, onderaan de app.',y:'Ja, graag',n:'Nee, bedankt',on:'🔔 Meldingen: aan · uitzetten',off:'🔕 Meldingen: uit · aanzetten',t:'Vandaag in de metropool Rijsel',tc:'Vandaag in ',m:function(n){return ' … en nog '+n},den:'Meldingen zijn geblokkeerd voor deze app. Sta ze toe in de instellingen van uw telefoon.'},
  de:{q:'🔔 Jeden Morgen die Ausflüge des Tages?',p:'Jeden Morgen um 10 Uhr eine kurze Nachricht mit den heutigen Veranstaltungen in der Metropole (oder in Ihrer Gemeinde). Sonst nichts. Sie können jederzeit unten in der App aufhören.',y:'Ja, benachrichtigen',n:'Nein danke',on:'🔔 Benachrichtigungen: an · ausschalten',off:'🔕 Benachrichtigungen: aus · einschalten',t:'Heute in der Metropole Lille',tc:'Heute in ',m:function(n){return ' … und '+n+' weitere'},den:'Benachrichtigungen sind für diese App gesperrt. Erlauben Sie sie in den Telefoneinstellungen.'},
  es:{q:'🔔 ¿Las salidas del día, cada mañana?',p:'Cada mañana a las 10, un breve mensaje con las salidas de hoy en la metrópoli (o en su municipio si lo eligió). Nada más. Puede pararlo cuando quiera, al pie de la app.',y:'Sí, avisarme',n:'No, gracias',on:'🔔 Notificaciones: activadas · desactivar',off:'🔕 Notificaciones: desactivadas · activar',t:'Hoy en la metrópoli de Lille',tc:'Hoy en ',m:function(n){return ' … y '+n+' más'},den:'Las notificaciones están bloqueadas para esta app. Permítalas en los ajustes del teléfono.'}};
 function lang(){var l=(document.documentElement.lang||'fr').slice(0,2);return TX[l]?l:'fr'}
 function x(){return TX[lang()]}
 function iso(z){return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0')}
 var EV=null,NOMS={};
 function charger(){if(EV)return Promise.resolve(EV);
  return Promise.all([fetch(HUB+'/data/live/mel.json?t='+Math.floor(Date.now()/36e5)).then(function(r){return r.json()}).catch(function(){return {}}),
   fetch(HUB+'/data/ajouts/mel.json?t='+Math.floor(Date.now()/36e5)).then(function(r){return r.json()}).catch(function(){return []})]).then(function(a){
   var L=[],P=(a[0]&&a[0].places)||{};
   ((a[0]&&a[0].events)||[]).forEach(function(e){var fin=e[9];if(fin&&fin!==e[0])return;var p=P[e[3]]||[];L.push({d:e[0],h:e[1],t:e[2],c:p[1]||''})});
   (a[1]||[]).forEach(function(e){if(e.fin&&e.fin!==e.d)return;if(e.commune&&e.key)NOMS[e.key]=e.commune;L.push({d:e.d,h:e.h,t:e.t,c:e.key||'',en:e.en,nl:e.nl,de:e.de,es:e.es})});
   try{[].forEach.call(document.querySelectorAll('#cities button[data-c]'),function(b){if(b.dataset.c.indexOf('t_')!==0)NOMS[b.dataset.c]=(b.querySelector('.nm')||b).textContent.trim()})}catch(e){}
   EV=L;return L})}
 function titreDe(e){var l=lang();return (l!=='fr'&&e[l])||e.t}
 function heure(h){return h?' ('+h.replace(':','h')+')':''}
 function duJour(L,d){var com=get('mel-profil')==='habitant'?get('mel-commune'):'',l=L.filter(function(e){return e.d===d});
  if(com){var m=l.filter(function(e){return e.c===com});if(m.length)return {l:m,com:com}}return {l:l,com:''}}
 function corps(l){var t=x(),seen={},u=[];l.sort(function(a,b){return String(a.h||'99').localeCompare(String(b.h||'99'))}).forEach(function(e){var c=titreDe(e);if(!seen[c]){seen[c]=1;u.push(e)}});
  return {n:u.length,txt:u.slice(0,3).map(function(e){return '• '+titreDe(e)+heure(e.h)}).join('\n')+(u.length>3?t.m(u.length-3):'')}}
 function titre(r){var t=x();return r.com&&NOMS[r.com]?t.tc+NOMS[r.com]:t.t}
 function plan(L){var N=[],now=new Date();
  for(var k=0;k<14;k++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k,10,0,0);if(d<=new Date(now.getTime()+60000))continue;
   var r=duJour(L,iso(d));if(!r.l.length)continue;var c=corps(r.l);
   N.push({id:1000+k,title:titre(r)+' · '+c.n,body:c.txt,largeBody:c.txt,schedule:{at:d,allowWhileIdle:true},extra:{d:iso(d)}})}return N}
 var tm=null;
 function prog(){clearTimeout(tm);tm=setTimeout(async function(){
  try{var p=await LN.getPending();if(p&&p.notifications&&p.notifications.length)await LN.cancel({notifications:p.notifications.map(function(n){return{id:n.id}})});
   if(get()!=='on')return;var ok=await LN.checkPermissions();if(ok.display!=='granted')return;
   var N=plan(await charger());if(N.length)await LN.schedule({notifications:N});window.__notifPlan=N}catch(err){console.warn('notif',err)}},800)}
 function pied(){var b=document.getElementById('notifBtn');
  if(!b){var f=document.querySelector('footer');if(!f)return;b=document.createElement('button');b.id='notifBtn';b.type='button';
   b.style.cssText='display:block;margin:10px auto 4px;background:none;border:1px solid currentColor;border-radius:18px;padding:6px 14px;color:inherit;font:inherit;font-size:13px;cursor:pointer;opacity:.9';
   b.onclick=function(){if(get()==='on'){set('off');pied();prog()}else activer()};f.insertBefore(b,f.firstChild)}
  b.textContent=get()==='on'?x().on:x().off}
 async function activer(){var r;try{r=await LN.requestPermissions()}catch(e){r={display:'denied'}}
  if(r.display==='granted'){set('on');essai()}else{set('off');alert(x().den)}pied();prog()}
 async function essai(){try{var L=await charger(),d=new Date(),r=duJour(L,iso(d));if(!r.l.length){d.setDate(d.getDate()+1);r=duJour(L,iso(d))}
  var c=r.l.length?corps(r.l):{n:0,txt:'✓'};
  await LN.schedule({notifications:[{id:999,title:titre(r)+' · '+c.n,body:c.txt,largeBody:c.txt,schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]})}catch(e){console.warn('essai',e)}}
 function question(){if(get())return;var po=document.getElementById('ptOv');if(po&&!po.hidden){setTimeout(question,2500);return}
  var o=document.createElement('div');o.id='ovN';var t=x();
  o.style.cssText='position:fixed;inset:0;z-index:99998;background:rgba(11,29,58,.84);display:flex;align-items:center;justify-content:center;padding:20px';
  o.innerHTML='<div style="max-width:420px;width:100%;background:#fff;color:#14223b;border-radius:18px;padding:20px;text-align:center;font-family:system-ui,sans-serif"><h3 style="margin:0 0 8px">'+t.q+'</h3><p style="margin:8px 0 14px;font-size:15px">'+t.p+'</p><button type="button" id="nY" style="width:100%;padding:12px;border:0;border-radius:14px;background:#7a1633;color:#fff;font:700 16px system-ui;margin-bottom:8px;cursor:pointer">'+t.y+'</button><button type="button" id="nN" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:14px;background:#fff;color:#14223b;font:600 15px system-ui;cursor:pointer">'+t.n+'</button></div>';
  document.body.appendChild(o);
  document.getElementById('nY').onclick=function(){o.remove();activer()};document.getElementById('nN').onclick=function(){o.remove();set('off');pied()}}
 try{new MutationObserver(function(){pied()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}catch(e){}
 window.addEventListener('storage',prog);document.addEventListener('melprofil',prog);
 function go(){pied();prog();setTimeout(question,6000)}
 if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
