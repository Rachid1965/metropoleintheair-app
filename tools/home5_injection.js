(()=>{
const cm=document.querySelector('.CodeMirror').CodeMirror;let v=cm.getValue();
if(v.includes('id="ita-home-de"'))return 'déjà fait';
sessionStorage.setItem('_CI_BACKUP_DEES',v);
const log=[];
function rep(a,b){const n=v.split(a).length-1;if(n!==1){log.push('X '+n+' '+a.slice(0,60));return}v=v.replace(a,b)}
const tpl=id=>{const i=v.indexOf('<template id="'+id+'">');return v.slice(i,v.indexOf('</template>',i)+11)};
const EN=tpl('ita-home-en');
const FLAG={fr:'<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#0055a4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ef4135"/></svg>Français',
en:'<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="itaGb"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#itaGb)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>English',
nl:'<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#21468b"/><rect width="3" height="1.333" fill="#fff"/><rect width="3" height=".667" fill="#ae1c28"/></svg>Nederlands',
de:'<svg viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="3" fill="#FFCE00"/><rect width="5" height="2" fill="#DD0000"/><rect width="5" height="1" fill="#000"/></svg>Deutsch',
es:'<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#AA151B"/><rect y=".5" width="3" height="1" fill="#F1BF00"/></svg>Español'};
const PF=L=>'<div class="pf">'+['fr','en','nl','de','es'].map(k=>'<a class="lk'+(k===L?' on':'')+'" href="/?lang='+k+'" lang="'+k+'"><span>'+FLAG[k]+'</span></a>').join('')+'</div>';
const R={de:[
["What's in the air in your city","Was in Ihrer Stadt in der Luft liegt"],
["Tell us what you love, we'll tell you where, when and how to get there.","Sagen Sie uns, was Ihnen gefällt, und wir sagen Ihnen, wo, wann und wie Sie hinkommen."],
["✦ Our editions","✦ Unsere Ausgaben"],
["Paris and inner suburbs","Paris und innerer Ring"],[">London<",">London<"],[">Brussels<",">Brüssel<"],["Bruxelles · 19 municipalities","Bruxelles · 19 Gemeinden"],
["Lille metropolitan area (Lille, Roubaix, Tourcoing…)","Metropole Lille"],["Lille metropolitan area:","Metropole Lille:"],["Lille metropolitan area","Metropole Lille"],["Lyon metropolitan area","Metropole Lyon"],["Strasbourg metropolitan area","Metropole Straßburg"],["Toulouse metropolitan area","Metropole Toulouse"],["Bordeaux metropolitan area","Metropole Bordeaux"],["Nantes metropolitan area","Metropole Nantes"],
["Strasbourg, Schiltigheim, Illkirch…","Straßburg, Schiltigheim, Illkirch…"],
["Your language","Ihre Sprache"],["Your city","Ihre Stadt"],['aria-label="City"','aria-label="Stadt"'],["See the guide ✦","Zum Guide ✦"],
["Issue no. 1: 16 to 30 December 2026 · events are listed in French for now, a full English edition is on its way","Nr. 1 · auf Deutsch, viele Veranstaltungstitel stammen aus französischen Quellen"],
["What you'll find","Was Sie finden"],["A guide made for you","Ein Guide nach Maß"],
["Local, visiting or planning a trip; with family, friends or as a couple; culture, concerts, markets or good food: the app sorts it out for you.","Von hier, zu Besuch oder auf Reiseplanung; mit Familie, Freunden oder zu zweit; Kultur, Konzerte, Märkte oder gutes Essen: Die App sortiert für Sie."],
["“For you”, every day","„Für Sie“, jeden Tag"],["The best ideas for the coming days, with the reason each one is suggested: family-friendly, free, close to you.","Die besten Ideen für die nächsten Tage, jeweils mit dem Grund: familienfreundlich, kostenlos, in Ihrer Nähe."],
["Alerts that respect you","Benachrichtigungen mit Respekt"],["Only if you want them: two messages a week at most, never at night.","Nur wenn Sie wollen: höchstens zwei Nachrichten pro Woche, nie nachts."],
["Map and agenda","Karte und Agenda"],["Venues and restaurants on a map, search by day, time and type of outing, current exhibitions.","Orte und Restaurants auf der Karte, Suche nach Tag, Uhrzeit und Art des Ausflugs, laufende Ausstellungen."],
["Choose your city","Wählen Sie Ihre Stadt"],[">Also:<",">Außerdem:<"],["Other cities are already on the runway ✈","Weitere Städte stehen schon auf der Startbahn ✈"],
["Read now","Jetzt lesen"],["The metropolitan agenda is live","Die Agenda der Metropolen ist online"],
["Highlights, a day-by-day agenda for the next 30 days then the whole year month by month, outings map and good food in nine towns. <b>Updated 3 times a day</b>: smaller events are added as they come.","Höhepunkte, eine Agenda Tag für Tag für die nächsten 30 Tage, dann das ganze Jahr Monat für Monat, Ausgehkarte und gute Adressen. <b>3-mal täglich aktualisiert</b>: kleinere Termine kommen laufend hinzu."],
["See MetropoleInTheAir","MetropoleInTheAir ansehen"],["RoubaixInTheAir is already live","RoubaixInTheAir ist schon online"],
["The Roubaix outings guide: new issue every Monday, updated daily, in French, English and Dutch.","Der Ausgehguide für Roubaix: jeden Montag eine neue Ausgabe, täglich aktualisiert, auf Französisch, Englisch und Niederländisch."],
["See RoubaixInTheAir","RoubaixInTheAir ansehen"],["Be told when the app launches","Benachrichtigung zum App-Start"],
["Write to us and we'll send a single message the day the mobile app opens. Your address will be used for nothing else.","Schreiben Sie uns, und wir senden eine einzige Nachricht am Tag, an dem die mobile App startet. Ihre Adresse wird für nichts anderes verwendet."],
[">Notify me<",">Benachrichtigen Sie mich<"],["Organising an event?","Sie organisieren eine Veranstaltung?"],
["Concert, exhibition, workshop, market… Add it for free: once reviewed, it appears in the guide in French, English and Dutch.","Konzert, Ausstellung, Workshop, Markt… Kostenlos eintragen: nach Prüfung erscheint sie im Guide, in fünf Sprachen."],
["On OpenAgenda (free account)","Auf OpenAgenda (kostenloses Konto)"],["No account: our form","Ohne Konto: unser Formular"],
["Tourist office, city or cultural venue?","Fremdenverkehrsamt, Stadt oder Kulturort?"],["Your events belong in the app. We'll present the guide in twenty minutes.","Ihre Veranstaltungen gehören in die App. Wir stellen Ihnen den Guide in zwanzig Minuten vor."],
["Request a presentation","Präsentation anfragen"]],
es:[
["What's in the air in your city","Lo que se respira en su ciudad"],
["Tell us what you love, we'll tell you where, when and how to get there.","Díganos qué le gusta y le diremos dónde, cuándo y cómo llegar."],
["✦ Our editions","✦ Nuestras ediciones"],
["Paris and inner suburbs","París y primera corona"],[">Paris<",">París<"],[">London<",">Londres<"],[">Brussels<",">Bruselas<"],["Bruxelles · 19 municipalities","Bruxelles · 19 municipios"],
["Lille metropolitan area (Lille, Roubaix, Tourcoing…)","Metrópolis de Lille"],["Lille metropolitan area:","Metrópolis de Lille:"],["Lille metropolitan area","Metrópolis de Lille"],["Lyon metropolitan area","Metrópolis de Lyon"],["Strasbourg metropolitan area","Metrópolis de Estrasburgo"],["Toulouse metropolitan area","Metrópolis de Toulouse"],["Bordeaux metropolitan area","Metrópolis de Burdeos"],["Nantes metropolitan area","Metrópolis de Nantes"],
["Strasbourg, Schiltigheim, Illkirch…","Estrasburgo, Schiltigheim, Illkirch…"],["Bordeaux, Mérignac…","Burdeos, Mérignac…"],
["Your language","Su idioma"],["Your city","Su ciudad"],['aria-label="City"','aria-label="Ciudad"'],["See the guide ✦","Ver la guía ✦"],
["Issue no. 1: 16 to 30 December 2026 · events are listed in French for now, a full English edition is on its way","n.º 1 · en español, muchos títulos de eventos proceden de fuentes en francés"],
["What you'll find","Lo que encontrará"],["A guide made for you","Una guía a su medida"],
["Local, visiting or planning a trip; with family, friends or as a couple; culture, concerts, markets or good food: the app sorts it out for you.","De aquí, de paso o preparando un viaje; en familia, con amigos o en pareja; cultura, conciertos, mercados o buena mesa: la aplicación lo ordena por usted."],
["“For you”, every day","«Para usted», cada día"],["The best ideas for the coming days, with the reason each one is suggested: family-friendly, free, close to you.","Las mejores ideas para los próximos días, con el motivo de cada sugerencia: en familia, gratis, cerca de usted."],
["Alerts that respect you","Avisos que le respetan"],["Only if you want them: two messages a week at most, never at night.","Solo si lo desea: dos mensajes por semana como máximo, nunca de noche."],
["Map and agenda","Mapa y agenda"],["Venues and restaurants on a map, search by day, time and type of outing, current exhibitions.","Lugares y restaurantes en un mapa, búsqueda por día, hora y tipo de plan, exposiciones en curso."],
["Choose your city","Elija su ciudad"],[">Also:<",">También:<"],["Other cities are already on the runway ✈","Otras ciudades ya esperan en la pista de despegue ✈"],
["Read now","Para leer ya"],["The metropolitan agenda is live","La agenda de las metrópolis está en línea"],
["Highlights, a day-by-day agenda for the next 30 days then the whole year month by month, outings map and good food in nine towns. <b>Updated 3 times a day</b>: smaller events are added as they come.","Lo más destacado, una agenda día a día durante los próximos 30 días y después todo el año mes a mes, mapa de planes y buenas mesas. <b>Actualizada 3 veces al día</b>: los eventos pequeños se añaden sobre la marcha."],
["See MetropoleInTheAir","Ver MetropoleInTheAir"],["RoubaixInTheAir is already live","RoubaixInTheAir ya está en línea"],
["The Roubaix outings guide: new issue every Monday, updated daily, in French, English and Dutch.","La guía de ocio de Roubaix: nuevo número cada lunes, actualizada a diario, en francés, inglés y neerlandés."],
["See RoubaixInTheAir","Ver RoubaixInTheAir"],["Be told when the app launches","Aviso del lanzamiento de la aplicación"],
["Write to us and we'll send a single message the day the mobile app opens. Your address will be used for nothing else.","Escríbanos y le enviaremos un único mensaje el día en que abra la aplicación móvil. Su dirección no se usará para nada más."],
[">Notify me<",">Avísenme<"],["Organising an event?","¿Organiza un evento?"],
["Concert, exhibition, workshop, market… Add it for free: once reviewed, it appears in the guide in French, English and Dutch.","Concierto, exposición, taller, mercado… Añádalo gratis: tras la verificación, aparece en la guía en cinco idiomas."],
["On OpenAgenda (free account)","En OpenAgenda (cuenta gratuita)"],["No account: our form","Sin cuenta: nuestro formulario"],
["Tourist office, city or cultural venue?","¿Oficina de turismo, ciudad o lugar cultural?"],["Your events belong in the app. We'll present the guide in twenty minutes.","Sus eventos tienen su sitio en la aplicación. Le presentamos la guía en veinte minutos."],
["Request a presentation","Solicitar una presentación"]]};
const mk=L=>{let t=EN.replace('<template id="ita-home-en">','<template id="ita-home-'+L+'">').split('lang=en&').join('lang='+L+'&').split('?lang=en"').join('?lang='+L+'"').replace('name="lang" value="en"','name="lang" value="'+L+'"');
 for(const [a,b] of R[L]){if(!t.includes(a)){log.push(L+' manque: '+a.slice(0,50));continue}t=t.split(a).join(b)}
 return t};
const DE=mk('de'),ES=mk('es');
// remplacer le sélecteur de langue dans les 5 modèles
const fixPF=(t,L)=>t.replace(/<div class="pf">[\s\S]*?<\/div><input type="hidden"/,PF(L)+'<input type="hidden"');
for(const L of ['fr','en','nl']){const id=L==='fr'?'ita-home':'ita-home-'+L;const t=tpl(id);v=v.replace(t,fixPF(t,L))}
const NL=tpl('ita-home-nl');v=v.replace(NL,NL+'\n'+fixPF(DE,'de')+'\n'+fixPF(ES,'es'));
// scripts
rep("if(['fr','en','nl'].indexOf(LG)<0)LG='fr';","if(['fr','en','nl','de','es'].indexOf(LG)<0)LG='fr';");
rep('var W={fr:"Où dormir",en:"Where to stay",nl:"Overnachten"};','var W={fr:"Où dormir",en:"Where to stay",nl:"Overnachten",de:"Übernachten",es:"Dónde dormir"};');
rep("return ['fr','en','nl'].indexOf(q)<0?'fr':q}","return ['fr','en','nl','de','es'].indexOf(q)<0?'fr':q}");
rep('nl:{t:"MetropoleInTheAir op uw telefoon",b:"Installeren",i:"Tik op Delen ↑ en dan „Zet op beginscherm”",x:"Sluiten"}};','nl:{t:"MetropoleInTheAir op uw telefoon",b:"Installeren",i:"Tik op Delen ↑ en dan „Zet op beginscherm”",x:"Sluiten"},de:{t:"MetropoleInTheAir auf Ihrem Telefon",b:"Installieren",i:"Tippen Sie auf Teilen ↑ und dann „Zum Home-Bildschirm“",x:"Schließen"},es:{t:"MetropoleInTheAir en su teléfono",b:"Instalar",i:"Toque Compartir ↑ y luego «Añadir a pantalla de inicio»",x:"Cerrar"}};');
rep("lang==='nl'?'Wat er leeft in uw stad':","lang==='nl'?'Wat er leeft in uw stad':lang==='de'?'Was in Ihrer Stadt in der Luft liegt':lang==='es'?'Lo que se respira en su ciudad':");
rep("n:'Uw adres dient alleen hiervoor.'}}[L]||null;","n:'Uw adres dient alleen hiervoor.'},\nde:{t:': bald!',p:'Hinterlassen Sie Ihre E-Mail: Wir schreiben Ihnen ein einziges Mal, am Tag, an dem diese Ausgabe startet. Jede Anmeldung zählt als Stimme.',ph:'ihre@e-mail.de',b:'Benachrichtigen Sie mich',ok:'Danke! Wir schreiben Ihnen am Starttag.',oka:'Danke! Die Website öffnet sich, um Ihre Anmeldung zu speichern.',bad:'Unvollständige E-Mail-Adresse.',er:'Senden fehlgeschlagen. Bitte versuchen Sie es gleich noch einmal.',x:'Schließen',w:'Wird gesendet…',n:'Ihre Adresse dient nur diesem Zweck.'},\nes:{t:': ¡próximamente!',p:'Deje su correo: le escribiremos una sola vez, el día en que abra esta edición. Cada inscripción cuenta como un voto.',ph:'su@correo.es',b:'Avísenme',ok:'¡Gracias! Le escribiremos el día de la apertura.',oka:'¡Gracias! La web se abre para registrar su inscripción.',bad:'Dirección de correo incompleta.',er:'No se pudo enviar. Inténtelo de nuevo en un momento.',x:'Cerrar',w:'Enviando…',n:'Su dirección solo sirve para esto.'}}[L]||null;");
window._NV5=v;
return [v.length,log];
})()
