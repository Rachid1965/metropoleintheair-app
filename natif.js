/* MetropoleInTheAir – fonctions réservées à l'appli Android/iPhone (21/12/2026). Sur le web, ce fichier ne fait rien.
   Notifications locales : chaque matin à 10 h, les sorties du jour de la métropole choisie (et de la ville choisie dans « Où ? »),
   triées selon « Mes envies ». Programmées sur le téléphone 14 jours à l'avance, recalculées à chaque ouverture. Aucun serveur. */
(function(){
 var Cp=window.Capacitor;if(!Cp||!Cp.isNativePlatform||!Cp.isNativePlatform())return;
 var LN=Cp.Plugins&&Cp.Plugins.LocalNotifications;if(!LN)return;
 var K='ita_notif';function get(){try{return localStorage.getItem(K)}catch(e){return null}}function set(v){try{localStorage.setItem(K,v)}catch(e){}}
 var NOMS={gand:['Gand','Ghent','Gent','Gent','Gante'],anvers:['Anvers','Antwerp','Antwerpen','Antwerpen','Amberes'],marseille:['Marseille','Marseille','Marseille','Marseille','Marsella'],nice:['Nice','Nice','Nice','Nizza','Niza'],barcelone:['Barcelone','Barcelona','Barcelona','Barcelona','Barcelona'],madrid:['Madrid','Madrid','Madrid','Madrid','Madrid'],newyork:['New York','New York','New York','New York','Nueva York'],lille:['Lille','Lille','Rijsel','Lille','Lille'],paris:['Paris','Paris','Parijs','Paris','París'],londres:['Londres','London','Londen','London','Londres'],bruxelles:['Bruxelles','Brussels','Brussel','Brüssel','Bruselas'],lyon:['Lyon','Lyon','Lyon','Lyon','Lyon'],strasbourg:['Strasbourg','Strasbourg','Straatsburg','Straßburg','Estrasburgo'],nantes:['Nantes','Nantes','Nantes','Nantes','Nantes'],toulouse:['Toulouse','Toulouse','Toulouse','Toulouse','Toulouse'],bordeaux:['Bordeaux','Bordeaux','Bordeaux','Bordeaux','Burdeos'],montpellier:['Montpellier','Montpellier','Montpellier','Montpellier','Montpellier']};
 var LI=['fr','en','nl','de','es'];
 var TX={
  fr:{q:'🔔 Les sorties du jour, chaque matin ?',p:'Chaque matin à 10 h, un petit message avec les sorties du jour qui correspondent à vos envies. Rien d\'autre. Vous pourrez arrêter à tout moment, en bas de l\'appli.',y:'Oui, me prévenir',n:'Non merci',on:'🔔 Notifications : activées · arrêter',off:'🔕 Notifications : désactivées · activer',t:'Aujourd\'hui à ',m:function(n){return ' … et '+n+(n>1?' autres':' autre')},den:'Les notifications sont bloquées pour cette appli. Autorisez-les dans les réglages du téléphone (Applis › MetropoleInTheAir › Notifications).'},
  en:{q:'🔔 Today\'s outings, every morning?',p:'Every morning at 10 am, a short message with today\'s outings that match your interests. Nothing else. You can stop at any time, at the bottom of the app.',y:'Yes, notify me',n:'No thanks',on:'🔔 Notifications: on · turn off',off:'🔕 Notifications: off · turn on',t:'Today in ',m:function(n){return ' … and '+n+' more'},den:'Notifications are blocked for this app. Allow them in your phone settings (Apps › MetropoleInTheAir › Notifications).'},
  nl:{q:'🔔 Elke ochtend de uitjes van de dag?',p:'Elke ochtend om 10 uur een kort bericht met de uitjes van vandaag die bij uw interesses passen. Verder niets. U kunt altijd stoppen, onderaan de app.',y:'Ja, graag',n:'Nee, bedankt',on:'🔔 Meldingen: aan · uitzetten',off:'🔕 Meldingen: uit · aanzetten',t:'Vandaag in ',m:function(n){return ' … en nog '+n},den:'Meldingen zijn geblokkeerd voor deze app. Sta ze toe in de instellingen van uw telefoon (Apps › MetropoleInTheAir › Meldingen).'},
  de:{q:'🔔 Jeden Morgen die Ausflüge des Tages?',p:'Jeden Morgen um 10 Uhr eine kurze Nachricht mit den heutigen Veranstaltungen, die zu Ihren Interessen passen. Sonst nichts. Sie können jederzeit unten in der App aufhören.',y:'Ja, benachrichtigen',n:'Nein danke',on:'🔔 Benachrichtigungen: an · ausschalten',off:'🔕 Benachrichtigungen: aus · einschalten',t:'Heute in ',m:function(n){return ' … und '+n+' weitere'},den:'Benachrichtigungen sind für diese App gesperrt. Erlauben Sie sie in den Telefoneinstellungen (Apps › MetropoleInTheAir › Benachrichtigungen).'},
  es:{q:'🔔 ¿Las salidas del día, cada mañana?',p:'Cada mañana a las 10, un breve mensaje con las salidas de hoy que encajan con sus intereses. Nada más. Puede pararlo cuando quiera, al pie de la app.',y:'Sí, avisarme',n:'No, gracias',on:'🔔 Notificaciones: activadas · desactivar',off:'🔕 Notificaciones: desactivadas · activar',t:'Hoy en ',m:function(n){return ' … y '+n+' más'},den:'Las notificaciones están bloqueadas para esta app. Permítalas en los ajustes del teléfono (Apps › MetropoleInTheAir › Notificaciones).'}};
 function lang(){var l=(document.documentElement.lang||'fr').slice(0,2);return TX[l]?l:'fr'}
 function x(){return TX[lang()]}
 function metro(){var b=document.querySelector('#mets [data-m][aria-pressed=true]');if(b)return b.dataset.m;try{return localStorage.getItem('ita-metro')||'lille'}catch(e){return 'lille'}}
 function data(m){var G=window.ITA_G||{};return m==='lille'?G:(G.DS&&G.DS[m])||null}
 function prof(){try{return JSON.parse(localStorage.getItem('mita-profil')||'null')}catch(e){return null}}
 // même calcul que « Pour vous » dans le guide
 function score(t,free,fam,p){var s=0;if(p.likes&&p.likes.indexOf(t)>=0)s+=3;if(p.with==='famille')s+=fam?2:-3;if(p.budget==='free')s+=free?2:-2;if(p.with==='amis'&&(t==='spec'||t==='fete'))s+=1;if(p.with==='couple'&&(t==='spec'||t==='expo'||t==='cine'))s+=1;return s}
 function titre(e){var l=lang();if(l==='en'&&e[10])return e[10];if(l==='nl'&&e[11])return e[11];var D=((window.ITA_G||{}).TRAD||{})[l];return (l!=='fr'&&D&&D[e[2]])||e[2]}
 function heure(h){if(!h)return '';var l=lang(),p=String(h).split(':'),H=+p[0],M=p[1]||'00';
  if(l==='en')return ' ('+((H%12)||12)+(M!=='00'?':'+M:'')+(H<12?' am':' pm')+')';if(l==='nl')return ' ('+H+'.'+M+' u)';if(l==='de')return ' ('+H+'.'+M+' Uhr)';if(l==='es')return ' ('+H+':'+M+')';return ' ('+H+' h'+(M!=='00'?' '+M:'')+')'}
 function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function liste(){var out={},m=metro(),d=data(m);if(!d||!d.E)return out;var P=d.P||{},C=d.C||{},fv=document.getElementById('fv'),city=fv?fv.value:'',p=prof();
  var cityOf=function(k){return P[k]?P[k][1]:(C[k]?k:'')};
  d.E.forEach(function(e){var dd=String(e[0]);if(e[9]&&e[9]>dd)return;if(city&&cityOf(e[3])!==city)return;
   var s=p?score(e[7],e[5],e[6],p):(e[7]==='spec'||e[7]==='fete'?3:1);if(p&&s<3)return;(out[dd]=out[dd]||[]).push({e:e,s:s})});return out}
 function lieu(){var m=metro(),fv=document.getElementById('fv'),k=LI.indexOf(lang());if(fv&&fv.value&&fv.selectedIndex>0)return fv.options[fv.selectedIndex].text;return (NOMS[m]||[m])[k]||m}
 function corps(l){var t=x(),seen={},u=[],pf=prof()||{},fam=pf.with==='famille',rg=function(h){if(!h)return 3;if(fam)return h>='10:00'&&h<'18:00'?0:h>='18:00'?1:2;return h>='18:00'?0:h>='10:00'?1:2};l.filter(function(z){return !/fermeture|ferm[ée]e?s? |annul|report[ée]|complet\b|closed|cancel/i.test(z.e[2])}).sort(function(a,b){var ha=String(a.e[1]||''),hb=String(b.e[1]||''),pa=rg(ha),pb=rg(hb);return b.s-a.s||pa-pb||(ha||'99').localeCompare(hb||'99')}).forEach(function(z){var c=titre(z.e);if(!seen[c]){seen[c]=1;u.push(z.e)}});
  return {n:u.length,txt:u.slice(0,3).map(function(e){return '• '+titre(e)+heure(e[1])}).join('\n')+(u.length>3?t.m(u.length-3):'')}}
 function plan(){var par=liste(),N=[],now=new Date(),t=x(),lu=lieu();
  for(var k=0;k<14;k++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k,10,0,0);if(d<=new Date(now.getTime()+60000))continue;
   var l=par[iso(d)]||[];if(!l.length)continue;var c=corps(l);
   N.push({id:2000+k,title:t.t+lu+' · '+c.n,body:c.txt,largeBody:c.txt,schedule:{at:d,allowWhileIdle:true},extra:{d:iso(d)}})}
  return N}
 var tm=null;
 function prog(){clearTimeout(tm);tm=setTimeout(async function(){
  try{var p=await LN.getPending();if(p&&p.notifications&&p.notifications.length)await LN.cancel({notifications:p.notifications.map(function(n){return{id:n.id}})});
   if(get()!=='on')return;var ok=await LN.checkPermissions();if(ok.display!=='granted')return;
   var N=plan();if(N.length)await LN.schedule({notifications:N});window.__notifPlan=N}catch(err){console.warn('notif',err)}},1500)}
 function pied(){var b=document.getElementById('notifBtn');
  if(!b){var f=document.querySelector('footer');if(!f)return;b=document.createElement('button');b.id='notifBtn';b.type='button';
   b.style.cssText='display:block;margin:10px auto 6px;background:none;border:1px solid currentColor;border-radius:18px;padding:6px 14px;color:inherit;font:inherit;font-size:13px;cursor:pointer;opacity:.9';
   b.onclick=function(){if(get()==='on'){set('off');pied();prog()}else activer()};f.insertBefore(b,f.firstChild)}
  b.textContent=get()==='on'?x().on:x().off}
 async function activer(){var r;try{r=await LN.requestPermissions()}catch(e){r={display:'denied'}}
  if(r.display==='granted'){set('on');essai()}else{set('off');alert(x().den)}pied();prog()}
 // notification d'essai 5 secondes après l'activation : les sorties d'aujourd'hui (ou de demain)
 async function essai(){try{var par=liste(),d=new Date(),l=par[iso(d)]||[];if(!l.length){d.setDate(d.getDate()+1);l=par[iso(d)]||[]}
  var c=l.length?corps(l):{n:0,txt:'✓'};
  await LN.schedule({notifications:[{id:1999,title:'MetropoleInTheAir · '+c.n,body:c.txt,largeBody:c.txt,schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]})}catch(e){console.warn('essai',e)}}
 function question(){if(get())return;
  if(document.querySelector('.ov.on,#ob:not([hidden]),.modal.on')){setTimeout(question,3000);return}
  var t=x(),o=document.createElement('div');o.id='ovNotif';
  o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(5,14,30,.6);display:flex;align-items:flex-end;justify-content:center';
  o.innerHTML='<div style="background:#fffaf0;color:#14223b;border-radius:18px 18px 0 0;padding:22px 20px 26px;max-width:520px;width:100%;font-family:system-ui,sans-serif;box-shadow:0 -6px 30px rgba(0,0,0,.25)"><h3 style="margin:0 0 8px;font-size:19px;text-align:center">'+t.q+'</h3><p style="margin:6px 0 16px;text-align:center;line-height:1.45">'+t.p+'</p><button type="button" id="nY" style="display:block;width:100%;min-height:48px;border:0;border-radius:12px;background:#e9c46a;color:#0b1d3a;font:700 16px system-ui,sans-serif;margin-bottom:8px">'+t.y+'</button><button type="button" id="nN" style="display:block;width:100%;min-height:44px;border:1px solid #c9b78a;border-radius:12px;background:none;color:#14223b;font:15px system-ui,sans-serif">'+t.n+'</button></div>';
  document.body.appendChild(o);
  document.getElementById('nY').onclick=function(){o.remove();activer()};
  document.getElementById('nN').onclick=function(){o.remove();set('off');pied()}}
 // recalcul : ouverture, retour dans l'appli, changement de métropole, de ville, de langue ou d'envies
 document.addEventListener('visibilitychange',function(){if(!document.hidden)prog()});
 document.addEventListener('change',function(e){if(e.target&&e.target.id==='fv')prog()});
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#mets [data-m],#ob,.langs,[data-lang]'))setTimeout(function(){pied();prog()},600)});
 window.addEventListener('storage',prog);
 function go(){pied();prog();setTimeout(prog,6000);setTimeout(question,5000)}
 if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
