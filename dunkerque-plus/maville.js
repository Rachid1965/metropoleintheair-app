/* « Ma ville » – démo InTheAir pour Dunkerque (alertes, bus en temps réel, signalements, actualités, démarches, autres applis) */
(function(){
'use strict';
var HUB='https://app.metropoleintheair.com',TR=HUB+'/data/transport/dunkerque',RT='https://gtfs.bus-tracker.fr/gtfs-rt/dunkerque/',ANN=HUB+'/data/annonces/dunkerque-plus.json?t='+Date.now();
var GAS='https://script.google.com/macros/s/AKfycbyGNOEDKj1JVKk47_Gn5YK5wxc9kTmdZgY9qIVQZR6jlzIgsBS8Kd5t_J0hm1i0akcX/exec';/* web app Google Apps Script : annonces de la mairie + signalements avec photo */
var W3K='09d4d30a-9031-46b8-bd32-2218b05c0e62';
function lg(){return String(document.documentElement.lang||'fr').slice(0,2)}
var D={
 titre:['Ma ville','My city','Mijn stad','Meine Stadt','Mi ciudad'],
 intro:['Les services de la ville, au même endroit que vos sorties.','City services, in the same place as your outings.','De diensten van de stad, op dezelfde plek als uw uitjes.','Die Dienste der Stadt, am selben Ort wie Ihre Ausflüge.','Los servicios de la ciudad, en el mismo lugar que sus salidas.'],
 bus:['Bus en temps réel','Live buses','Bussen live','Busse in Echtzeit','Autobuses en tiempo real'],
 sig:['Signaler un problème','Report a problem','Een probleem melden','Ein Problem melden','Señalar un problema'],
 act:['Actualités','News','Nieuws','Aktuelles','Noticias'],
 dem:['Démarches','Online services','Online diensten','Online-Dienste','Trámites'],
 app:['Autres applis','Other apps','Andere apps','Andere Apps','Otras apps'],
 gratuit:["Bus gratuits 7 j/7 sur tout le réseau DK'BUS.","Buses are free 7 days a week on the whole DK'BUS network.","Bussen zijn 7 dagen per week gratis op het hele DK'BUS-net.","Busse sind auf dem ganzen DK'BUS-Netz 7 Tage die Woche kostenlos.","Autobuses gratuitos 7 días a la semana en toda la red DK'BUS."],
 cherche:['Nom de l\'arrêt (ex. : Gare, Malo…)','Stop name (e.g. Gare, Malo…)','Naam van de halte (bv. Gare, Malo…)','Haltestelle (z. B. Gare, Malo…)','Nombre de la parada (p. ej. Gare, Malo…)'],
 autour:['📍 Arrêts autour de moi','📍 Stops near me','📍 Haltes in de buurt','📍 Haltestellen in meiner Nähe','📍 Paradas cerca de mí'],
 prochains:['Prochains passages','Next departures','Volgende vertrekken','Nächste Abfahrten','Próximas salidas'],
 direct:['en direct','live','live','live','en directo'],
 theo:['horaire prévu','scheduled','gepland','geplant','horario previsto'],
 dans:['dans','in','over','in','en'],
 aucun:['Aucun passage prévu.','No departure scheduled.','Geen vertrek gepland.','Keine Abfahrt geplant.','Ninguna salida prevista.'],
 mnt:['maintenant','now','nu','jetzt','ahora'],
 demain:['demain','tomorrow','morgen','morgen','mañana'],
 src:["Horaires : DK'BUS – CUD (ODbL) ; temps réel : Bus Tracker.","Timetables: DK'BUS – CUD (ODbL); live data: Bus Tracker.","Dienstregeling: DK'BUS – CUD (ODbL); live: Bus Tracker.","Fahrpläne: DK'BUS – CUD (ODbL); Echtzeit: Bus Tracker.","Horarios: DK'BUS – CUD (ODbL); tiempo real: Bus Tracker."],
 theme:['Thème','Topic','Onderwerp','Thema','Tema'],
 desc:['Décrivez le problème','Describe the problem','Beschrijf het probleem','Beschreiben Sie das Problem','Describa el problema'],
 pos:['📍 Ajouter ma position','📍 Add my location','📍 Mijn locatie toevoegen','📍 Meinen Standort hinzufügen','📍 Añadir mi ubicación'],
 photo:['📷 Ajouter une photo','📷 Add a photo','📷 Foto toevoegen','📷 Foto hinzufügen','📷 Añadir una foto'],
 mail:['Votre e-mail (facultatif, pour le suivi)','Your e-mail (optional, for follow-up)','Uw e-mail (optioneel)','Ihre E-Mail (optional)','Su correo (opcional)'],
 env:['Envoyer le signalement','Send the report','Melding versturen','Meldung senden','Enviar'],
 cud:['Ou directement sur signalements.cud.fr ↗','Or directly on signalements.cud.fr ↗','Of rechtstreeks op signalements.cud.fr ↗','Oder direkt auf signalements.cud.fr ↗','O directamente en signalements.cud.fr ↗'],
 merci:['Merci ! Votre signalement est bien envoyé.','Thank you! Your report has been sent.','Bedankt! Uw melding is verstuurd.','Danke! Ihre Meldung wurde gesendet.','¡Gracias! Su señalamiento ha sido enviado.'],
 demo:['Démo : le signalement arrive chez InTheAir. En service, il irait directement au service de la CUD.','Demo: the report goes to InTheAir. In service, it would go straight to the CUD department.','Demo: de melding gaat naar InTheAir. In gebruik gaat ze rechtstreeks naar de dienst van de CUD.','Demo: Die Meldung geht an InTheAir. Im Betrieb ginge sie direkt an die zuständige Stelle der CUD.','Demo: el aviso llega a InTheAir. En servicio, iría directamente al servicio de la CUD.'],
 manque:['Choisissez un thème et décrivez le problème.','Choose a topic and describe the problem.','Kies een onderwerp en beschrijf het probleem.','Wählen Sie ein Thema und beschreiben Sie das Problem.','Elija un tema y describa el problema.'],
 rgpd:['Vos informations servent seulement à traiter ce signalement.','Your information is only used to handle this report.','Uw gegevens dienen alleen om deze melding te behandelen.','Ihre Angaben dienen nur der Bearbeitung dieser Meldung.','Sus datos solo sirven para tratar este aviso.'],
 son:['Sondage','Poll','Peiling','Umfrage','Encuesta'],
 nosond:['Pas de sondage en cours.','No poll at the moment.','Momenteel geen peiling.','Zurzeit keine Umfrage.','No hay encuestas en curso.'],
 avote:['Merci, votre réponse est prise en compte.','Thank you, your answer has been recorded.','Bedankt, uw antwoord is geregistreerd.','Danke, Ihre Antwort wurde gespeichert.','Gracias, su respuesta ha sido registrada.'],
 vote1:['réponse','answer','antwoord','Antwort','respuesta'],
 votes:['réponses','answers','antwoorden','Antworten','respuestas'],
 sondn:['Une réponse par téléphone. Anonyme.','One answer per phone. Anonymous.','Eén antwoord per telefoon. Anoniem.','Eine Antwort pro Telefon. Anonym.','Una respuesta por teléfono. Anónima.'],
 noact:['Pas d\'actualité pour le moment.','No news at the moment.','Momenteel geen nieuws.','Zurzeit keine Neuigkeiten.','Sin noticias por ahora.'],
 srv:['Services utiles','Useful places','Nuttige adressen','Nützliche Orte','Lugares útiles'],
 tous:['Tout','All','Alles','Alle','Todo'],
 yaller:['Y aller','Directions','Route','Route','Cómo llegar'],
 osm:['Données : © contributeurs OpenStreetMap (ODbL).','Data: © OpenStreetMap contributors (ODbL).','Gegevens: © OpenStreetMap-bijdragers (ODbL).','Daten: © OpenStreetMap-Mitwirkende (ODbL).','Datos: © colaboradores de OpenStreetMap (ODbL).'],
 plus:['Voir plus','Show more','Meer tonen','Mehr anzeigen','Ver más'],
 intro3:['Les services de votre ville, au même endroit : alertes, bus, signalements, démarches.','Your city services in one place: alerts, buses, reports, online services.','De diensten van uw stad op één plek: waarschuwingen, bussen, meldingen, online diensten.','Die Dienste Ihrer Stadt an einem Ort: Warnungen, Busse, Meldungen, Online-Dienste.','Los servicios de su ciudad en un solo lugar: alertas, autobuses, avisos, trámites.'],
 sous:['La ville au quotidien','Your city, every day','Uw stad, elke dag','Ihre Stadt im Alltag','Su ciudad, cada día'],
 pratique:['Infos pratiques','Practical info','Praktische info','Praktische Infos','Información práctica'],
 intro2:['Bus, services utiles et alertes pendant votre séjour.','Buses, useful places and alerts during your stay.','Bussen, nuttige adressen en waarschuwingen tijdens uw verblijf.','Busse, nützliche Orte und Warnungen während Ihres Aufenthalts.','Autobuses, lugares útiles y alertas durante su estancia.'],
 qui:['Vous habitez ici ou vous êtes de passage ?','Do you live here or are you visiting?','Woont u hier of bent u op bezoek?','Wohnen Sie hier oder sind Sie zu Besuch?','¿Vive aquí o está de paso?'],
 hab:["🏠 J'habite ici","🏠 I live here","🏠 Ik woon hier","🏠 Ich wohne hier","🏠 Vivo aquí"],
 vis:['🧳 Je suis de passage','🧳 I am visiting','🧳 Ik ben op bezoek','🧳 Ich bin zu Besuch','🧳 Estoy de paso'],
 chg:['Changer','Change','Wijzigen','Ändern','Cambiar'],
 fermer:['Fermer','Close','Sluiten','Schließen','Cerrar'],
 mes:['Mes signalements','My reports','Mijn meldingen','Meine Meldungen','Mis avisos'],
 num:['Votre numéro de suivi','Your tracking number','Uw volgnummer','Ihre Vorgangsnummer','Su número de seguimiento'],
 suivre:['Suivez-le dans « Mes signalements », juste au-dessus.','Follow it in "My reports", just above.','Volg het in "Mijn meldingen", hierboven.','Verfolgen Sie sie unter „Meine Meldungen“ weiter oben.','Sígalo en «Mis avisos», justo arriba.'],
 st_recu:['🟡 Reçu','🟡 Received','🟡 Ontvangen','🟡 Eingegangen','🟡 Recibido'],
 st_transmis:['🔵 Transmis au service','🔵 Forwarded to the department','🔵 Doorgestuurd naar de dienst','🔵 An die Fachstelle weitergeleitet','🔵 Transmitido al servicio'],
 st_traite:['✅ Traité','✅ Dealt with','✅ Afgehandeld','✅ Erledigt','✅ Resuelto'],
 st_inconnu:['⚪ Plus suivi (effacé après un an)','⚪ No longer tracked (deleted after a year)','⚪ Niet meer gevolgd (na een jaar gewist)','⚪ Nicht mehr verfolgt (nach einem Jahr gelöscht)','⚪ Ya sin seguimiento (borrado tras un año)'],
 st_att:['… mise à jour','… updating','… bijwerken','… wird aktualisiert','… actualizando'],
 envoye:['Envoyé le','Sent on','Verstuurd op','Gesendet am','Enviado el'],
 motmairie:['Message de la mairie','Message from the town hall','Bericht van het gemeentehuis','Nachricht der Stadtverwaltung','Mensaje del ayuntamiento'],
 mesn:['Vous êtes prévenu à chaque étape : par notification si les alertes sont activées, par e-mail si vous l’avez laissé. Aucun compte à créer : la liste reste sur ce téléphone.','You are notified at each step: by notification if alerts are on, by e-mail if you left one. No account needed: the list stays on this phone.','U wordt bij elke stap verwittigd: met een melding als waarschuwingen aan staan, per e-mail als u die opgaf. Geen account nodig: de lijst blijft op deze telefoon.','Sie werden bei jedem Schritt informiert: per Mitteilung, wenn Warnungen aktiv sind, per E-Mail, wenn Sie eine angegeben haben. Kein Konto nötig: die Liste bleibt auf diesem Telefon.','Se le avisa en cada paso: por notificación si las alertas están activadas, por correo si lo dejó. Sin cuenta: la lista se queda en este teléfono.'],
 oublier:['Retirer de la liste','Remove from the list','Uit de lijst halen','Aus der Liste entfernen','Quitar de la lista']
};
var THEMES=[['🚧','Voirie – Signalisation','Roads – Signs','Wegen – Verkeersborden','Straßen – Beschilderung','Vías – Señalización'],['🌳','Espaces verts – Cimetières','Green spaces – Cemeteries','Groen – Begraafplaatsen','Grünflächen – Friedhöfe','Zonas verdes – Cementerios'],['🗑️','Déchets','Waste','Afval','Abfall','Residuos'],['🧹','Propreté urbaine – Sanitaires','Cleanliness – Toilets','Netheid – Toiletten','Sauberkeit – Toiletten','Limpieza – Aseos'],['💧','Eau – Assainissement','Water – Sewage','Water – Riolering','Wasser – Abwasser','Agua – Saneamiento'],['🚌','Transport – Stationnement','Transport – Parking','Vervoer – Parkeren','Verkehr – Parken','Transporte – Aparcamiento'],['💡','Éclairage public – Feux tricolores','Street lights – Traffic lights','Straatverlichting – Verkeerslichten','Beleuchtung – Ampeln','Alumbrado – Semáforos'],['🐾','Animal','Animal','Dier','Tier','Animal'],['🛝','Mobilier urbain – Jeux','Street furniture – Playgrounds','Straatmeubilair – Speeltuinen','Stadtmobiliar – Spielplätze','Mobiliario urbano – Juegos']];
var DEM=[['🗂️','Faire une démarche administrative','https://demarches.cud.fr/'],['🏗️',"Faire une demande d'urbanisme",'https://urbanisme-cud.pu.sirap.com/recherche-commune'],['🛠️','Faire un signalement (site de la CUD)','https://signalements.cud.fr/'],['🎟️','Réserver une activité','https://activites.cud.fr/'],['🧒',"Espace enfance (Dunkerque)",'https://enfance.ville-dunkerque.fr/dunkerque/espace-citoyens/'],['👵','Portail senior (Dunkerque)','https://www.dunkerque-seniors.fr/dunkerque/'],['🇫🇷','Service-Public.fr (papiers, état civil…)','https://www.service-public.fr/']];
var SC={mairie:['🏛️','Mairies','Town halls','Gemeentehuizen','Rathäuser','Ayuntamientos'],decheterie:['♻️','Déchetteries','Recycling centres','Recyclageparken','Wertstoffhöfe','Puntos limpios'],pharmacie:['💊','Pharmacies','Pharmacies','Apotheken','Apotheken','Farmacias'],sante:['🏥','Hôpitaux et cliniques','Hospitals','Ziekenhuizen','Krankenhäuser','Hospitales'],poste:['📮','La Poste','Post offices','Postkantoren','Postämter','Correos'],police:['👮','Police','Police','Politie','Polizei','Policía'],bibliotheque:['📚','Bibliothèques','Libraries','Bibliotheken','Bibliotheken','Bibliotecas'],toilettes:['🚻','Toilettes publiques','Public toilets','Openbare toiletten','Öffentliche Toiletten','Aseos públicos'],recharge:['🔌','Bornes de recharge','EV charging','Laadpalen','Ladesäulen','Puntos de recarga'],velo:['🚲','Vélos en libre-service','Bike sharing','Deelfietsen','Leihräder','Bicis compartidas'],parking:['🅿️','Parkings','Car parks','Parkeerplaatsen','Parkplätze','Aparcamientos']};
var APPS=[["🚌","DK'BUS Live – horaires en temps réel","https://play.google.com/store/search?q=DK%27BUS%20Live&c=apps"],["🚐","DK'BUS@ la demande – transport à la demande","https://apps.apple.com/fr/app/id1589913686"],["🅿️","Whoosh! – payer son stationnement","https://play.google.com/store/search?q=Whoosh%20stationnement&c=apps"],["🎭","DK Sorties – agenda de la CUD","https://www.dunkerque-sorties.fr/"]];
function t(k){var a=D[k]||[k];return a[{fr:0,en:1,nl:2,de:3,es:4}[lg()]||0]||a[0]}
function ix(){return {fr:0,en:1,nl:2,de:3,es:4}[lg()]||0}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nom(s){s=String(s).toLowerCase().replace(/(^|[\s\-'(./])([a-zàâçéèêëîïôûùüÿœ])/g,function(m,a,b){return a+b.toUpperCase()});return s.replace(/\bDe\b/g,'de').replace(/\bDu\b/g,'du').replace(/\bDes\b/g,'des').replace(/\bLa\b(?=\s)/g,'la').replace(/^la/,'La').replace(/\bD'/g,"d'").replace(/\bL'(?=[a-zé])/g,"l'").replace(/^d'/,"D'").replace(/^l'/,"L'")}
var css=document.createElement('style');css.textContent=
'#mvAl{display:none;margin:10px 12px 0;border-radius:14px;padding:11px 14px 11px 44px;position:relative;font:500 14px/1.35 Inter,sans-serif;color:#fff;background:#c62828;box-shadow:0 3px 10px rgba(0,0,0,.15)}#mvAl.o{background:#ef6c00}#mvAl.j{background:#f9a825;color:#2a2000}#mvAl:before{content:"⚠️";position:absolute;left:13px;top:10px;font-size:20px}#mvAl b{display:block;font-size:15px}#mvAl button{position:absolute;right:8px;top:6px;background:none;border:0;color:inherit;font-size:18px;cursor:pointer}'+
'.mvT{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px;margin:4px 0 8px}.mvT button{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid var(--line);background:#fff;border-radius:14px;padding:12px;font:600 14px Inter,sans-serif;color:var(--ink);cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.05)}.mvT button span{font-size:24px}.mvT button.on{border-color:var(--navy2);background:#eaf5f8;box-shadow:inset 0 0 0 1px var(--navy2)}'+
'.mvP{display:none;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:8px}.mvP.on{display:block}.mvP h4{margin:0 0 8px;font:700 15px Inter,sans-serif;color:var(--navy)}.mvP .n{font-size:12.5px;color:var(--muted);margin:6px 0}'+
'.mvP input[type=search],.mvP select,.mvP textarea,.mvP input[type=email]{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:10px;font:15px Inter,sans-serif;margin:4px 0 8px;background:#fff;color:var(--ink)}.mvP textarea{min-height:84px}'+
'.mvB{display:inline-block;border:0;border-radius:20px;padding:9px 14px;font:600 13.5px Inter,sans-serif;background:var(--navy);color:#fff;cursor:pointer;margin:2px 4px 6px 0;text-decoration:none}.mvB.l{background:#eef4f6;color:var(--navy)}'+
'.mvS{border-top:1px solid var(--line);padding:9px 2px;cursor:pointer}.mvS b{font-size:14.5px}.mvS small{display:block;color:var(--muted)}.mvS .ln{display:inline-block;min-width:24px;text-align:center;border-radius:6px;padding:1px 5px;margin:3px 3px 0 0;font:700 12px Inter,sans-serif}'+
'.mvD{display:flex;align-items:center;gap:9px;padding:7px 0;border-top:1px solid var(--line)}.mvD .ln{min-width:30px;text-align:center;border-radius:7px;padding:3px 6px;font:700 13px Inter,sans-serif}.mvD .d{flex:1;font-size:13.5px}.mvD .h{text-align:right;font:700 15px Inter,sans-serif}.mvD .h small{display:block;font:500 11px Inter,sans-serif;color:var(--muted)}.mvD .h small.rt{color:#2e7d32}.mvD .h small.rt:before{content:"● "}'+
'.mvL a{display:flex;gap:10px;align-items:center;padding:10px 4px;border-top:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:14.5px}.mvL a span{font-size:20px}.mvL a:after{content:"↗";margin-left:auto;color:var(--muted)}'+
'.mvA{border-top:1px solid var(--line);padding:10px 2px}.mvA small{color:var(--muted)}.mvA b{display:block;margin:2px 0;font-size:15px}.mvA p{margin:4px 0;font-size:14px}'+
'.mvC{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.mvC button{border:1px solid var(--line);background:#fff;border-radius:18px;padding:6px 10px;font:500 13px Inter,sans-serif;cursor:pointer;color:var(--ink)}.mvC button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.mvV{border-top:1px solid var(--line);padding:9px 2px}.mvV b{font-size:14.5px}.mvV small{display:block;color:var(--muted);font-size:12.5px}.mvV a{font-size:13px;margin-right:10px}.mvQ{background:#fff7e0;border:1px solid #f0d58a;border-radius:14px;padding:12px;margin:0 0 10px}.mvQ b{display:block;margin-bottom:8px;font-size:15px}.mvChg{font-size:13px;margin-left:6px}#mvPh img{max-width:140px;border-radius:10px;margin:4px 0;display:block}.mvOk{background:#e8f5e9;color:#1b5e20;border-radius:10px;padding:10px;margin:6px 0;font-weight:600}.mvKo{background:#fdecea;color:#b71c1c;border-radius:10px;padding:10px;margin:6px 0}.mvMes{border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:8px 10px;margin:4px 0 14px}.mvMes h5{margin:2px 0 6px;font-size:16px}.mvSi{padding:8px 0;border-top:1px solid rgba(127,127,127,.25)}.mvSi:first-of-type{border-top:0}.mvSi .h{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}.mvEt{font-size:14px;font-weight:600;border-radius:999px;padding:2px 10px;background:#fff6d6;color:#6b4f00}.mvEt.e_transmis{background:#e3f0ff;color:#0d47a1}.mvEt.e_traite{background:#e8f5e9;color:#1b5e20}.mvEt.e_inconnu{background:#eee;color:#444}.mvCo{margin:6px 0 0;padding:6px 8px;border-left:3px solid currentColor;font-size:14px}.mvX{background:none;border:0;color:inherit;text-decoration:underline;font-size:13px;padding:6px 0;min-height:32px;cursor:pointer}';
document.head.appendChild(css);
var hdr=document.querySelector('header');var al=document.createElement('div');al.id='mvAl';hdr.insertAdjacentElement('afterend',al);
var sec=document.createElement('details');sec.className='sec';sec.id='maville';sec.open=true;sec.setAttribute('translate','no');
var anchor=document.getElementById('chercher');anchor.parentNode.insertBefore(sec,anchor);
var FORM=window.MV_FORMULE||'complete';
function getMode(){try{var q=new URLSearchParams(location.search).get('mode');if(q==='habitant'||q==='visiteur'){localStorage.setItem('mv_mode',q);return q}return localStorage.getItem('mv_mode')||''}catch(e){return ''}}
var MODE=FORM==='ville'?'habitant':getMode();
function setMode(m){MODE=m;try{localStorage.setItem('mv_mode',m)}catch(e){}window.MV_MODE=m;try{document.dispatchEvent(new CustomEvent('mvmode',{detail:m}))}catch(e){};place();draw();try{window.goatcounter&&goatcounter.count({path:'profil-'+m+'-dunkerque-plus',event:true})}catch(e){}}
window.MV_MODE=MODE;
function place(){var vis=MODE==='visiteur',a=document.getElementById(vis?'pour-vous':'chercher');if(!a)return;if(vis)a.insertAdjacentElement('afterend',sec);else a.parentNode.insertBefore(sec,a)}
if(FORM==='ville'){var hs=document.createElement('style');hs.textContent='.hero h1,.hero p,#profTags,#btnProf,#ov,main>details.sec:not(#maville):not(#durable),#sport,.ouw{display:none!important}.hero{padding-bottom:12px}';document.head.appendChild(hs);try{document.querySelectorAll('main>details.sec').forEach(function(d){if(d.id!=='maville'&&d.id!=='durable')d.style.display='none'})}catch(e){}}
var ANNS=null,STOPS=null,ROUTES=null,RTD=null,cur='',curStop=null;
function draw(){
 var i=ix();
 var vis=MODE==='visiteur',ask=!MODE&&FORM!=='ville',TL=vis?[['bus','🚌'],['srv','📍'],['app','📲']]:[['bus','🚌'],['srv','📍'],['sig','🛠️'],['act','📰'],['son','🗳️'],['dem','📋'],['app','📲']];
 if(vis&&['sig','act','son','dem'].indexOf(cur)>=0)cur='';
 sec.innerHTML='<summary><span class="ic">'+(vis?'🧭':'🏛️')+'</span><span class="h">'+t(vis?'pratique':'titre')+'</span><span class="c"></span></summary><div class="body">'+
 (ask?'<div class="mvQ"><b>'+t('qui')+'</b><div><button type="button" class="mvB" data-m="habitant">'+t('hab')+'</button><button type="button" class="mvB l" data-m="visiteur">'+t('vis')+'</button></div></div>':'')+
 '<p class="intro">'+t(FORM==='ville'?'intro3':vis?'intro2':'intro')+(FORM!=='ville'&&MODE?' <a href="#" class="mvChg">'+(vis?t('hab'):t('vis'))+'</a>':'')+'</p><div class="mvT">'+
 TL.map(function(x){return '<button type="button" data-p="'+x[0]+'" class="'+(cur===x[0]?'on':'')+'"><span>'+x[1]+'</span>'+t(x[0])+'</button>'}).join('')+'</div>'+
 '<div class="mvP" id="mvP_bus"><h4>🚌 '+t('bus')+'</h4><div class="n">'+t('gratuit')+'</div><input type="search" id="mvQ" placeholder="'+esc(t('cherche'))+'"><button type="button" class="mvB l" id="mvGeo">'+t('autour')+'</button><div id="mvSl"></div><div id="mvDep"></div><div class="n">'+t('src')+'</div></div>'+
 '<div class="mvP" id="mvP_srv"><h4>📍 '+t('srv')+'</h4><div id="mvSc" class="mvC"></div><button type="button" class="mvB l" id="mvSg">'+t('autour')+'</button><div id="mvMap" style="height:260px;border-radius:12px;margin:6px 0;display:none"></div><div id="mvSv"></div><div class="n">'+t('osm')+'</div></div>'+
 '<div class="mvP" id="mvP_sig"><h4>🛠️ '+t('sig')+'</h4><div id="mvMes"></div><label>'+t('theme')+'<select id="mvTh"><option value=""></option>'+THEMES.map(function(x,k){return '<option value="'+k+'">'+x[0]+' '+esc(x[1+i])+'</option>'}).join('')+'</select></label><label>'+t('desc')+'<textarea id="mvDs"></textarea></label><button type="button" class="mvB l" id="mvPos">'+t('pos')+'</button><label class="mvB l" style="position:relative;overflow:hidden">'+t('photo')+'<input type="file" accept="image/*" capture="environment" id="mvFi" style="position:absolute;opacity:0;inset:0"></label><div id="mvPo" class="n"></div><div id="mvPh"></div><input type="email" id="mvEm" placeholder="'+esc(t('mail'))+'"><div class="n">'+t('rgpd')+'</div><button type="button" class="mvB" id="mvGo">'+t('env')+'</button><a class="mvB l" href="https://signalements.cud.fr/" target="_blank" rel="noopener">'+t('cud')+'</a><div id="mvRes"></div><div class="n">'+t('demo')+'</div></div>'+
 '<div class="mvP" id="mvP_act"><h4>📰 '+t('act')+'</h4><div id="mvAct"></div></div>'+
 '<div class="mvP" id="mvP_son"><h4>🗳️ '+t('son')+'</h4><div id="mvSon"></div><div class="n">'+t('sondn')+'</div></div>'+
 '<div class="mvP mvL" id="mvP_dem"><h4>📋 '+t('dem')+'</h4>'+DEM.map(function(x){return '<a href="'+x[2]+'" target="_blank" rel="noopener"><span>'+x[0]+'</span>'+esc(x[1])+'</a>'}).join('')+'</div>'+
 '<div class="mvP mvL" id="mvP_app"><h4>📲 '+t('app')+'</h4>'+APPS.map(function(x){return '<a href="'+x[2]+'" target="_blank" rel="noopener"><span>'+x[0]+'</span>'+esc(x[1])+'</a>'}).join('')+'</div></div>';
 sec.querySelectorAll('.mvQ button').forEach(function(b){b.onclick=function(){setMode(b.dataset.m)}});var cg=sec.querySelector('.mvChg');if(cg)cg.onclick=function(e){e.preventDefault();setMode(MODE==='visiteur'?'habitant':'visiteur')};
 sec.querySelectorAll('.mvT button').forEach(function(b){b.onclick=function(){cur=cur===b.dataset.p?'':b.dataset.p;show();if(cur==='bus')loadStops();if(cur==='act')drawAct();if(cur==='son')drawSon();if(cur==='srv')loadSrv()}});
 show();bindBus();bindSig();if(cur==='srv')loadSrv();if(cur==='act')drawAct();if(cur==='son')drawSon();if(curStop)openStop(curStop);
}
function show(){sec.querySelectorAll('.mvT button').forEach(function(b){b.classList.toggle('on',b.dataset.p===cur)});sec.querySelectorAll('.mvP').forEach(function(p){p.classList.toggle('on',p.id==='mvP_'+cur)})}
/* ---------- alertes et actualités ---------- */
function loadAnn(){function fic(){return fetch(ANN).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})}
 (GAS?fetch(GAS+'?t='+Date.now()).then(function(r){return r.json()}).then(function(j){if(!j||(!j.alertes&&!j.actus))throw 0;return j}).catch(fic):fic()).then(function(j){ANNS=j||{};drawAl();if(cur==='act')drawAct();if(cur==='son')drawSon()})}
function tr(o){if(!o)return '';if(typeof o==='string')return o;return o[lg()]||o.fr||''}
function drawAl(){var d0=new Date(),now=new Date(d0.getTime()-d0.getTimezoneOffset()*60000).toISOString().slice(0,16),l=(ANNS&&ANNS.alertes||[]).filter(function(a){return a.actif!==false&&(!a.du||a.du<=now)&&(!a.au||a.au>=now)});
 var a=l[0];if(!a){al.style.display='none';return}
 try{if(sessionStorage.getItem('mvAl_'+a.id))return}catch(e){}
 al.className=a.niveau==='orange'?'o':a.niveau==='jaune'?'j':'';al.innerHTML='<b>'+esc(tr(a.titre))+'</b>'+esc(tr(a.texte))+(a.lien?' <a href="'+esc(a.lien)+'" target="_blank" rel="noopener" style="color:inherit;font-weight:700">↗</a>':'')+'<button type="button" aria-label="'+t('fermer')+'">✕</button>';al.style.display='block';
 al.querySelector('button').onclick=function(){al.style.display='none';try{sessionStorage.setItem('mvAl_'+a.id,1)}catch(e){}}}
function drawAct(){var b=document.getElementById('mvAct');if(!b)return;var l=(ANNS&&ANNS.actus)||[];
 b.innerHTML=l.length?l.map(function(a){return '<div class="mvA"><small>'+esc(new Date(a.date+'T12:00').toLocaleDateString(lg(),{day:'numeric',month:'long'}))+'</small><b>'+esc(tr(a.titre))+'</b><p>'+esc(tr(a.texte))+'</p>'+(a.lien?'<a href="'+esc(a.lien)+'" target="_blank" rel="noopener">↗ '+esc(a.source||'')+'</a>':'')+'</div>'}).join(''):'<p class="n">'+t('noact')+'</p>'}
function drawSon(){var b=document.getElementById('mvSon');if(!b)return;var l=(ANNS&&ANNS.sondages)||[];
 if(!l.length){b.innerHTML='<p class="n">'+t('nosond')+'</p>';return}
 b.innerHTML=l.map(function(q){var v=null;try{v=localStorage.getItem('mv_vote_'+q.id)}catch(e){}var tot=q.res.reduce(function(a,x){return a+x},0);
  return '<div class="mvA" data-q="'+esc(q.id)+'"><b>'+esc(tr(q.question))+'</b>'+(v===null?q.choix.map(function(c,k){return '<button type="button" class="mvB l mvVo" data-k="'+k+'" style="display:block;width:100%;text-align:left;margin:6px 0">'+esc(tr(c))+'</button>'}).join(''):
  q.choix.map(function(c,k){var pc=tot?Math.round(100*q.res[k]/tot):0;return '<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>'+(String(k)===v?'✔ ':'')+esc(tr(c))+'</span><b>'+pc+' %</b></div><div style="background:var(--line);border-radius:6px;height:8px"><div style="background:var(--navy);width:'+pc+'%;height:8px;border-radius:6px"></div></div></div>'}).join('')+'<small>'+tot+' '+t(tot>1?'votes':'vote1')+'</small>')+'</div>'}).join('');
 b.querySelectorAll('.mvVo').forEach(function(x){x.onclick=function(){var box=x.closest('[data-q]'),id=box.dataset.q,k=+x.dataset.k;box.querySelectorAll('.mvVo').forEach(function(y){y.disabled=true});
  fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({type:'vote',id:id,choix:k,langue:lg()})}).then(function(r){return r.json()}).then(function(j){if(!j||!j.success)throw 0;try{localStorage.setItem('mv_vote_'+id,String(k))}catch(e){}
   ANNS.sondages.forEach(function(q){if(q.id===id)q.res=j.res});drawSon();try{window.goatcounter&&goatcounter.count({path:'sondage-dunkerque-plus',event:true})}catch(e){}}).catch(function(){box.querySelectorAll('.mvVo').forEach(function(y){y.disabled=false})})}})}
/* ---------- bus ---------- */
function loadStops(cb){if(STOPS){cb&&cb();return}Promise.all([fetch(TR+'/stops.json').then(function(r){return r.json()}),fetch(TR+'/routes.json').then(function(r){return r.json()})]).then(function(a){
 var g={};a[0].forEach(function(s){var k=s[1];(g[k]=g[k]||{n:k,ids:[],lat:s[2],lon:s[3],l:{}});g[k].ids.push(s[0]);s[4].forEach(function(r){g[k].l[r]=1})});STOPS=Object.keys(g).map(function(k){return g[k]});ROUTES=a[1];cb&&cb()}).catch(function(){})}
function badge(r){var x=ROUTES[r]||[r,'#1f4fa8','#fff'];return '<span class="ln" style="background:'+x[1]+';color:'+x[2]+'">'+esc(x[0])+'</span>'}
function listStops(l){var d=document.getElementById('mvSl');d.innerHTML=l.slice(0,8).map(function(s,k){return '<div class="mvS" data-k="'+STOPS.indexOf(s)+'"><b>'+esc(nom(s.n))+'</b>'+(s.dist!=null?' <small style="display:inline">· '+(s.dist<1000?Math.round(s.dist/10)*10+' m':(s.dist/1000).toFixed(1)+' km')+'</small>':'')+'<small>'+Object.keys(s.l).sort(function(a,b){return (ROUTES[a]||[a])[0].localeCompare((ROUTES[b]||[b])[0],'fr',{numeric:true})}).map(badge).join('')+'</small></div>'}).join('');
 d.querySelectorAll('.mvS').forEach(function(e){e.onclick=function(){openStop(STOPS[+e.dataset.k])}})}
function norm(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function bindBus(){var q=document.getElementById('mvQ');if(!q)return;q.oninput=function(){var v=norm(q.value.trim());if(v.length<2){document.getElementById('mvSl').innerHTML='';return}loadStops(function(){listStops(STOPS.filter(function(s){return norm(s.n).indexOf(v)>=0}).map(function(s){s.dist=null;return s}))})};
 document.getElementById('mvGeo').onclick=function(){navigator.geolocation&&navigator.geolocation.getCurrentPosition(function(p){loadStops(function(){var la=p.coords.latitude,lo=p.coords.longitude;STOPS.forEach(function(s){var dx=(s.lon-lo)*111320*Math.cos(la*Math.PI/180),dy=(s.lat-la)*110540;s.dist=Math.sqrt(dx*dx+dy*dy)});listStops(STOPS.slice().sort(function(a,b){return a.dist-b.dist}))})},function(){},{enableHighAccuracy:true,timeout:10000})}}
/* GTFS-RT : petit lecteur protobuf (trip_id -> retard/heure par arrêt) */
function pb(buf){var p=0,u=buf;function vi(){var r=0,m=1,b;do{b=u[p++];r+=(b&127)*m;m*=128}while(b&128);return r}
 function msg(end,fn){while(p<end){var k=vi(),f=Math.floor(k/8),w=k&7;if(w===2){var l=vi(),e=p+l;fn(f,w,p,e);p=e}else if(w===0){fn(f,w,vi())}else if(w===5){p+=4}else if(w===1){p+=8}else return}}
 var out={};function sint(v){return v>2147483647?v-4294967296:v}
 msg(u.length,function(f,w,s,e){if(f!==2||w!==2)return;var sv=p;p=s;msg(e,function(f2,w2,s2,e2){if(f2!==3||w2!==2)return;var sv2=p;p=s2;var tid=null,ups=[];msg(e2,function(f3,w3,s3,e3){if(w3!==2)return;var sv3=p;p=s3;if(f3===1){msg(e3,function(f4,w4,s4,e4){if(f4===1&&w4===2)tid=new TextDecoder().decode(u.subarray(s4,e4))})}else if(f3===2){var o={};msg(e3,function(f4,w4,a,b){if(f4===1&&w4===0)o.seq=a;else if(f4===4&&w4===2)o.stop=new TextDecoder().decode(u.subarray(a,b));else if((f4===2||f4===3)&&w4===2){var sv4=p;p=a;msg(b,function(f5,w5,v){if(w5!==0)return;if(f5===1)o.delay=sint(v);if(f5===2)o.time=v});p=sv4}});ups.push(o)}p=sv3});if(tid)out[tid]=ups;p=sv2});p=sv});return out}
function loadRT(){return fetch(RT,{cache:'no-store'}).then(function(r){return r.ok?r.arrayBuffer():null}).then(function(b){RTD=b?pb(new Uint8Array(b)):{};return RTD}).catch(function(){RTD={};return RTD})}
function rtFor(trip,seq,sid){var l=RTD&&RTD[trip];if(!l||!l.length)return null;var best=null;for(var i=0;i<l.length;i++){var o=l[i];if(o.seq===seq||o.stop===sid){return o}if(o.seq!=null&&o.seq<=seq)best=o}return best&&best.delay!=null?{delay:best.delay,prop:1}:null}
var stopTimer=null;
function openStop(s){curStop=s;var box=document.getElementById('mvDep');if(!box)return;box.innerHTML='<h4 style="margin:12px 0 4px">'+esc(nom(s.n))+' · '+t('prochains')+'</h4><div class="n">…</div>';
 Promise.all(s.ids.map(function(id){return fetch(TR+'/s/'+id.replace(/[\/:]/g,'_')+'.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})}).concat([loadRT()])).then(function(a){
  var now=new Date(),dkey=now.toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}),tm=new Date(now.toLocaleString('en-US',{timeZone:'Europe/Paris'})),nm=tm.getHours()*60+tm.getMinutes(),L=[];
  a.slice(0,-1).forEach(function(j,k){Object.keys(j).forEach(function(d){var off=d===dkey?0:(new Date(d)-new Date(dkey))/864e5*1440;if(off<0)return;j[d].forEach(function(x){var m=x[0]+off;if(m>=nm-2&&m<nm+1440)L.push({m:m,r:x[1],dir:x[2],trip:x[3],seq:x[4],sid:s.ids[k],tom:off>0})})})});
  L.sort(function(x,y){return x.m-y.m});var seen={};L=L.filter(function(x){var k=x.trip+'|'+x.m;if(seen[k])return 0;seen[k]=1;return 1}).slice(0,10);
  var mid=new Date(tm);mid.setHours(0,0,0,0);
  box.innerHTML='<h4 style="margin:12px 0 4px">'+esc(nom(s.n))+' · '+t('prochains')+'</h4>'+(L.length?L.map(function(x){var o=rtFor(x.trip,x.seq,x.sid),m=x.m,live=false;
   if(o&&o.time){var dt=new Date(o.time*1000),tt=new Date(dt.toLocaleString('en-US',{timeZone:'Europe/Paris'}));m=Math.round((tt-mid)/6e4);live=true}else if(o&&o.delay!=null){m=x.m+Math.round(o.delay/60);live=true}
   var w=m-nm,hh=Math.floor((m%1440)/60),mm=Math.round(m%60);
   return '<div class="mvD">'+badge(x.r)+'<div class="d">'+esc(nom(String(x.dir||'').replace(new RegExp('^'+((ROUTES[x.r]||[''])[0]).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s+'),'')))+'</div><div class="h">'+(w<=60&&!x.tom?(w<=0?t('mnt'):t('dans')+' '+w+' min'):String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'))+'<small class="'+(live?'rt':'')+'">'+(live?t('direct'):(x.tom?t('demain'):t('theo')))+'</small></div></div>'}).join(''):'<p class="n">'+t('aucun')+'</p>');
 });
 clearTimeout(stopTimer);stopTimer=setTimeout(function(){if(cur==='bus'&&curStop===s)openStop(s)},30000)}

/* ---------- services utiles ---------- */
var SRV=null,SCAT='',SPOS=null,SN=15,MAP=null,LAY=null;
function loadSrv(){if(SRV){drawSrv();return}fetch(HUB+'/data/services/dunkerque.json').then(function(r){return r.ok?r.json():{lieux:[]}}).then(function(j){SRV=j.lieux||[];drawSrv()}).catch(function(){SRV=[];drawSrv()})}
function keyOf(nom){try{if(!nom)return '';var n=norm(nom);for(var k in COMM)if(norm(COMM[k])===n)return k}catch(e){}return '?'}
function okSrv(){return function(x){if(typeof window.itaOK!=='function')return true;if(window.itaOK('__test__'))return true;var k=keyOf(x[11]);return !!k&&k!=='?'&&window.itaOK(k)}}
function ctr(l){if(!l.length||!window.itaOK||window.itaOK('__test__'))return null;var a=0,b=0;l.forEach(function(x){a+=x[2];b+=x[3]});return [a/l.length,b/l.length]}
function dist(a,b,c,d){var dx=(d-b)*111320*Math.cos(a*Math.PI/180),dy=(c-a)*110540;return Math.sqrt(dx*dx+dy*dy)}
function oh(h){var i=ix(),D={Mo:['lun','Mon','ma','Mo','lun'],Tu:['mar','Tue','di','Di','mar'],We:['mer','Wed','wo','Mi','mié'],Th:['jeu','Thu','do','Do','jue'],Fr:['ven','Fri','vr','Fr','vie'],Sa:['sam','Sat','za','Sa','sáb'],Su:['dim','Sun','zo','So','dom'],PH:['fériés','holidays','feestdagen','Feiertage','festivos']};return String(h).replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g,function(m){return D[m][i]}).replace(/\boff\b/g,['fermé','closed','gesloten','geschlossen','cerrado'][i]).replace(/24\/7/,['24 h/24','24/7','24/7','24/7','24 h'][i]).replace(/;\s*/g,' · ')}
function fd(m){return m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km'}
function drawSrv(){var c=document.getElementById('mvSc');if(!c||!SRV)return;var i=ix(),n={},BASE=SRV.filter(okSrv());BASE.forEach(function(x){n[x[0]]=(n[x[0]]||0)+1});
 c.innerHTML='<button type="button" data-c="" class="'+(SCAT===''?'on':'')+'">'+t('tous')+' '+BASE.length+'</button>'+Object.keys(SC).filter(function(k){return n[k]}).map(function(k){return '<button type="button" data-c="'+k+'" class="'+(SCAT===k?'on':'')+'">'+SC[k][0]+' '+esc(SC[k][1+i])+' '+n[k]+'</button>'}).join('');
 c.querySelectorAll('button').forEach(function(b){b.onclick=function(){SCAT=b.dataset.c;SN=15;drawSrv()}});
 document.getElementById('mvSg').onclick=function(){navigator.geolocation&&navigator.geolocation.getCurrentPosition(function(p){SPOS=[p.coords.latitude,p.coords.longitude];SN=15;drawSrv()},function(){},{enableHighAccuracy:true,timeout:10000})};
 var K=okSrv(),base=SRV.filter(K),o=SPOS||ctr(base)||[51.0343,2.3768],L=base.filter(function(x){return !SCAT||x[0]===SCAT}).map(function(x){return {x:x,d:dist(o[0],o[1],x[2],x[3])}}).sort(function(a,b){return a.d-b.d});
 var v=document.getElementById('mvSv');
 v.innerHTML=L.slice(0,SN).map(function(e){var x=e.x,nm=x[1]||SC[x[0]][1+i];return '<div class="mvV"><b>'+SC[x[0]][0]+' '+esc(nm)+'</b> <small style="display:inline">· '+fd(e.d)+'</small><small>'+[esc([x[4],x[5]||x[11]].filter(Boolean).join(', ')),x[6]?'🕒 '+esc(oh(x[6])):'',x[9]?esc(x[9])+' places':''].filter(Boolean).join(' · ')+'</small>'+
  '<a href="https://www.google.com/maps/dir/?api=1&destination='+x[2]+','+x[3]+'" target="_blank" rel="noopener">🧭 '+t('yaller')+'</a>'+(x[7]?'<a href="tel:'+esc(x[7].replace(/\s/g,''))+'">📞 '+esc(x[7])+'</a>':'')+(x[8]?'<a href="'+esc(x[8])+'" target="_blank" rel="noopener">🌐 Site</a>':'')+'</div>'}).join('')+(L.length>SN?'<button type="button" class="mvB l" id="mvSm">'+t('plus')+' ('+(L.length-SN)+')</button>':'');
 var m=document.getElementById('mvSm');if(m)m.onclick=function(){SN+=30;drawSrv()};
 drawMap(L.slice(0,Math.max(SN,60)),o)}
function drawMap(L,o){var el=document.getElementById('mvMap');if(!el)return;el.style.display='block';
 function go(){if(MAP&&MAP.getContainer()!==el){MAP.remove();MAP=null}
  if(!MAP){MAP=window.L.map(el,{scrollWheelZoom:false});window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(MAP)}
  if(LAY)LAY.remove();LAY=window.L.layerGroup().addTo(MAP);var pts=[];
  L.forEach(function(e){var x=e.x;pts.push([x[2],x[3]]);window.L.marker([x[2],x[3]],{icon:window.L.divIcon({className:'',html:'<div style="font-size:20px;line-height:20px">'+SC[x[0]][0]+'</div>',iconSize:[22,22],iconAnchor:[11,11]})}).bindPopup('<b>'+esc(x[1]||SC[x[0]][1])+'</b><br>'+esc(x[4]||'')).addTo(LAY)});
  if(SPOS){window.L.circleMarker(SPOS,{radius:7,color:'#1565c0',fillOpacity:.8}).addTo(LAY);pts.push(SPOS)}
  if(pts.length)MAP.fitBounds(pts.slice(0,25),{padding:[20,20],maxZoom:15});else MAP.setView(o,12);setTimeout(function(){MAP.invalidateSize()},50)}
 if(window.L&&window.L.map)go();else{if(!document.getElementById('mvLfc')){var l=document.createElement('link');l.id='mvLfc';l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(l)}var sc=document.createElement('script');sc.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';sc.onload=go;document.head.appendChild(sc)}}
/* ---------- signalement ---------- */
var POS=null,PHOTO=null,MES={};
function abId(){try{var s=window.OneSignal&&OneSignal.User&&OneSignal.User.PushSubscription;return s&&s.optedIn&&s.id?String(s.id):''}catch(e){return ''}}
function mesL(){try{return JSON.parse(localStorage.getItem('mv_sig')||'[]')}catch(e){return []}}
function mesS(L){try{localStorage.setItem('mv_sig',JSON.stringify(L.slice(0,30)))}catch(e){}}
function drawMes(maj){var b=document.getElementById('mvMes');if(!b)return;var L=mesL();if(!L.length){b.innerHTML='';return}
 b.innerHTML='<div class="mvMes" id="mes-signalements"><h5>📋 '+t('mes')+'</h5>'+L.map(function(x){var r=MES[x.n],st=r?r.statut:'att',c=r&&r.comm?(r.comm[lg()]||r.comm.fr):'';
  return '<div class="mvSi"><div class="h"><b>'+esc(x.n)+'</b><span class="mvEt e_'+st+'">'+t(st==='att'?'st_att':'st_'+st)+'</span></div><div class="n">'+esc(x.th||'')+' · '+t('envoye')+' '+esc(x.d.split('-').reverse().join('/'))+'</div>'+(c?'<div class="mvCo"><b>'+t('motmairie')+' :</b> '+esc(c)+'</div>':'')+(st==='inconnu'||st==='traite'?'<button type="button" class="mvX" data-n="'+esc(x.n)+'">'+t('oublier')+'</button>':'')+'</div>'}).join('')+'<div class="n">'+t('mesn')+'</div></div>';
 b.querySelectorAll('.mvX').forEach(function(x){x.onclick=function(){mesS(mesL().filter(function(y){return y.n!==x.dataset.n}));drawMes()}});
 if(maj&&GAS)fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({type:'suivi',items:L.map(function(x){return {n:x.n,j:x.j}})})}).then(function(r){return r.json()}).then(function(j){(j&&j.items||[]).forEach(function(o){MES[o.n]=o});drawMes()}).catch(function(){})}
function bindSig(){var b=document.getElementById('mvPos');if(!b)return;drawMes(1);
 b.onclick=function(){navigator.geolocation&&navigator.geolocation.getCurrentPosition(function(p){POS=[+p.coords.latitude.toFixed(6),+p.coords.longitude.toFixed(6),Math.round(p.coords.accuracy)];document.getElementById('mvPo').innerHTML='📍 '+POS[0]+', '+POS[1]+' (± '+POS[2]+' m) · <a href="https://www.openstreetmap.org/?mlat='+POS[0]+'&mlon='+POS[1]+'#map=18/'+POS[0]+'/'+POS[1]+'" target="_blank" rel="noopener">carte ↗</a>'},function(){},{enableHighAccuracy:true,timeout:12000})};
 document.getElementById('mvFi').onchange=function(e){var f=e.target.files[0];if(!f)return;var im=new Image();im.onload=function(){var c=document.createElement('canvas'),k=Math.min(1,900/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);PHOTO=c.toDataURL('image/jpeg',.6);document.getElementById('mvPh').innerHTML='<img src="'+PHOTO+'">';URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(f)};
 if(PHOTO)document.getElementById('mvPh').innerHTML='<img src="'+PHOTO+'">';
 document.getElementById('mvGo').onclick=function(){var th=document.getElementById('mvTh').value,ds=document.getElementById('mvDs').value.trim(),res=document.getElementById('mvRes');
  if(th===''||ds.length<3){res.innerHTML='<div class="mvKo">'+t('manque')+'</div>';return}
  var T=THEMES[+th],btn=this;btn.disabled=true;
  var body={access_key:W3K,subject:'[Démo Dunkerque] Signalement : '+T[1],from_name:'DunkerqueInTheAir (démo Ma ville)',Theme:T[1],Description:ds,Position:POS?POS[0]+', '+POS[1]+' (± '+POS[2]+' m) https://www.openstreetmap.org/?mlat='+POS[0]+'&mlon='+POS[1]+'#map=18/'+POS[0]+'/'+POS[1]:'non indiquée',Photo:PHOTO?'jointe dans l\'appli (envoi de secours sans photo)':'aucune',Email:document.getElementById('mvEm').value||'non indiqué',Langue:lg()};
  var envoi=function(){return fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json()})};
  var g=GAS?fetch(GAS,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({theme:T[1],description:ds,lat:POS?POS[0]:'',lon:POS?POS[1]:'',acc:POS?POS[2]:'',photo:PHOTO||'',email:document.getElementById('mvEm').value||'',langue:lg(),abonne:abId()})}).then(function(r){return r.json()}).then(function(j){if(!j||!j.success)throw 0;return j}).catch(envoi):envoi();
  g.then(function(j){btn.disabled=false;if(j&&j.success){res.innerHTML='<div class="mvOk">'+t('merci')+(j.numero?'<br>'+t('num')+' : <b>'+esc(j.numero)+'</b><br><span style="font-weight:400">'+t('suivre')+'</span>':'')+'</div>';if(j.numero&&j.jeton){var L=mesL();L.unshift({n:j.numero,j:j.jeton,d:new Date().toISOString().slice(0,10),th:T[0]+' '+T[1+ix()]});mesS(L);drawMes(1)}document.getElementById('mvDs').value='';POS=null;PHOTO=null;document.getElementById('mvPo').innerHTML='';document.getElementById('mvPh').innerHTML='';try{window.goatcounter&&goatcounter.count({path:'signalement-dunkerque-plus',event:true})}catch(e){}}else res.innerHTML='<div class="mvKo">Erreur – <a href="https://signalements.cud.fr/" target="_blank" rel="noopener">signalements.cud.fr</a></div>'}).catch(function(){btn.disabled=false;res.innerHTML='<div class="mvKo">Erreur réseau – <a href="https://signalements.cud.fr/" target="_blank" rel="noopener">signalements.cud.fr</a></div>'})}}
if(!MODE&&FORM!=='ville'&&lg()!=='fr'){MODE='visiteur';try{localStorage.setItem('mv_mode','visiteur')}catch(e){}window.MV_MODE=MODE}
place();draw();loadAnn();
function sous(){if(FORM!=='ville')return;var w=document.createTreeWalker(document.querySelector('header'),NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){if(/sorties|outings|uitjes|Ausflüge|salidas|what|Dunkirk|Dünkirchen|Duinkerke/i.test(n.nodeValue)&&n.parentElement.tagName!=='B'&&n.nodeValue.length>15){n.nodeValue=t('sous');break}}}sous();new MutationObserver(function(){setTimeout(sous,30)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='ou'&&cur==='srv')setTimeout(drawSrv,50)});
new MutationObserver(function(){draw();drawAl()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
if(location.hash==='#mes-signalements'&&MODE!=='visiteur')setTimeout(function(){cur='sig';try{sec.open=true}catch(e){}draw();setTimeout(function(){var m=document.getElementById('mvMes');m&&m.scrollIntoView({block:'start'})},300)},900);
})();
