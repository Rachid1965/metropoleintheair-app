/* MODÈLE CARCASSONNE pour les applis de ville (29/12/2026, accord de Christophe : « go pour les apps choisies »)
   Paris, Lyon, Bordeaux, Toulouse, Nantes, Montpellier, Bruxelles, Londres, New York.
   Chargé par index.html après la configuration : window.ITA_MOD={nuit:'paris',sortir:'paris',v:{fr:'Paris',en:'Paris',...}}
   - « 🔎 Chercher » et sa case sur une ligne, tout en haut ; zone de « Où ? » rappelée au-dessus des résultats
   - tuiles « ☀️ Le jour » / « 🌙 La nuit » (La nuit par défaut après 18 h)
   - « La nuit » : soirées du guide (data/guide/nuit-<ville>.js), filtres, dates en menus déroulants (7 jours puis par mois)
   - « Où sortir ce soir ? » (data/sortir/<ville>.json, s'il existe) : « Boire un verre ? » / « Commencer la nuit ? »
   - titres Agenda et Autour sur une ligne ; doigt sur « Où ? »
   Aucune source de notes citée. 5 langues. */
(function(){
if(window.__itaMod)return;window.__itaMod=1;
var M=window.ITA_MOD||{};if(!M.nuit)return;if(M.mois===undefined)M.mois=1; /* 30/12 : Année › Mois › Jour partout */
var B0='https://app.metropoleintheair.com/';
function $(i){return document.getElementById(i)}
function lg(){var q='';try{if(typeof L==='string')q=L}catch(e){}if(!q)try{if(typeof LANG==='string')q=LANG}catch(e){}if(!q)try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang}catch(e){}q=String(q||'fr').slice(0,2);return ['fr','en','nl','de','es'].indexOf(q)>=0?q:'fr'}
function V(){var v=M.v||{};return v[lg()]||v.fr||''}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var LOC={fr:'fr-FR',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES'};
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function now(){var d=new Date();if(M.tz){try{var z=new Date(d.toLocaleString('en-US',{timeZone:M.tz}));if(!isNaN(z))return z}catch(e){}}return d}

/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=
'.jn{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 12px}.jn .t{display:flex;flex-direction:column;align-items:center;gap:2px;border-radius:16px;padding:14px 8px 12px;border:1px solid var(--line,#e6e0da);background:#fff;cursor:pointer;font:600 16px Gelasio,Georgia,serif;transition:opacity .2s,transform .1s}.jn .t:active{transform:scale(.97)}.jn .t .i{font-size:26px;line-height:1}.jn .t .c{font:500 12px Inter,sans-serif;opacity:.85}.jn .t.jo{background:#fff4d6;border-color:#e9c46a;color:#6b4a00}.jn .t.nu{background:#2a1d40;border-color:#2a1d40;color:#fff}.jn .t[aria-pressed=false]{opacity:.5}.jn .t[aria-pressed=true]{box-shadow:0 0 0 2px var(--navy,#333)}.jnOff{display:none!important}'+
'#chercher{margin:10px 0 6px}#chercher>summary{display:none!important}#chercher>.body{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:8px 10px 8px 12px}#chercher .qL{font:600 16px Gelasio,Georgia,serif;color:var(--navy);white-space:nowrap}#chercher .qbox{flex:1;min-width:0;margin:0}#chercher #qHint,#chercher #qR,#chercher #qZ{flex-basis:100%}#chercher #qHint:empty,#chercher #qZ:empty{display:none}#qZ{font:500 12.5px Inter,sans-serif;color:var(--muted);margin-top:2px}.ouBox{margin-top:0;position:relative}.ouBox>.itaDp{right:30px;bottom:-7px}'+
'#la-nuit{background:#fff;border:1px solid var(--line,#e6e0da);border-radius:16px;padding:12px 12px 6px;margin:0 0 12px}#la-nuit .intro{margin:0 0 6px}'+
'.nuF{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}.nuF button{font:600 12.5px Inter,sans-serif;border:1px solid var(--line);background:var(--cream);border-radius:14px;padding:6px 11px;color:var(--ink);cursor:pointer;min-height:32px}.nuF button.on{background:var(--navy);color:#fff;border-color:var(--navy)}.nuD{font:600 13px Inter,sans-serif;color:var(--navy);margin:14px 0 2px}.nuD::first-letter{text-transform:uppercase}details.nuG .nuD:first-child{margin-top:6px}'+
'details.nuX{margin-top:18px;border:0;background:transparent}details.nuX>summary{font:700 17px Gelasio,Georgia,serif;color:#fff;background:#2a1d40;border-radius:12px}details.nuX>summary::after{color:#fff;margin-left:auto}details.nuX>.in{padding:2px 0 0}.nuSoir{border:2px solid var(--navy)}.nuJ{text-transform:none;font-weight:600;color:var(--navy)}.nuJ::first-letter{text-transform:uppercase}'+
'#agenda summary .h,#pas-loin summary .h{white-space:nowrap;overflow:hidden;min-width:0}#agenda summary,#pas-loin summary{gap:8px}';
document.head.appendChild(css);

/* ---------- textes ---------- */
var TX={
fr:{jour:'Le jour',nuit:'La nuit',rdv:'rendez-vous',ch:'Chercher',ph:'Ex. : concert, loto…',dans:'dans : ',h:'La nuit',i:'Pour les noctambules : DJ, clubs, concerts et spectacles du soir, à {v} et autour.',f:['Ce soir','Demain','Ce week-end','Tout'],vide:'Rien de prévu pour ce choix. Regardez « Tout ».',go:'Y aller',bil:'Billets',met:'métro',n:['soirée','soirées'],gr:'gratuit',chq:'chaque soir jusqu’au '},
en:{jour:'Day',nuit:'Night',rdv:'events',ch:'Search',ph:'E.g. concert, bingo…',dans:'in: ',h:'The night',i:'For night owls: DJs, clubs, gigs and evening shows in and around {v}.',f:['Tonight','Tomorrow','This weekend','All'],vide:'Nothing planned for this choice. Try “All”.',go:'Get there',bil:'Tickets',met:'subway',n:['night out','nights out'],gr:'free',chq:'every evening until '},
nl:{jour:'Overdag',nuit:'De nacht',rdv:'activiteiten',ch:'Zoeken',ph:'Bv. concert, bingo…',dans:'in: ',h:'De nacht',i:'Voor nachtuilen: dj’s, clubs, concerten en avondvoorstellingen in en rond {v}.',f:['Vanavond','Morgen','Dit weekend','Alles'],vide:'Niets gepland voor deze keuze. Kijk bij „Alles”.',go:'Erheen',bil:'Tickets',met:'metro',n:['avond','avonden'],gr:'gratis',chq:'elke avond tot '},
de:{jour:'Am Tag',nuit:'Die Nacht',rdv:'Termine',ch:'Suchen',ph:'Z. B. Konzert, Bingo…',dans:'in: ',h:'Die Nacht',i:'Für Nachtschwärmer: DJs, Clubs, Konzerte und Abendvorstellungen in und um {v}.',f:['Heute Abend','Morgen','Dieses Wochenende','Alle'],vide:'Nichts geplant für diese Auswahl. Schauen Sie unter „Alle“.',go:'Hinkommen',bil:'Tickets',met:'U-Bahn',n:['Abend','Abende'],gr:'gratis',chq:'jeden Abend bis '},
es:{jour:'De día',nuit:'La noche',rdv:'eventos',ch:'Buscar',ph:'Ej.: concierto, bingo…',dans:'en: ',h:'La noche',i:'Para noctámbulos: DJ, clubs, conciertos y espectáculos nocturnos en {v} y alrededores.',f:['Esta noche','Mañana','Este fin de semana','Todo'],vide:'Nada previsto para esta opción. Mire «Todo».',go:'Cómo llegar',bil:'Entradas',met:'metro',n:['salida','salidas'],gr:'gratis',chq:'cada noche hasta el '}};
var SX={fr:{h:'Où sortir ?',o1:'Boire un verre ?',o2:'Commencer la nuit ?',b:'Un verre ce soir : notre sélection',i:'Chaque semaine, nous choisissons 7 endroits pour boire un verre, un par jour.',s:'Ce soir',m:'🔥 On nous en a parlé',j:['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche']},
en:{h:'Where to go out?',o1:'Grab a drink?',o2:'Start the night?',b:'A drink tonight: our pick',i:'Every week we choose 7 places for a drink, one for each day.',s:'Tonight',m:'🔥 People told us about it',j:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']},
nl:{h:'Waar uitgaan?',o1:'Iets drinken?',o2:'De nacht beginnen?',b:'Vanavond iets drinken: onze keuze',i:'Elke week kiezen we 7 plekken om iets te drinken, één per dag.',s:'Vanavond',m:'🔥 Er werd ons over verteld',j:['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag']},
de:{h:'Wohin ausgehen?',o1:'Etwas trinken?',o2:'Die Nacht beginnen?',b:'Heute Abend ein Glas: unsere Auswahl',i:'Jede Woche wählen wir 7 Orte für ein Glas aus, einen pro Tag.',s:'Heute Abend',m:'🔥 Man hat uns davon erzählt',j:['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']},
es:{h:'¿Dónde salir?',o1:'¿Tomar algo?',o2:'¿Empezar la noche?',b:'Una copa esta noche: nuestra selección',i:'Cada semana elegimos 7 sitios para tomar algo, uno por día.',s:'Esta noche',m:'🔥 Nos han hablado de él',j:['lunes','martes','miércoles','jueves','viernes','sábado','domingo']}};
var ICO={dj:'🎧',club:'🪩',concert:'🎷',spec:'🎭',fete:'🎉',fam:'✨',cave:'🍷',pub:'🍺',bar:'🍸'};

/* ---------- mise en place de la page ---------- */
var GU=!!M.guide,main=GU?document.body:document.querySelector('main'),ch=GU?null:$('chercher'),ou=GU?null:document.querySelector('.ouBox');if(!main||(!GU&&!ch))return;
if(GU){var gw=document.createElement('div');gw.className='w jnW';var an=document.querySelector(M.apres||'header');if(!an)return;an.parentNode.insertBefore(gw,an.nextSibling);ch=document.createElement('span');gw.appendChild(ch);document.documentElement.classList.add('jnGuide');
 var cg=document.createElement('style');cg.textContent=
 '.jnW{padding-top:12px}.jnW .jn{margin:0 0 12px}#la-nuit{background:#fff;color:#0b1d3a;font:15px/1.45 system-ui,-apple-system,sans-serif}#la-nuit .intro{font-size:13.5px;color:#5a6478;margin:0 0 8px}'+
 '#la-nuit details.day{background:#fff;border-radius:14px;margin:8px 0;border:1px solid #e3dccb;overflow:hidden}#la-nuit details.day>summary{list-style:none;cursor:pointer;padding:12px 15px;display:flex;align-items:center;gap:10px;font-weight:600;font-size:14.5px}#la-nuit details.day>summary::-webkit-details-marker{display:none}'+
 '#la-nuit details.day>summary .c{margin-left:auto;background:#0b1d3a;color:#e9c46a;border-radius:12px;font-size:12px;padding:2px 9px}#la-nuit details.day>summary::after{content:\'\u25be\';color:#5a6478}#la-nuit details.day[open]>summary::after{transform:rotate(180deg)}#la-nuit details.day .in{padding:0 10px 6px}'+
 '#la-nuit .card{background:#fbf8f1;border-radius:14px;padding:12px 14px;margin:8px 0;border:1px solid #e3dccb}#la-nuit .card .n{font:600 17px/1.25 Gelasio,Georgia,serif;margin:4px 0}#la-nuit .card .m{font-size:13px;color:#5a6478}#la-nuit .card .acts{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}#la-nuit .card .acts a{font:500 12.5px system-ui,sans-serif;text-decoration:none;border:1px solid #e3dccb;background:#fff;border-radius:14px;padding:5px 10px;color:#0b1d3a}'+
 '#la-nuit .nuVl{font-size:13.5px;color:#0b1d3a;margin:0 0 8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}#nuVb{font:600 12.5px system-ui,sans-serif;border:1px solid #e3dccb;background:#fbf8f1;border-radius:14px;padding:5px 10px;color:#0b1d3a;cursor:pointer}'+
 '#la-nuit .empty{font-size:14px;color:#5a6478;padding:8px 2px}html.jnGuide .jnOff{display:none!important}.jnW .jn .t{color:#0b1d3a}';
 document.head.appendChild(cg)}
else{main.insertBefore(ch,main.firstChild);ch.open=true}
var body=GU?null:ch.querySelector('.body'),qb=GU?null:ch.querySelector('.qbox');
if(body&&qb&&!$('qL2')){var lab=document.createElement('span');lab.className='qL';lab.innerHTML='🔎 <span id="qL2"></span>';body.insertBefore(lab,qb);
 var z=document.createElement('div');z.id='qZ';var qr=$('qR');if(qr)body.insertBefore(z,qr);else body.appendChild(z)}
var ap=ou||ch;
var jn=document.createElement('div');jn.className='jn';jn.id='jn';jn.setAttribute('translate','no');
jn.innerHTML='<button type="button" class="t jo" data-v="jour"><span class="i">☀️</span><span class="l" id="jnJ"></span><span class="c" id="jnJc"></span></button><button type="button" class="t nu" data-v="nuit"><span class="i">🌙</span><span class="l" id="jnN"></span><span class="c" id="jnNc"></span></button>';
ap.parentNode.insertBefore(jn,ap.nextSibling);
var sec=document.createElement('section');sec.id='la-nuit';sec.setAttribute('translate','no');
sec.innerHTML=M.mois?'<p class="intro" id="nuI" hidden></p><div id="nuV"></div><div id="nuO"></div><div class="nuF" id="nuF"></div><div id="nu"></div>':'<p class="intro" id="nuI"></p><div id="nuV"></div><div class="nuF" id="nuF"></div><div id="nu"></div><div id="nuO"></div>';
jn.parentNode.insertBefore(sec,jn.nextSibling);
if(ou&&!ou.querySelector('.itaDp')){var dp=document.createElement('span');dp.className='itaDp';dp.setAttribute('aria-hidden','true');dp.innerHTML='<span class="r"></span><span class="d">👆</span>';ou.appendChild(dp)}

/* ---------- Le jour / La nuit ---------- */
var hh=new Date().getHours(),MODE=(hh>=18||hh<5)?'nuit':'jour';try{var mm=sessionStorage.getItem('jn-'+M.nuit);if(mm)MODE=mm}catch(e){}
function jourSecs(){if(GU)return [].slice.call(document.querySelectorAll(M.jour||'section.sec'));return [].slice.call(main.querySelectorAll(':scope>details.sec')).filter(function(d){return d.id!=='chercher'})}
function tuiles(){var x=TX[lg()];$('jnJ').textContent=x.jour;$('jnN').textContent=x.nuit;
 var a=(typeof M.jourN==='function'?String(M.jourN()||''):'')||(GU?(document.querySelector(M.cpt||'.cptT b')||{}).textContent:($('agN')||{}).textContent)||'',n=(a.replace(/[\s\u202f\u00a0.,'’]/g,'').match(/\d+/)||[''])[0];$('jnJc').textContent=n?(+n).toLocaleString(LOC[lg()])+' '+x.rdv:'';$('jnNc').textContent=NB?NB+' '+x.n[NB>1?1:0]:'';
 jourSecs().forEach(function(d){if(d!==sec&&!d.contains(sec))d.classList.toggle('jnOff',MODE!=='jour')});sec.classList.toggle('jnOff',MODE!=='nuit');try{var de=document.documentElement;de.classList.remove('jnPreN');de.classList.toggle('jnN',MODE==='nuit')}catch(e){}
 [].forEach.call(jn.querySelectorAll('.t'),function(b){b.setAttribute('aria-pressed',b.dataset.v===MODE)});
 var p=x.ph,q=$('q');if(q&&q.getAttribute('placeholder')!==p)q.setAttribute('placeholder',p);
 var h=$('qH');if($('qL2'))$('qL2').textContent=h?h.textContent:x.ch;
 var sel=$('ou'),zz=(q&&q.value.trim()&&sel&&sel.selectedIndex>=0)?x.dans+sel.options[sel.selectedIndex].textContent:'';if($('qZ')&&$('qZ').textContent!==zz)$('qZ').textContent=zz;
 var c=$('agN'),m=c&&c.textContent.match(/^\s*(\d+)/);if(m&&c.textContent!==m[1])c.textContent=m[1];
 var ah=document.querySelector('#agenda summary .h'),tn=ah&&ah.firstChild;if(tn&&tn.nodeType===3){var i2=tn.nodeValue.lastIndexOf(', ');if(i2>0)tn.nodeValue=tn.nodeValue.slice(0,i2)}
 fit()}
if(GU){document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest(M.villes||'#cities')){VALL=false;setTimeout(function(){try{nuit()}catch(x){}},60)}});document.addEventListener('change',function(){setTimeout(function(){try{nuit()}catch(x){}},60)})}
try{var amT;new MutationObserver(function(){if(MODE!=='nuit')return;clearTimeout(amT);amT=setTimeout(function(){jourSecs().forEach(function(d){if(d!==sec&&!d.contains(sec)&&!d.classList.contains('jnOff'))d.classList.add('jnOff')})},30)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
jn.addEventListener('click',function(e){var b=e.target.closest('.t');if(!b)return;MODE=b.dataset.v;try{sessionStorage.setItem('jn-'+M.nuit,MODE)}catch(e){}tuiles()});
function fit(){['#agenda','#pas-loin'].forEach(function(s){var h=document.querySelector(s+' summary .h');if(!h||!h.clientWidth)return;var sp=h.querySelector('.sub');if(sp)sp.style.display='none';var f=17;h.style.fontSize=f+'px';while(h.scrollWidth>h.clientWidth&&f>12){f-=.5;h.style.fontSize=f+'px'}})}

/* ---------- La nuit ---------- */
var F=3,NB=0,VALL=false;
function nuit(){var N=window['ITA_NUIT_'+M.nuit.toUpperCase()];if(!N)return;var x=TX[lg()],t0=now(),A=iso(t0),Bd=iso(new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+1)),we=[];
 for(var i=0;i<7;i++){var d=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+i);if([5,6,0].indexOf(d.getDay())>=0)we.push(iso(d));if(d.getDay()===0&&i>0)break}
 var fut=N.filter(function(s){return s.d>=A}),VF=null;try{VF=M.filtre&&M.filtre()}catch(e){}
 var vv=$('nuV');if(vv){vv.innerHTML='';if(VF){var f2=fut.filter(VF.test),VX={fr:['Soirées à ','Voir toute la métropole','Revenir à ','Rien de prévu ici : toute la métropole'],en:['Nights out in ','See the whole metropolis','Back to ','Nothing here: whole metropolis'],nl:['Uitgaan in ','Hele metropool bekijken','Terug naar ','Niets hier: hele metropool'],de:['Abends in ','Ganze Metropole ansehen','Zurück zu ','Nichts hier: ganze Metropole'],es:['Noches en ','Ver toda la metrópolis','Volver a ','Nada aquí: toda la metrópolis']}[lg()];
  if(!f2.length)vv.innerHTML='<p class="nuVl">📍 '+esc(VX[3])+'</p>';else{if(!VALL)fut=f2;vv.innerHTML='<p class="nuVl">📍 '+esc(VALL?'':VF.lab+' · '+f2.length+' '+TX[lg()].n[f2.length>1?1:0])+' <button type="button" id="nuVb">'+esc(VALL?VX[2]+VF.lab:VX[1])+' ›</button></p>';$('nuVb').onclick=function(){VALL=!VALL;nuit()}}}}
 var Q=[function(s){return s.d===A},function(s){return s.d===Bd},function(s){return we.indexOf(s.d)>=0},function(){return true}],L2=fut.filter(Q[F]);NB=fut.length;
 if(F>=2){var k=function(s){return s.t+'|'+s.l+'|'+s.h},last={},cnt={},seen={};L2.forEach(function(s){last[k(s)]=s.d;cnt[k(s)]=(cnt[k(s)]||0)+1});
  L2=L2.filter(function(s){var K=k(s);if(cnt[K]<3)return true;if(seen[K])return false;seen[K]=1;s._fin=last[K];return true})}
 $('nuI').textContent=x.i.replace('{v}',V());
 $('nuF').innerHTML=x.f.map(function(t,i){return '<button type="button" data-f="'+i+'" class="'+(i===F?'on':'')+'">'+esc(t)+'</button>'}).join('');
 [].forEach.call($('nuF').querySelectorAll('button'),function(b){b.onclick=function(){F=+b.dataset.f;nuit()}});
 if(!L2.length){$('nu').innerHTML='<div class="empty">'+esc(x.vide)+'</div>';tuiles();return}
 var OP={};[].forEach.call(document.querySelectorAll('#nu details[data-k]'),function(d){OP[d.dataset.k]=d.open});
 var lim=iso(new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+7)),grp=F>=2,G=[];
 L2.forEach(function(s){var kk=!grp?'':(s.d<lim?s.d:s.d.slice(0,7)),g=G[G.length-1];if(!g||g.k!==kk){g={k:kk,l:[]};G.push(g)}g.l.push(s)});
 function jour(dd){return new Date(dd+'T12:00:00').toLocaleDateString(LOC[lg()],{weekday:'long',day:'numeric',month:'long'})}
 function mois(m){var t=new Date(m+'-15T12:00:00').toLocaleDateString(LOC[lg()],{month:'long',year:'numeric'});return '📅 '+t.charAt(0).toUpperCase()+t.slice(1)}
 function carteS(s){var t=(lg()!=='fr'&&s.tr&&s.tr[lg()])||s.t,pr=s.g?x.gr:(s.p||''),map='https://www.google.com/maps/dir/?api=1&destination='+s.la+','+s.lo+'&travelmode=transit';
   var fin=s._fin&&s._fin>s.d?' · '+x.chq+new Date(s._fin+'T12:00:00').toLocaleDateString(LOC[lg()],{day:'numeric',month:'long'}):'';
   return '<div class="card"><div class="m">'+(ICO[s.k]||'🌙')+' '+esc((s.h||'').replace(':','h'))+esc(fin)+(pr?' · '+esc(pr):'')+'</div><div class="n">'+esc(t)+'</div><div class="m">📍 '+esc(s.l)+(s.c?' · '+esc(s.c):'')+(s.s?' · 🚇 '+esc(s.s):'')+'</div><div class="acts">'+(s.la!=null?'<a href="'+map+'" target="_blank" rel="noopener">🧭 '+esc(x.go)+'</a>':'')+(s.u?'<a href="'+esc(s.u)+'" target="_blank" rel="noopener">🎟️ '+esc(x.bil)+'</a>':'')+'</div></div>'}
 var h='';if(grp&&M.mois){var MS=[];L2.forEach(function(s){var mk=s.d.slice(0,7),m=MS[MS.length-1];if(!m||m.k!==mk){m={k:mk,j:[]};MS.push(m)}var jj=m.j[m.j.length-1];if(!jj||jj.k!==s.d){jj={k:s.d,l:[]};m.j.push(jj)}jj.l.push(s)});
  var AN=[];MS.forEach(function(m){var y=m.k.slice(0,4),a=AN[AN.length-1];if(!a||a.k!==y){a={k:y,m:[],n:0};AN.push(a)}a.m.push(m);m.j.forEach(function(j){a.n+=j.l.length})});
  AN.forEach(function(a){h+='<details class="day nuG nuA" data-k="'+a.k+'"'+(OP[a.k]?' open':'')+'><summary>📆 '+a.k+'<span class="c">'+a.n+'</span></summary><div class="in">';a.m.forEach(function(m){
  var n=0;m.j.forEach(function(j){n+=j.l.length});var mm=new Date(m.k+'-15T12:00:00').toLocaleDateString(LOC[lg()],{month:'long'});h+='<details class="day nuG nuM" data-k="'+m.k+'"'+(OP[m.k]?' open':'')+'><summary>'+esc(mm.charAt(0).toUpperCase()+mm.slice(1))+'<span class="c">'+n+'</span></summary><div class="in">';
   m.j.forEach(function(j){h+='<details class="day nuG nuJ2" data-k="'+j.k+'"'+(OP[j.k]?' open':'')+'><summary>'+esc(jour(j.k))+'<span class="c">'+j.l.length+'</span></summary><div class="in">'+j.l.map(carteS).join('')+'</div></details>'});h+='</div></details>'});h+='</div></details>'})}
 else G.forEach(function(g,gi){var o=OP[g.k]!==undefined?OP[g.k]:gi===0;if(grp)h+='<details class="day nuG" data-k="'+g.k+'"'+(o?' open':'')+'><summary>'+esc(g.k.length===10?jour(g.k):mois(g.k))+'<span class="c">'+g.l.length+'</span></summary><div class="in">';var cur=grp&&g.k.length===10?g.k:'';
  g.l.forEach(function(s){if(s.d!==cur){cur=s.d;h+='<div class="nuD">'+esc(jour(s.d))+'</div>'}h+=carteS(s)});
  if(grp)h+='</div></details>'});
 $('nu').innerHTML=h;tuiles()}
var sc=document.createElement('script');sc.src=B0+'data/guide/nuit-'+M.nuit+'.js?t='+Math.floor(Date.now()/12e4);sc.onload=nuit;document.head.appendChild(sc);

/* ---------- Où sortir ce soir ? ---------- */
var D=null;
function carte(v,tete,soir){var x=TX[lg()],map='https://www.google.com/maps/dir/?api=1&destination='+v.lat+','+v.lng+'&travelmode=transit';
 return '<div class="card'+(soir?' nuSoir':'')+'">'+(tete?'<div class="m nuJ">'+tete+'</div>':'')+'<div class="n">'+(ICO[v.t]||'🍸')+' '+esc(v.n)+'</div><div class="m">'+esc((v.d&&(v.d[lg()]||v.d.fr))||'')+'</div><div class="m">📍 '+esc(v.a)+'</div><div class="acts"><a href="'+map+'" target="_blank" rel="noopener">🧭 '+esc(x.go)+'</a></div></div>'}
function sortir(){if(!D||!$('nuO'))return;var x=SX[lg()],B={};(D.bars||[]).forEach(function(b){B[b.n]=b});var auj=((now().getDay()+6)%7)+1;
 var J=((D.selection||{}).jours||[]).filter(function(e){return B[e.n]}).slice().sort(function(a,b){return ((a.j-auj+7)%7)-((b.j-auj+7)%7)});
 var CL=D.clubs||[];if(!J.length&&!CL.length){$('nuO').innerHTML='';return}
 function tete(e){return (e.j===auj?'<b>'+esc(x.s)+'</b> · ':'')+esc(x.j[e.j-1])+(e.tag==='monte'?' · '+esc(x.m):'')}
 var OP={};[].forEach.call($('nuO').querySelectorAll('details[data-k]'),function(d){OP[d.dataset.k]=d.open});function op(k){return OP[k]?' open':''}
 $('nuO').innerHTML='<details class="day nuX" data-k="x"'+op('x')+'><summary>🍸 '+esc(x.h)+'</summary><div class="in">'+
  (J.length?'<details class="day" data-k="v"'+op('v')+'><summary>🍷 '+esc(x.o1)+'<span class="c">'+J.length+'</span></summary><div class="in"><div class="nuD">'+esc(x.b)+'</div><p class="intro">'+esc(x.i)+'</p>'+J.map(function(e){return carte(B[e.n],tete(e),e.j===auj)}).join('')+'</div></details>':'')+
  (CL.length?'<details class="day" data-k="c"'+op('c')+'><summary>🪩 '+esc(x.o2)+'<span class="c">'+CL.length+'</span></summary><div class="in">'+CL.map(function(v){return carte(v)}).join('')+'</div></details>':'')+'</div></details>'}
fetch(B0+'data/sortir/'+(M.sortir||M.nuit)+'.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){D=j;sortir()}).catch(function(){});

/* ---------- liaisons ---------- */
var R=window.render;if(typeof R==='function')window.render=function(){R.apply(this,arguments);try{nuit();sortir();tuiles()}catch(e){}};
new MutationObserver(function(){try{nuit();sortir();tuiles()}catch(e){}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('input',function(e){if(e.target&&e.target.id==='q')tuiles()});document.addEventListener('change',function(e){if(e.target&&e.target.id==='ou')tuiles()});
tuiles();setInterval(tuiles,1500);addEventListener('resize',fit);
})();

/* ---------- bandeau compact, comme Carcassonne (29/12/2026, demande de Christophe : « la réduction des bandeaux… dès la homepage ») :
   une phrase par ligne (taille ajustée à la largeur, 5 langues), cadre du haut raccourci ---------- */
(function(){
if(window.__itaBand||!document.querySelector('.hero h1'))return;window.__itaBand=1;
var st=document.createElement('style');st.textContent=
'header .brand{flex:1;min-width:0}header .s,.hero h1 .l1,.hero h1 .l2{white-space:nowrap;overflow:hidden}header .s>span,.hero h1 span>span{display:inline-block}'+
'header button{flex:none;max-width:68px;line-height:1.15}header .t{white-space:nowrap}'+
'.hero{padding:10px 14px 10px}.hero h1{line-height:1.22}.hero h1 .l1,.hero h1 .l2{display:block}.hero h1 .l2{font-size:20px}'+
'.hero p{margin-top:4px;font-size:13px}.hero .cpt{margin:4px 0 0}.hero .prof:empty{display:none}.hero .prof{margin-top:6px}';
document.head.appendChild(st);
function wrap(el,cls){var o=document.createElement('span');if(cls)o.className=cls;var i=document.createElement('span');o.appendChild(i);return [o,i]}
var s=document.querySelector('header .s');
if(s&&!(s.firstElementChild&&s.firstElementChild.tagName==='SPAN'&&s.childNodes.length===1)){var w=document.createElement('span');while(s.firstChild)w.appendChild(s.firstChild);s.appendChild(w)}
var h=document.querySelector('.hero h1');
if(h&&!h.querySelector('.l1')){var br=h.querySelector('br');if(br){var a=wrap(0,'l1'),b=wrap(0,'l2'),n;
 while((n=h.firstChild)&&n!==br)a[1].appendChild(n);h.removeChild(br);while(h.firstChild)b[1].appendChild(h.firstChild);h.appendChild(a[0]);h.appendChild(b[0])}}
var Lq=[['header .s',11.5,8.5],['.hero h1 .l1',25,14],['.hero h1 .l2',20,12]];
function aj(){Lq.forEach(function(x){var e=document.querySelector(x[0]),t=e&&e.firstElementChild;if(!t)return;e.style.fontSize=x[1]+'px';var wd=t.offsetWidth,d=e.clientWidth;if(wd>d&&d)e.style.fontSize=Math.max(x[2],Math.floor(x[1]*d/wd*10-1)/10)+'px'})}
aj();addEventListener('resize',aj);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(aj);
var o=new MutationObserver(aj);Lq.forEach(function(x){var e=document.querySelector(x[0]);if(e)o.observe(e,{childList:true,characterData:true,subtree:true})});
})();

/* Bas de page : « Infos et mentions » sur la même ligne que « Accessibilité » (30/12/2026, demande de Christophe) */
(function(){if(window.__itaFtLigne)return;window.__itaFtLigne=1;
function go(){var b=document.getElementById('ftBtn'),a=document.getElementById('itaAaF');if(!b||!a||b.dataset.ligne)return;var l=a.parentNode,old=b.parentNode;b.dataset.ligne=1;
 var s=document.createElement('span');s.textContent=' · ';s.className='ftSep';l.insertBefore(s,l.firstChild);l.insertBefore(b,l.firstChild);
 if(old&&old!==l&&!old.textContent.trim())old.parentNode.removeChild(old);
 b.style.cssText+='display:inline;padding:0;margin:0';var f=b.closest('footer');if(f){f.style.paddingTop='5px';f.style.paddingBottom='6px';f.style.lineHeight='1.35'}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();setTimeout(go,800);})();
