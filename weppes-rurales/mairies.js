/* Démo « Weppes rurales » : rubrique « Vos 10 mairies » (coordonnées publiées : annuaire Banatic et sites des mairies)
   et « À découvrir » (Musée de la Bataille de Fromelles, circuit vélo « Les Weppes » de la MEL), en 5 langues. */
(function(){
'use strict';
var M=[
 ['aubers','Aubers','41 rue du Bourg, 59249 Aubers','03 20 50 20 38','contact@aubers.fr','Alain Leclercq','https://www.aubers.fr/'],
 ['escobecques','Escobecques','4 rue de la Forterie, 59320 Escobecques','03 20 07 52 02','mairie@escobecques.fr','Alain Cambien','https://www.escobecques.fr/'],
 ['fournesenweppes','Fournes-en-Weppes','1345 rue Faidherbe, 59134 Fournes-en-Weppes','03 20 50 24 10','mairie@fournes-en-weppes.fr','Cécilia Choteau','https://www.fournes-en-weppes.fr/'],
 ['fromelles','Fromelles','7 rue de Verdun, 59249 Fromelles','03 20 50 20 43','mairie@fromelles.fr','Jean-Gabriel Masson','https://fromelles.fr/'],
 ['herlies','Herlies','1 rue du Bourg, 59134 Herlies','03 20 29 22 97','mairie-herlies@orange.fr','Bernard Debeer','https://www.herlies.fr/'],
 ['illies','Illies','5 rue de la Mairie, 59480 Illies','03 20 29 04 06','secretariatmaire@ville-illies.fr','Marvin Boulanger','https://www.ville-illies.fr/'],
 ['lemaisnil','Le Maisnil',"4 rue de l'Église, 59134 Le Maisnil",'03 20 50 24 11','mairie@lemaisnil.fr','Catherine Charlot','https://www.lemaisnil.fr/'],
 ['marquillies','Marquillies','126 rue Léon Bocquet, 59274 Marquillies','03 20 29 00 09','mairiemarquillies@marquillies.com','Éric Bocquet','https://marquillies.com/'],
 ['radinghemenweppes','Radinghem-en-Weppes','9 rue de la Fêterie, 59320 Radinghem-en-Weppes','03 20 50 24 18','secretariat2@radinghem-en-weppes.fr','Loïc Wolfcarius','https://www.radinghem-en-weppes.fr/'],
 ['wicres','Wicres',"1 place de l'Église, 59134 Wicres",'03 20 23 02 45','mairie@wicres.fr','Philippe Lacaze','https://www.wicres.fr/']
];
var X={
 fr:{h:'Vos 10 mairies',c:'10 villages',i:'Choisissez votre village : coordonnées de la mairie et prochains rendez-vous.',ch:'Mon village',maire:'Maire',site:'Site de la mairie',rdv:function(n){return n?n+' rendez-vous à venir dans l’appli':'Aucun rendez-vous saisi pour l’instant'},voir:'Voir l’agenda',
  d:'À découvrir dans les Weppes',dc:'2 idées',
  m1:'Musée de la Bataille de Fromelles',m2:'Le musée raconte la bataille des 19 et 20 juillet 1916, où soldats australiens et britanniques ont attaqué les lignes allemandes. En face, le cimetière militaire de Pheasant Wood. Une visite forte, en famille ou entre amis.',
  c1:'Circuit vélo « Les Weppes » (37\u00a0km)',c2:'Une boucle balisée du réseau Points-Nœuds de la MEL, au départ du musée : Fromelles, Fournes-en-Weppes, Le Maisnil, Radinghem-en-Weppes, Aubers et Herlies.',
  y:'🧭 Y aller',src:'Coordonnées : annuaire Banatic (ministère de l’Intérieur) et sites des mairies.'},
 en:{h:'Your 10 town halls',c:'10 villages',i:'Pick your village: town hall details and upcoming events.',ch:'My village',maire:'Mayor',site:'Town hall website',rdv:function(n){return n?n+' upcoming event'+(n>1?'s':'')+' in the app':'No events entered yet'},voir:'See the agenda',
  d:'Discover the Weppes',dc:'2 ideas',
  m1:'Museum of the Battle of Fromelles',m2:'The museum tells the story of the battle of 19–20 July 1916, when Australian and British soldiers attacked the German lines. Opposite stands the Pheasant Wood military cemetery. A moving visit, with family or friends.',
  c1:'“Les Weppes” cycle route (37\u00a0km)',c2:'A signposted loop on the MEL’s Points-Nœuds network, starting at the museum: Fromelles, Fournes-en-Weppes, Le Maisnil, Radinghem-en-Weppes, Aubers and Herlies.',
  y:'🧭 Get there',src:'Contact details: Banatic directory (French Ministry of the Interior) and town hall websites.'},
 nl:{h:'Uw 10 gemeentehuizen',c:'10 dorpen',i:'Kies uw dorp: gegevens van het gemeentehuis en komende activiteiten.',ch:'Mijn dorp',maire:'Burgemeester',site:'Website van het gemeentehuis',rdv:function(n){return n?n+' komende activiteit'+(n>1?'en':'')+' in de app':'Nog geen activiteiten ingevoerd'},voir:'Agenda bekijken',
  d:'Ontdek de Weppes',dc:'2 ideeën',
  m1:'Museum van de Slag bij Fromelles',m2:'Het museum vertelt over de slag van 19 en 20 juli 1916, toen Australische en Britse soldaten de Duitse linies aanvielen. Er tegenover ligt de militaire begraafplaats Pheasant Wood. Een indrukwekkend bezoek, met familie of vrienden.',
  c1:'Fietsroute „Les Weppes” (37\u00a0km)',c2:'Een bewegwijzerde lus van het knooppuntennetwerk van de MEL, vertrek bij het museum: Fromelles, Fournes-en-Weppes, Le Maisnil, Radinghem-en-Weppes, Aubers en Herlies.',
  y:'🧭 Erheen',src:'Gegevens: Banatic-gids (Frans ministerie van Binnenlandse Zaken) en websites van de gemeentehuizen.'},
 de:{h:'Ihre 10 Rathäuser',c:'10 Dörfer',i:'Wählen Sie Ihr Dorf: Kontakt zum Rathaus und kommende Termine.',ch:'Mein Dorf',maire:'Bürgermeister/in',site:'Website des Rathauses',rdv:function(n){return n?n+' kommende'+(n>1?'':'r')+' Termin'+(n>1?'e':'')+' in der App':'Noch keine Termine eingetragen'},voir:'Termine ansehen',
  d:'Die Weppes entdecken',dc:'2 Ideen',
  m1:'Museum der Schlacht von Fromelles',m2:'Das Museum erzählt von der Schlacht am 19. und 20. Juli 1916, als australische und britische Soldaten die deutschen Linien angriffen. Gegenüber liegt der Soldatenfriedhof Pheasant Wood. Ein bewegender Besuch, mit Familie oder Freunden.',
  c1:'Radroute „Les Weppes“ (37\u00a0km)',c2:'Eine ausgeschilderte Runde im Knotenpunktnetz der MEL, Start am Museum: Fromelles, Fournes-en-Weppes, Le Maisnil, Radinghem-en-Weppes, Aubers und Herlies.',
  y:'🧭 Hinkommen',src:'Kontaktdaten: Banatic-Verzeichnis (französisches Innenministerium) und Websites der Rathäuser.'},
 es:{h:'Sus 10 ayuntamientos',c:'10 pueblos',i:'Elija su pueblo: datos del ayuntamiento y próximas citas.',ch:'Mi pueblo',maire:'Alcalde/sa',site:'Web del ayuntamiento',rdv:function(n){return n?n+' cita'+(n>1?'s':'')+' próxima'+(n>1?'s':'')+' en la app':'Aún no hay citas introducidas'},voir:'Ver la agenda',
  d:'Descubrir los Weppes',dc:'2 ideas',
  m1:'Museo de la Batalla de Fromelles',m2:'El museo cuenta la batalla del 19 y 20 de julio de 1916, cuando soldados australianos y británicos atacaron las líneas alemanas. Enfrente está el cementerio militar de Pheasant Wood. Una visita conmovedora, en familia o con amigos.',
  c1:'Ruta en bici «Les Weppes» (37\u00a0km)',c2:'Un circuito señalizado de la red de nudos de la MEL, con salida en el museo: Fromelles, Fournes-en-Weppes, Le Maisnil, Radinghem-en-Weppes, Aubers y Herlies.',
  y:'🧭 Cómo llegar',src:'Datos: directorio Banatic (Ministerio del Interior francés) y webs de los ayuntamientos.'}
};
function lg(){var l=String(document.documentElement.lang||'fr').slice(0,2);return X[l]?l:'fr'}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var KEY='wpr_village',cur;try{cur=localStorage.getItem(KEY)}catch(x){}
if(!M.some(function(m){return m[0]===cur}))cur='fromelles';
function nb(k){try{var t=new Date(),d=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
 var s={};EVS.forEach(function(v){if(v.key===k&&(v.end||v.d)>=d)s[v.d+'|'+v.t]=1});return Object.keys(s).length}catch(x){return 0}}
var css=document.createElement('style');
css.textContent='.mr select{font:inherit;font-size:16px;min-height:44px;padding:6px 10px;border-radius:12px;border:1px solid var(--line);background:#fff;color:var(--ink);width:100%;margin:6px 0 10px}.mr .who{font-size:14px;color:var(--muted)}.mr .lnk{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.mr .lnk a{display:inline-block;padding:8px 12px;border-radius:999px;border:1px solid var(--line);text-decoration:none;color:var(--navy);font-weight:600;font-size:14px}.mr .src{font-size:12px;color:var(--muted);margin-top:10px}';
document.head.appendChild(css);
function sec(id,ic){var d=document.getElementById(id);if(d)return d;d=document.createElement('details');d.className='sec';d.id=id;d.setAttribute('translate','no');
 d.innerHTML='<summary><span class="ic">'+ic+'</span><span class="h"></span><span class="c"></span></summary><div class="body"></div>';return d}
var A=sec('maville','🏛️'),D=sec('decouvrir','🌾');A.classList.add('mr');
function draw(){var x=X[lg()],m=M.filter(function(r){return r[0]===cur})[0],n=nb(m[0]);
 A.querySelector('.h').textContent=x.h;A.querySelector('.c').textContent=x.c;
 A.querySelector('.body').innerHTML='<p class="intro">'+e(x.i)+'</p><label>'+e(x.ch)+' <select id="mrSel">'+M.map(function(r){return '<option value="'+r[0]+'"'+(r[0]===cur?' selected':'')+'>'+e(r[1])+'</option>'}).join('')+'</select></label>'+
  '<div class="card"><div class="k">'+e({fr:'Mairie',en:'Town hall',nl:'Gemeentehuis',de:'Rathaus',es:'Ayuntamiento'}[lg()])+'</div><div class="n">'+e(m[1])+'</div><div class="m">📍 '+e(m[2])+'<br>📞 <a href="tel:'+m[3].replace(/\s/g,'')+'">'+e(m[3])+'</a><br>✉️ <a href="mailto:'+e(m[4])+'">'+e(m[4])+'</a><br><span class="who">'+e(x.maire)+(lg()==='fr'?' : ':': ')+e(m[5])+'</span><br>📅 '+e(x.rdv(n))+'</div>'+
  '<div class="lnk"><a href="#agenda" id="mrAg">'+e(x.voir)+'</a><a href="'+e(m[6])+'" target="_blank" rel="noopener">'+e(x.site)+' ↗</a><a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Mairie '+m[2])+'" target="_blank" rel="noopener">'+e(x.y)+'</a></div></div>'+
  '<p class="src">'+e(x.src)+'</p>';
 A.querySelector('#mrSel').onchange=function(){cur=this.value;try{localStorage.setItem(KEY,cur)}catch(y){}draw()};
 A.querySelector('#mrAg').onclick=function(ev){var g=document.getElementById('agenda');if(g){ev.preventDefault();A.open=false;g.open=true;g.scrollIntoView({block:'start',behavior:'smooth'})}};
 D.querySelector('.h').textContent=x.d;D.querySelector('.c').textContent=x.dc;
 D.querySelector('.body').innerHTML='<div class="card"><div class="k">🖼️ '+e(x.m1.split(' ')[0])+'</div><div class="n">'+e(x.m1)+'</div><div class="m">📍 Rue de la Basse Ville, 59249 Fromelles<br>'+e(x.m2)+'</div><div class="acts"><a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Musée de la Bataille de Fromelles')+'" target="_blank" rel="noopener">'+e(x.y)+'</a></div></div>'+
  '<div class="card"><div class="k">🚲 Points-Nœuds</div><div class="n">'+e(x.c1)+'</div><div class="m">'+e(x.c2)+'</div><div class="acts"><a href="https://lillemetropole.fr/sites/default/files/2025-01/dy_pliant_Les_Weppes.pdf" target="_blank" rel="noopener">🗺️ PDF (MEL)</a></div></div>'}
function place(){var main=document.querySelector('main');if(!main)return;if(!A.parentNode)main.insertBefore(A,main.firstChild);
 var ag=document.getElementById('agenda');if(!D.parentNode){if(ag&&ag.nextSibling)main.insertBefore(D,ag.nextSibling);else main.appendChild(D)}draw()}
function go(){place();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 var R=window.render;if(typeof R==='function')window.render=function(){R.apply(this,arguments);try{draw()}catch(y){}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
