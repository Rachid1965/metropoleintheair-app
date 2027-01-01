/* MetropoleInTheAir-Lille : profils Habitant / Touriste / Noctambule (1/01/2027, comme Dunkerque).
   L'habitant choisit sa commune parmi les 95 de la MEL : l'agenda se règle sur elle et « Ma ville » porte son nom. */
(function(){
if(window.__melPt)return;window.__melPt=1;
var K='mel-profil',KC='mel-commune',COM=[["allenneslesmarais", "Allennes-les-Marais"], ["annoeullin", "Annœullin"], ["anstaing", "Anstaing"], ["armentieres", "Armentières"], ["aubers", "Aubers"], ["baisieux", "Baisieux"], ["bauvin", "Bauvin"], ["beaucampsligny", "Beaucamps-Ligny"], ["boisgrenier", "Bois-Grenier"], ["bondues", "Bondues"], ["bousbecque", "Bousbecque"], ["bouvines", "Bouvines"], ["capinghem", "Capinghem"], ["carnin", "Carnin"], ["chereng", "Chéreng"], ["comines", "Comines"], ["croix", "Croix"], ["deulemont", "Deûlémont"], ["don", "Don"], ["emmerin", "Emmerin"], ["englos", "Englos"], ["ennetieresenweppes", "Ennetières-en-Weppes"], ["erquinghemlesec", "Erquinghem-le-Sec"], ["erquinghemlys", "Erquinghem-Lys"], ["escobecques", "Escobecques"], ["fachesthumesnil", "Faches-Thumesnil"], ["forestsurmarque", "Forest-sur-Marque"], ["fournesenweppes", "Fournes-en-Weppes"], ["frelinghien", "Frelinghien"], ["fretin", "Fretin"], ["fromelles", "Fromelles"], ["gruson", "Gruson"], ["hallenneslezhaubourdin", "Hallennes-lez-Haubourdin"], ["halluin", "Halluin"], ["hantay", "Hantay"], ["haubourdin", "Haubourdin"], ["hem", "Hem"], ["herlies", "Herlies"], ["houplinancoisne", "Houplin-Ancoisne"], ["houplines", "Houplines"], ["illies", "Illies"], ["labassee", "La Bassée"], ["lachapelledarmentieres", "La Chapelle-d'Armentières"], ["lamadeleine", "La Madeleine"], ["lambersart", "Lambersart"], ["lannoy", "Lannoy"], ["lemaisnil", "Le Maisnil"], ["leers", "Leers"], ["lesquin", "Lesquin"], ["lezennes", "Lezennes"], ["lille", "Lille"], ["linselles", "Linselles"], ["lompret", "Lompret"], ["loos", "Loos"], ["lyslezlannoy", "Lys-lez-Lannoy"], ["marcq", "Marcq-en-Barœul"], ["marquettelezlille", "Marquette-lez-Lille"], ["marquillies", "Marquillies"], ["monsenbaroeul", "Mons-en-Barœul"], ["mouvaux", "Mouvaux"], ["neuvilleenferrain", "Neuville-en-Ferrain"], ["noyelleslesseclin", "Noyelles-lès-Seclin"], ["perenchies", "Pérenchies"], ["peronneenmelantois", "Péronne-en-Mélantois"], ["premesques", "Prémesques"], ["provin", "Provin"], ["quesnoysurdeule", "Quesnoy-sur-Deûle"], ["radinghemenweppes", "Radinghem-en-Weppes"], ["ronchin", "Ronchin"], ["roncq", "Roncq"], ["roubaix", "Roubaix"], ["saillylezlannoy", "Sailly-lez-Lannoy"], ["sainghinenmelantois", "Sainghin-en-Mélantois"], ["sainghinenweppes", "Sainghin-en-Weppes"], ["saintandrelezlille", "Saint-André-lez-Lille"], ["salome", "Salomé"], ["santes", "Santes"], ["seclin", "Seclin"], ["sequedin", "Sequedin"], ["templemars", "Templemars"], ["toufflers", "Toufflers"], ["tourcoing", "Tourcoing"], ["tressin", "Tressin"], ["vendeville", "Vendeville"], ["verlinghem", "Verlinghem"], ["vda", "Villeneuve-d'Ascq"], ["wambrechies", "Wambrechies"], ["warneton", "Warneton"], ["wasquehal", "Wasquehal"], ["wattignies", "Wattignies"], ["wattrelos", "Wattrelos"], ["wavrin", "Wavrin"], ["wervicqsud", "Wervicq-Sud"], ["wicres", "Wicres"], ["willems", "Willems"]];
var TX={
fr:{t:'Je suis…',s:"On range l'appli pour vous. Vous pourrez changer à tout moment.",p:{habitant:['🏠','Habitant','Ma ville, agenda, sorties'],touriste:['🧳','Touriste','Visiter, manger, dormir'],noctambule:['🌙','Noctambule','Sortir ce soir']},c:'changer',q:'Votre commune',ok:'Valider',sk:'Toute la métropole',mv:'Ma ville'},
en:{t:'I am…',s:'We arrange the app for you. You can change at any time.',p:{habitant:['🏠','Resident','My town, events, outings'],touriste:['🧳','Visitor','See, eat, sleep'],noctambule:['🌙','Night owl','Going out tonight']},c:'change',q:'Your town',ok:'OK',sk:'The whole metropolis',mv:'My town'},
nl:{t:'Ik ben…',s:'We richten de app voor u in. U kunt altijd wisselen.',p:{habitant:['🏠','Inwoner','Mijn stad, agenda, uitjes'],touriste:['🧳','Bezoeker','Bezoeken, eten, slapen'],noctambule:['🌙','Nachtuil','Vanavond uitgaan']},c:'wijzigen',q:'Uw gemeente',ok:'OK',sk:'De hele metropool',mv:'Mijn stad'},
de:{t:'Ich bin…',s:'Wir richten die App für Sie ein. Sie können jederzeit wechseln.',p:{habitant:['🏠','Einwohner','Meine Stadt, Termine, Ausflüge'],touriste:['🧳','Besucher','Besichtigen, essen, schlafen'],noctambule:['🌙','Nachtschwärmer','Heute Abend ausgehen']},c:'ändern',q:'Ihre Gemeinde',ok:'OK',sk:'Die ganze Metropole',mv:'Meine Stadt'},
es:{t:'Soy…',s:'Ordenamos la app para usted. Puede cambiar en cualquier momento.',p:{habitant:['🏠','Residente','Mi ciudad, agenda, salidas'],touriste:['🧳','Turista','Visitar, comer, dormir'],noctambule:['🌙','Noctámbulo','Salir esta noche']},c:'cambiar',q:'Su municipio',ok:'Aceptar',sk:'Toda la metrópoli',mv:'Mi ciudad'}};
function lg(){var l=(document.documentElement.lang||'fr').slice(0,2);return TX[l]?l:'fr'}
function $(i){return document.getElementById(i)}
function get(k){try{return localStorage.getItem(k||K)}catch(e){return null}}
function put(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nomC(c){for(var i=0;i<COM.length;i++)if(COM[i][0]===c)return COM[i][1];return ''}
var st=document.createElement('style');st.textContent=
'#ptOv{position:fixed;inset:0;z-index:99999;background:rgba(11,29,58,.84);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:20px}#ptOv[hidden]{display:none}'+
'#ptOv .bx{width:100%;max-width:420px;text-align:center;color:#fff}#ptOv h2{font:700 30px Gelasio,Georgia,serif;margin:0 0 6px;color:#e9c46a}#ptOv p{margin:0 0 20px;font-size:15px;opacity:.92}'+
'#ptOv button.ch{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 12px;padding:14px 18px;border:0;border-radius:16px;background:#fff;color:#14223b;text-align:left;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}'+
'#ptOv button.ch .i{font-size:30px}#ptOv button.ch b{display:block;font-size:18px}#ptOv button.ch small{font-size:13.5px;opacity:.75}'+
'#ptOv select{width:100%;padding:12px;border-radius:12px;border:0;font-size:16px;margin:0 0 12px;color:#14223b}#ptOv .ok{width:100%;padding:12px;border:0;border-radius:14px;background:#e9c46a;color:#0b1d3a;font:700 16px system-ui;cursor:pointer;margin-bottom:10px}#ptOv .sk{background:none;border:0;color:#fff;text-decoration:underline;font-size:14px;cursor:pointer}'+
'#ptChip{position:fixed;right:12px;bottom:14px;z-index:9000;border:0;border-radius:22px;padding:9px 14px;font:600 14px system-ui,sans-serif;background:#7a1633;color:#fff;box-shadow:0 3px 12px rgba(0,0,0,.25);cursor:pointer}'+
'.ptHide{display:none!important}#maville>summary,#durable>summary{display:none!important}#maville,#durable{border:0!important;background:none!important;padding:0!important;margin:0!important}#durable-w>.lead{display:none}';
document.head.appendChild(st);
var ov=document.createElement('div');ov.id='ptOv';ov.hidden=true;ov.innerHTML='<div class="bx"><h2 id="ptT"></h2><p id="ptS"></p><div id="ptB"></div></div>';document.body.appendChild(ov);
var chipB=document.createElement('button');chipB.type='button';chipB.id='ptChip';chipB.hidden=true;document.body.appendChild(chipB);
var CACHE={habitant:[],touriste:['durable-w','sport','sport-w'],noctambule:['maville-w','durable-w','sport','sport-w','expos','pour-vous']};
var SUB={fr:['Services, démarches, métro et bus en direct','Air, déchets, vélos, rénovation'],en:['Services, procedures, live metro and bus','Air, waste, bikes, renovation'],nl:['Diensten, aanvragen, metro en bus live','Lucht, afval, fietsen, renovatie'],de:['Dienste, Anträge, Metro und Bus live','Luft, Abfall, Räder, Sanierung'],es:['Servicios, trámites, metro y bus en directo','Aire, residuos, bicis, renovación']};
var ICO={'maville-w':'🏛️','durable-w':'🌿'};
function carte(id,k){var x=$(id);if(!x||x.dataset.carte)return x;var h=x.querySelector('h2');if(!h)return x;x.dataset.carte='1';x.classList.add('alg');
 var b=document.createElement('button');b.type='button';b.setAttribute('aria-expanded','false');b.innerHTML='<span>✦</span><span class="jvI" aria-hidden="true">'+ICO[id]+'</span> <b class="crT" style="color:inherit;font:inherit"></b>';h.innerHTML='';h.appendChild(b);
 var d=x.querySelector('details');b.addEventListener('click',function(){var o=x.classList.toggle('ouv');b.setAttribute('aria-expanded',o);if(d&&o&&!d.open){var sm=d.querySelector('summary');if(sm)sm.click();else d.open=true}});
 titres();return x}
function titres(){var l=lg(),c=get(KC),n=c&&get()==='habitant'?nomC(c):'';
 [['maville-w',TX[l].mv+(n?' · '+n:''),0],['durable-w',{fr:'Ma métropole durable',en:'My sustainable metropolis',nl:'Mijn duurzame metropool',de:'Meine nachhaltige Metropole',es:'Mi metrópoli sostenible'}[l],1]].forEach(function(a){var x=$(a[0]);if(!x)return;var t=x.querySelector('.crT'),b=x.querySelector('h2 button');if(t&&t.textContent!==a[1])t.textContent=a[1];if(b&&b.getAttribute('data-bs')!==SUB[l][a[2]])b.setAttribute('data-bs',SUB[l][a[2]])})}
function ranger(p){
 [].forEach.call(document.querySelectorAll('.ptHide'),function(e){e.classList.remove('ptHide')});
 (CACHE[p]||[]).forEach(function(id){var e=$(id);if(e)e.classList.add('ptHide')});
 var g=$('itaBas'),mv=carte('maville-w'),du=carte('durable-w');if(!g||!mv||!du)return;
 if(p==='habitant'){g.insertBefore(du,g.firstChild);g.insertBefore(mv,g.firstChild)}else{g.appendChild(mv);g.appendChild(du)}}
function mode(m){var b=document.querySelector('#jn .t[data-v="'+m+'"]');if(!b)return false;if(b.getAttribute('aria-pressed')!=='true')b.click();return true}
function nomMaVille(){titres()}
function commune(c){var b=document.querySelector('#cities button[data-c="'+c+'"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()}
function appliquer(p,choix){var n=0;(function t(){if((!mode(p==='noctambule'?'nuit':'jour')||!$('itaBas'))&&n++<30)return setTimeout(t,200);ranger(p);nomMaVille();
  if(choix&&p==='habitant'&&get(KC))setTimeout(function(){commune(get(KC))},300);
  document.documentElement.setAttribute('data-pt',p);window.scrollTo(0,0)})();chip()}
function chip(){var p=get();if(!p||!TX.fr.p[p]){chipB.hidden=true;return}var x=TX[lg()],c=p==='habitant'&&get(KC)?' '+nomC(get(KC)):'';chipB.textContent=x.p[p][0]+' '+x.p[p][1]+c+' · '+x.c;chipB.hidden=false}
function fin(p){var om=get('mv_mode'),nm=p==='habitant'?'habitant':'visiteur';put(K,p);put('mv_mode',nm);ov.hidden=true;try{document.dispatchEvent(new Event('melprofil'))}catch(e){}
 if(om!==nm&&$('maville')){try{sessionStorage.setItem('mel-pt-choix','1')}catch(e){}location.reload();return}appliquer(p,true)}
function choixCommune(){var x=TX[lg()],c=get(KC)||'';$('ptT').textContent=x.q;$('ptS').textContent='';
 $('ptB').innerHTML='<select id="ptC" aria-label="'+esc(x.q)+'"><option value="">—</option>'+COM.map(function(v){return '<option value="'+v[0]+'"'+(v[0]===c?' selected':'')+'>'+esc(v[1])+'</option>'}).join('')+'</select><button type="button" class="ok" id="ptOk">'+esc(x.ok)+'</button><button type="button" class="sk" id="ptSk">'+esc(x.sk)+'</button>';
 $('ptOk').onclick=function(){var v=$('ptC').value;put(KC,v||null);fin('habitant')};$('ptSk').onclick=function(){put(KC,null);fin('habitant')}}
function porte(){var x=TX[lg()];$('ptT').textContent=x.t;$('ptS').textContent=x.s;
 $('ptB').innerHTML=['habitant','touriste','noctambule'].map(function(k){var v=x.p[k];return '<button type="button" class="ch" data-p="'+k+'"><span class="i">'+v[0]+'</span><span><b>'+v[1]+'</b><small>'+v[2]+'</small></span></button>'}).join('');
 [].forEach.call($('ptB').querySelectorAll('button'),function(b){b.onclick=function(){var p=b.dataset.p;if(p==='habitant')choixCommune();else fin(p)}});
 ov.hidden=false}
chipB.onclick=porte;
var mo;try{new MutationObserver(function(){clearTimeout(mo);mo=setTimeout(function(){nomMaVille();chip()},120)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['lang']})}catch(e){}
function go(){var p=get(),ch=false;try{ch=sessionStorage.getItem('mel-pt-choix')==='1';sessionStorage.removeItem('mel-pt-choix')}catch(e){}if(p&&TX.fr.p[p])appliquer(p,ch);else{porte();var n=0;(function w(){if(!$('itaBas')&&n++<30)return setTimeout(w,200);ranger('')})()}}
if(document.readyState==='complete')setTimeout(go,400);else window.addEventListener('load',function(){setTimeout(go,400)});
})();
