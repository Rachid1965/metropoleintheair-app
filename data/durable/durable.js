/* Rubrique « Ma ville durable » commune aux applis MetropoleInTheAir (créée le 25/12/2026 pour Annœullin, puis Dunkerque).
   Réglages par appli : https://app.metropoleintheair.com/data/durable/<cle>.json (cle = CFG.key, ou window.ITA_DURABLE).
   Contenu :
   - qualité de l'air du jour et du lendemain, par commune : Atmo Hauts-de-France (ArcGIS ind_hdf_3j, open data ODbL),
     avec les épisodes de pollution du département (alrt3j_hdf) ;
   - déchets : liens et numéros vérifiés (fichier de réglages) + déchetteries les plus proches (data/services/<cle>.json, OpenStreetMap) ;
   - sorties nature, réparation et zéro déchet : tirées de l'agenda de l'appli (EVS) par mots-clés ;
   - se déplacer autrement, énergie et logement : liens vérifiés (fichier de réglages) + bornes de recharge proches. */
(function(){
if(window.__itaDur)return;window.__itaDur=1;
var HUB='https://app.metropoleintheair.com';
var K=(window.ITA_DURABLE&&window.ITA_DURABLE.key)||(typeof CFG!=='undefined'&&CFG&&CFG.key)||'';
if(!K)return;
var ATMO='https://services8.arcgis.com/rxZzohbySMKHTNcy/arcgis/rest/services/';
function lg(){var l=(typeof L!=='undefined'&&L)||document.documentElement.lang||'fr';l=String(l).slice(0,2);return ['fr','en','nl','de','es'].indexOf(l)>=0?l:'fr'}
function ix(){return ['fr','en','nl','de','es'].indexOf(lg())}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tx(o){if(o==null)return '';if(typeof o==='string')return o;if(Array.isArray(o))return o[ix()]||o[0];return o[lg()]||o.fr||''}
var T={
 h:['Ma ville durable','Green living','Duurzaam leven','Nachhaltig leben','Ciudad sostenible'],
 i:["Qualité de l'air, déchets, sorties nature et bons plans pour consommer et se déplacer autrement.",'Air quality, waste, nature outings and tips to consume and travel differently.','Luchtkwaliteit, afval, natuuruitstappen en tips om anders te consumeren en te reizen.','Luftqualität, Abfall, Naturausflüge und Tipps für anderes Konsumieren und Unterwegssein.','Calidad del aire, residuos, salidas a la naturaleza y consejos para consumir y moverse de otra forma.'],
 air:["🌬️ Qualité de l'air",'🌬️ Air quality','🌬️ Luchtkwaliteit','🌬️ Luftqualität','🌬️ Calidad del aire'],
 auj:["Aujourd'hui",'Today','Vandaag','Heute','Hoy'],
 dem:['Demain','Tomorrow','Morgen','Morgen','Mañana'],
 airsrc:['Indice ATMO de la commune, mis à jour chaque jour vers 14 h. Source : Atmo Hauts-de-France.','Municipal ATMO index, updated daily around 2 pm. Source: Atmo Hauts-de-France.','ATMO-index van de gemeente, dagelijks rond 14 uur bijgewerkt. Bron: Atmo Hauts-de-France.','ATMO-Index der Gemeinde, täglich gegen 14 Uhr aktualisiert. Quelle: Atmo Hauts-de-France.','Índice ATMO del municipio, actualizado cada día hacia las 14 h. Fuente: Atmo Hauts-de-France.'],
 airko:["L'indice n'est pas disponible pour le moment.",'The index is not available at the moment.','De index is momenteel niet beschikbaar.','Der Index ist im Moment nicht verfügbar.','El índice no está disponible por el momento.'],
 sens:['Personnes sensibles (enfants, personnes âgées, asthmatiques) : évitez les efforts intenses en plein air.','Sensitive people (children, the elderly, asthmatics): avoid intense outdoor exercise.','Gevoelige personen (kinderen, ouderen, astmapatiënten): vermijd zware inspanningen buiten.','Empfindliche Personen (Kinder, Ältere, Asthmatiker): intensive Anstrengung im Freien vermeiden.','Personas sensibles (niños, mayores, asmáticos): eviten los esfuerzos intensos al aire libre.'],
 alerte:['⚠️ Épisode de pollution','⚠️ Pollution episode','⚠️ Vervuilingsepisode','⚠️ Schadstoffepisode','⚠️ Episodio de contaminación'],
 pol:['Polluant le plus élevé','Highest pollutant','Hoogste vervuiler','Höchster Schadstoff','Contaminante más alto'],
 dech:['♻️ Déchets et tri','♻️ Waste and recycling','♻️ Afval en sorteren','♻️ Abfall und Trennung','♻️ Residuos y reciclaje'],
 dtt:['Déchetteries les plus proches','Nearest recycling centres','Dichtstbijzijnde recyclageparken','Nächste Wertstoffhöfe','Puntos limpios más cercanos'],
 nat:['🌱 Sorties nature, réparation, zéro déchet','🌱 Nature, repair and zero-waste outings','🌱 Natuur, repareren, zero waste','🌱 Natur, Reparieren, Zero Waste','🌱 Naturaleza, reparación, residuo cero'],
 natv:['Rien de prévu pour le moment dans les 60 prochains jours.','Nothing planned in the next 60 days for now.','Voorlopig niets gepland in de komende 60 dagen.','Derzeit nichts in den nächsten 60 Tagen geplant.','Nada previsto por ahora en los próximos 60 días.'],
 natn:["Repérés dans l'agenda de l'appli (Repair Café, nettoyage, jardin, balades nature, vélo…).",'Picked from the app’s calendar (Repair Café, clean-ups, gardening, nature walks, cycling…).','Uit de agenda van de app (Repair Café, opruimacties, tuinieren, natuurwandelingen, fietsen…).','Aus dem Kalender der App (Repair Café, Aufräumaktionen, Garten, Naturspaziergänge, Rad…).','Tomados de la agenda de la app (Repair Café, limpiezas, jardín, paseos por la naturaleza, bici…).'],
 mob:['🚲 Se déplacer autrement','🚲 Getting around differently','🚲 Anders reizen','🚲 Anders unterwegs','🚲 Moverse de otra forma'],
 velo:['Vélos en libre-service les plus proches','Nearest bike-share stations','Dichtstbijzijnde deelfietsen','Nächste Leihrad-Stationen','Bicis compartidas más cercanas'],
 bor:['Bornes de recharge les plus proches','Nearest EV charging points','Dichtstbijzijnde laadpalen','Nächste Ladesäulen','Puntos de recarga más cercanos'],
 nrj:['🏠 Énergie et logement','🏠 Energy and housing','🏠 Energie en wonen','🏠 Energie und Wohnen','🏠 Energía y vivienda'],
 go:['🧭 Y aller','🧭 Directions','🧭 Route','🧭 Route','🧭 Cómo llegar'],
 call:['📞 Appeler','📞 Call','📞 Bellen','📞 Anrufen','📞 Llamar'],
 osm:['Lieux : OpenStreetMap (horaires à vérifier avant de venir).','Places: OpenStreetMap (check opening hours before going).','Plaatsen: OpenStreetMap (controleer de openingsuren).','Orte: OpenStreetMap (Öffnungszeiten vorher prüfen).','Lugares: OpenStreetMap (compruebe el horario antes de ir).']
};
function t(k){return T[k][ix()]||T[k][0]}
var Q=[null,['Bon','Good','Goed','Gut','Bueno'],['Moyen','Fair','Matig','Mäßig','Moderado'],['Dégradé','Poor','Slecht','Schlecht','Degradado'],['Mauvais','Bad','Zeer slecht','Sehr schlecht','Malo'],['Très mauvais','Very bad','Uiterst slecht','Äußerst schlecht','Muy malo'],['Extrêmement mauvais','Extremely bad','Extreem slecht','Extrem schlecht','Extremadamente malo']];
var ETAT={info:['procédure d’information','information procedure','informatieprocedure','Informationsverfahren','procedimiento de información'],alerte:['procédure d’alerte','alert procedure','alarmprocedure','Alarmverfahren','procedimiento de alerta']};
var POLL=[[/PM\s?10/i,'PM10'],[/PM\s?2/i,'PM2,5'],[/ozone|O3/i,'O₃ (ozone)'],[/azote|NO2/i,'NO₂'],[/soufre|SO2/i,'SO₂']];
function poll(x){for(var k=0;k<POLL.length;k++)if(POLL[k][0].test(x||''))return POLL[k][1];return x||''}
var POLN={no2:'NO₂',so2:'SO₂',o3:'O₃ (ozone)',pm10:'PM10',pm25:'PM2,5'};
var R=null,AIR=null,ALR=null,SRV=null,open=false;
/* ---------- placement ---------- */
var st=document.createElement('style');
st.textContent='#durable .du{border:1px solid var(--line,#ddd);border-radius:12px;padding:10px 12px;margin:10px 0;background:var(--card,#fff)}#durable h4{margin:0 0 6px;font-size:15px}#durable .dq{display:flex;gap:8px;flex-wrap:wrap}#durable .dq div{flex:1;min-width:120px;border-radius:10px;padding:8px 10px;color:#123}#durable .dq b{display:block;font-size:17px}#durable .dq small{font-size:12px;opacity:.85}#durable .n{font-size:12px;opacity:.75;margin-top:6px}#durable .al{background:#fff1e6;border:1px solid #f3a35c;border-radius:10px;padding:8px 10px;margin:8px 0;font-size:13.5px}#durable .dl a,#durable .dl span.x{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line,#eee);text-decoration:none;color:inherit;font-size:14px}#durable .dl a:first-child{border-top:0}#durable .dl a i{font-style:normal;flex:none;width:22px;text-align:center}#durable .dl a em{font-style:normal;margin-left:auto;opacity:.6;flex:none}#durable .dv{border-top:1px solid var(--line,#eee);padding:8px 0;font-size:13.5px}#durable .dv:first-of-type{border-top:0}#durable .dv small{display:block;opacity:.75;font-size:12px}#durable .dv a{font-size:12.5px;margin-right:12px}#durable .ev{border-top:1px solid var(--line,#eee);padding:7px 0;font-size:13.5px}#durable .ev small{display:block;opacity:.7;font-size:12px}';
document.head.appendChild(st);
function ecoute(d){if(d.__du)return;d.__du=1;d.addEventListener('toggle',function(){open=d.open;if(open){loadAll();draw()}try{if(open&&window.goatcounter)goatcounter.count({path:'durable-'+K,event:true})}catch(e){}})}
function place(){var ex=document.getElementById('durable');if(ex){ecoute(ex);return ex}/* 1/01/2027 : bloc déjà posé par la page (Lille) */
 var d=document.createElement('details');d.className='sec';d.id='durable';d.setAttribute('translate','no');
 d.innerHTML='<summary><span class="ic">🌿</span><span class="h" id="duH"></span><span class="c" id="duN"></span></summary><div class="body"><p class="intro" id="duI"></p><div id="duB"></div></div>';
 var ref=document.getElementById('sport')||document.getElementById('manger')||document.querySelector('footer');
 if(ref&&ref.parentNode)ref.parentNode.insertBefore(d,ref);else (document.querySelector('main')||document.body).appendChild(d);
 ecoute(d);
 return d}
/* ---------- données ---------- */
function j(u){return fetch(u,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function loadAll(){
 try{var LC=window.ITA_DURABLE&&typeof window.ITA_DURABLE.local==='function'&&window.ITA_DURABLE.local();if(R&&LC&&LC.insee&&LC.insee!==R.insee){R.insee=LC.insee;R.centre=LC.centre||R.centre;AIR=null;ALR=null}}catch(e){} /* 1/01/2027 : commune choisie (Lille) */
 if(R&&R.insee&&AIR===null){AIR=0;
  j(ATMO+'ind_hdf_3j/FeatureServer/0/query?where='+encodeURIComponent("code_zone='"+R.insee+"'")+'&outFields=date_ech,code_qual,coul_qual,code_no2,code_so2,code_o3,code_pm10,code_pm25&returnGeometry=false&orderByFields=date_ech&f=json')
   .then(function(x){AIR=(x&&x.features||[]).map(function(f){return f.attributes});draw()});
  if(R.dep)j(ATMO+'alrt3j_hdf/FeatureServer/0/query?where='+encodeURIComponent("code_zone='"+R.dep+"'")+'&outFields=date_ech,echeance,etat,lib_pol,com_court&returnGeometry=false&f=json')
   .then(function(x){ALR=(x&&x.features||[]).map(function(f){return f.attributes});draw()})}
 if(R&&R.services&&SRV===null){SRV=0;j(HUB+'/data/services/'+R.services+'.json').then(function(x){SRV=(x&&x.lieux)||[];draw()})}
}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayOf(ms){var d=new Date(ms);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
/* ---------- rendu ---------- */
function airHtml(){
 var h='<div class="du"><h4>'+t('air')+'</h4>';
 if(AIR===0||AIR===null)return h+'<div class="n">…</div></div>';
 var now=new Date(),a=iso(now),b=iso(new Date(now.getTime()+864e5)),A=AIR.filter(function(x){return dayOf(x.date_ech)===a})[0],B=AIR.filter(function(x){return dayOf(x.date_ech)===b})[0];
 if(!A&&!B)return h+'<div class="n">'+t('airko')+'</div><div class="n">'+t('airsrc')+'</div></div>';
 function box(x,lab){if(!x)return '';var q=x.code_qual,mx='',mv=0;['no2','so2','o3','pm10','pm25'].forEach(function(p){if((x['code_'+p]||0)>mv){mv=x['code_'+p];mx=p}});
  return '<div style="background:'+esc(x.coul_qual||'#ddd')+(q>=4?';color:#fff':'')+'"><small>'+lab+'</small><b>'+esc((Q[q]||Q[2])[ix()])+'</b><small>'+t('pol')+' : '+esc(POLN[mx]||'')+'</small></div>'}
 h+='<div class="dq">'+box(A,t('auj'))+box(B,t('dem'))+'</div>';
 var mxq=Math.max(A?A.code_qual:0,B?B.code_qual:0);if(mxq>=3)h+='<div class="n">'+t('sens')+'</div>';
 (ALR||[]).filter(function(x){return (x.echeance==='J0'||x.echeance==='J+1')&&x.etat&&!/PAS DE D/i.test(x.etat)}).forEach(function(x){h+='<div class="al"><b>'+t('alerte')+'</b> — '+esc(x.echeance==='J0'?t('auj'):t('dem'))+' : '+esc(poll(x.lib_pol))+' ('+esc(ETAT[/ALERTE/i.test(x.etat)?'alerte':'info'][ix()])+')</div>'});
 return h+'<div class="n">'+t('airsrc')+'</div></div>'}
function liens(l){return '<div class="dl">'+(l||[]).map(function(x){var u=x[2],tel=/^tel:/.test(u);return '<a href="'+esc(u)+'"'+(tel?'':' target="_blank" rel="noopener"')+'><i>'+x[0]+'</i><span>'+esc(tx(x[1]))+(x[3]?'<small style="display:block;opacity:.7;font-size:12px">'+esc(tx(x[3]))+'</small>':'')+'</span><em>'+(tel?'📞':'↗')+'</em></a>'}).join('')+'</div>'}
var MO={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
function oh(h){var i=ix(),D={Mo:['lun','Mon','ma','Mo','lun'],Tu:['mar','Tue','di','Di','mar'],We:['mer','Wed','wo','Mi','mié'],Th:['jeu','Thu','do','Do','jue'],Fr:['ven','Fri','vr','Fr','vie'],Sa:['sam','Sat','za','Sa','sáb'],Su:['dim','Sun','zo','So','dom'],PH:['fériés','holidays','feestdagen','Feiertage','festivos'],off:['fermé','closed','gesloten','geschlossen','cerrado']},
 M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
 return String(h).split(/;\s*/).filter(function(p){return !/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*\d+(,.*)?\s+off$/.test(p)&&!/^(Jan|May|Dec) \d+,.*off$/.test(p)}).map(function(p){
  p=p.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,function(m){return i===0?M[MO[m]]:new Date(2026,MO[m],1).toLocaleDateString(['fr','en','nl','de','es'][i],{month:'short'})});
  p=p.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g,function(m){return D[m][i]});
  return i===0?p.replace(/(\d\d):(\d\d)/g,function(_,a,b){return (+a)+' h'+(b!=='00'?' '+b:'')}).replace(/-/g,' – '):p.replace(/-/g,' – ')}).join(' · ')}
function dist(a,b,c,d){var dx=(d-b)*111320*Math.cos(a*Math.PI/180),dy=(c-a)*110540;return Math.sqrt(dx*dx+dy*dy)}
function fd(m){return m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km'}
function proches(cat,n){if(!SRV||!SRV.length)return [];var o=(R&&R.centre)||(typeof CFG!=='undefined'&&CFG.home)||[0,0];
 var EX=R&&R.lieux_exclus?new RegExp(R.lieux_exclus,'i'):null;var vu={};return SRV.filter(function(x){var k=x[0]+(x[2]||0).toFixed(3)+(x[3]||0).toFixed(3);if(vu[k])return false;vu[k]=1;return x[0]===cat&&x[1]&&!/itin[ée]rante|mobile/i.test(x[1])&&!(EX&&EX.test(x[1]))}).map(function(x){return {x:x,d:dist(o[0],o[1],x[2],x[3])}}).sort(function(a,b){return a.d-b.d}).slice(0,n)}
function lieux(cat,n,titre){var l=proches(cat,n);if(!l.length)return '';
 return '<div style="margin-top:8px"><b style="font-size:13.5px">'+t(titre)+'</b>'+l.map(function(e){var x=e.x;
  return '<div class="dv">'+esc(x[1]||'')+' <small style="display:inline">· '+fd(e.d)+(x[11]?' · '+esc(x[11]):'')+'</small>'+(x[6]?'<small>🕒 '+esc(oh(x[6]))+'</small>':'')+(x[4]?'<small>'+esc(x[4])+'</small>':'')+
   '<a href="https://www.google.com/maps/dir/?api=1&destination='+x[2]+','+x[3]+'" target="_blank" rel="noopener">'+t('go')+'</a>'+(x[7]?'<a href="tel:'+esc(String(x[7]).replace(/[^+\d]/g,''))+'">'+t('call')+'</a>':'')+'</div>'}).join('')+'</div>'}
var KW=/repair|\br[ée]par|recycl|z[ée]ro ?d[ée]chet|compost|jardin|potager|\bnature\b(?! morte)|environnement|biodiversit|clean ?up|ramassage|nettoyage|\btroc\b|seconde main|ressourcerie|recyclerie|\bv[ée]lo|cyclo|balade|randonn|abeille|oiseau|\barbres?\b|plantation|climat|[ée]colog|fresque du climat|d[ée]veloppement durable|gratiferia|\bfor[êe]ts?\b|anti-?gaspi|gaspillage/i;
function evs(){var E=[];try{E=typeof EVS!=='undefined'?EVS:[]}catch(e){}
 var a=iso(new Date()),z=iso(new Date(Date.now()+60*864e5)),nk=(typeof NEAR_KM!=='undefined'?NEAR_KM:20);
 return E.filter(function(e){var end=e.end||e.d;if(end<a||e.d>z)return false;if(!(e.key===K||(typeof CFG!=='undefined'&&e.key===CFG.key)||e.dist<=nk))return false;
  if(R&&R.exclure&&new RegExp(R.exclure,'i').test(e.t))return false;return KW.test([e.t,e.en,e.type==='sport'?'':''].join(' '))&&!/v[ée]lo(drome)?\s*(cross|course)|cyclisme sur piste/i.test(e.t)})
  .sort(function(x,y){return (x.d+(x.h||'')).localeCompare(y.d+(y.h||''))})}
function natHtml(){var l=evs(),l2=lg(),seen={},u=[];l.forEach(function(e){var k=String(e.t).toLowerCase();if(!seen[k]){seen[k]=1;u.push(e)}});
 var h='<div class="du"><h4>'+t('nat')+'</h4>';
 if(!u.length)return h+'<div class="n">'+t('natv')+'</div></div>';
 h+=u.slice(0,8).map(function(e){var ti=(l2!=='fr'&&e[l2])||e.t,dt=typeof fdate==='function'?fdate(e.d,true):e.d,hr=e.h&&typeof ftime==='function'?' · '+ftime(e.h):'';
  return '<div class="ev"><b>'+esc(ti)+'</b><small>'+esc(dt)+hr+(e.com?' · '+esc(e.com):'')+(e.end&&e.end>e.d&&typeof fdate==='function'?' → '+esc(fdate(e.end)):'')+'</small></div>'}).join('');
 return h+'<div class="n">'+t('natn')+'</div></div>'}
function draw(){var d=place();
 document.getElementById('duH').textContent=t('h');document.getElementById('duI').textContent=t('i');
 var a=AIR&&AIR.filter&&AIR.filter(function(x){return dayOf(x.date_ech)===iso(new Date())})[0];document.getElementById('duN').textContent=a?'🌬️ '+(Q[a.code_qual]||Q[2])[ix()]:'';
 if(!R||!open)return;
 
 document.getElementById('duB').innerHTML=airHtml()+
  '<div class="du"><h4>'+t('dech')+'</h4>'+liens(R.dechets)+lieux('decheterie',R.nb_decheteries||2,'dtt')+'</div>'+
  natHtml()+
  '<div class="du"><h4>'+t('mob')+'</h4>'+liens(R.mobilite)+(R.velos?lieux('velo',3,'velo'):'')+lieux('recharge',3,'bor')+'</div>'+
  '<div class="du"><h4>'+t('nrj')+'</h4>'+liens(R.energie)+'</div>'+
  '<div class="n">'+t('osm')+'</div>'}
/* ---------- démarrage ---------- */
var sig='';
j(HUB+'/data/durable/'+K+'.json?t='+Math.floor(Date.now()/6e5)).then(function(x){if(!x)return;R=x;place();loadAll();draw();
 setInterval(function(){var s=lg()+'|'+(typeof EVS!=='undefined'?EVS.length:0)+'|'+(AIR?AIR.length:'')+'|'+(SRV?SRV.length:'');if(s!==sig){sig=s;draw()}},1000)});
})();
