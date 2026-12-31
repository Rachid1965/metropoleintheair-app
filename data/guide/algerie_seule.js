/* 31/12/2026 (Christophe : « une édition Algérie, plus de France, plus d'International ») : quand l'édition Algérie est affichée,
   l'accueil ne montre que l'Algérie : pas de bouton France / International, pas d'« Autres métropoles », pas du compteur
   « dans nos 17 métropoles », pas de la carte « La nuit » (aucune soirée en Algérie). familles.js range l'Algérie à part (famille « dz »).
   Chargé par coeur.js. Pour annuler : retirer la ligne algerie_seule.js de coeur.js. */
(function(){
if(window.itaDZ)return;window.itaDZ=1;
var st=document.createElement('style');
st.textContent='html.itaDZ #itaFam,html.itaDZ #metH,html.itaDZ #mets .cptT,html.itaDZ #acc2N,html.itaDZ .acc2band,html.itaDZ #odr-app,html.itaDZ #recherche #cnt,html.itaDZ #recherche .itaDZno{display:none!important}html.itaDZ #prefb.dzHid{display:none!important}html.itaDZ .acc2bar button[data-v=nuit]{display:none!important}#recherche .tyz #dzEnv{color:#e9c46a;border-style:dashed}html.itaDZ #metF{cursor:pointer}html.itaDZ #days details.jour.dzEmpty{display:none!important}#dzTF details.dzm{border:1px solid rgba(233,196,106,.35);border-radius:10px;padding:8px 12px;margin:6px 0}#dzTF summary{cursor:pointer;font-weight:600;text-transform:capitalize}html.itaDZ #manger.sec.alg>h2 button[data-dzs]::before{content:attr(data-dzs)!important}#dzSel{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 4px}#dzSel button{flex:1 1 45%;padding:10px 12px;border-radius:999px;border:1.5px solid #e8c36a;background:transparent;color:#f4ead2;font:600 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}#dzSel button b{margin-left:6px;opacity:.8;font-weight:700}#dzSel button[aria-pressed=true]{background:#e8c36a;color:#10204a}html.dzN #res li:not([data-dzn]),html.dzN #cont li:not([data-dzn]),html.dzN #days li:not([data-dzn]),html.dzN #temps-forts li,html.dzA #res li[data-dzn],html.dzA #cont li[data-dzn],html.dzA #days li[data-dzn]{display:none!important}';
document.head.appendChild(st);
function cur(){var b=document.querySelector('#mets .eg button[data-m][aria-pressed=true]');if(b)return b.dataset.m;
 try{return new URLSearchParams(location.search).get('m')||''}catch(e){return ''}}

/* 31/12/2026, 9 h 54 (maquette de Christophe) : accueil Algérie allégé : pas de bouton « Où dormir » en haut, titre « Recherche »,
   case de recherche sans exemple, pas de « Sans barrière de langue », pas de ligne « 0 événements ce jour-là… »,
   « Où manger » : « Des tables choisies » sans « quartier par quartier ». Tout revient tel quel hors de l'Algérie. */
var RQ={fr:'Recherche',en:'Search',nl:'Zoeken',de:'Suche',es:'Búsqueda'},
    MG={fr:'Des tables choisies',en:'Selected restaurants',nl:'Gekozen restaurants',de:'Ausgewählte Restaurants',es:'Restaurantes elegidos'};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||''}catch(e){}q=String(q||'fr').slice(0,2);return RQ[q]?q:'fr'}
function dz(on){var l=lg();
 var h=document.querySelector('#recherche h2');if(h){var tn=null;for(var i=0;i<h.childNodes.length;i++){var n=h.childNodes[i];if(n.nodeType===3&&n.nodeValue.trim()){tn=n;break}}
  if(tn){if(on){var v=' '+RQ[l];if(tn.nodeValue!==v){if(!h.dataset.dzO||h.dataset.dzL!==l){if(tn.nodeValue.trim()!==RQ[l])h.dataset.dzO=tn.nodeValue}h.dataset.dzL=l;tn.nodeValue=v}}
   else if(h.dataset.dzO){tn.nodeValue=h.dataset.dzO;delete h.dataset.dzO}}}
 var f=document.getElementById('fq');if(f){if(on){if(f.placeholder){f.dataset.dzP=f.placeholder;f.placeholder=''}}else if(f.dataset.dzP&&!f.placeholder){f.placeholder=f.dataset.dzP;delete f.dataset.dzP}}
 var c=document.getElementById('fll');if(c){var lb=c.closest('label');if(lb&&lb.classList.contains('itaDZno')!==on)lb.classList.toggle('itaDZno',on)}
 var bt=document.querySelector('#manger h2 button');if(bt&&bt.getAttribute('data-dzs')!==MG[l])bt.setAttribute('data-dzs',MG[l]);
}
/* 31/12/2026, 9 h 58 (Christophe) : sélecteur « Nature et balades » / « Visites et activités » sous la carte Algérie,
   qui trie les listes (recherche, événements en cours, agenda, temps forts) ; compteur de la carte = tout ce qu'il y a à découvrir. */
var SEL={fr:['🌿 Nature et balades','🏛️ Visites et activités','à découvrir'],en:['🌿 Nature and walks','🏛️ Sights and activities','to discover'],
 nl:['🌿 Natuur en wandelingen','🏛️ Bezienswaardigheden en activiteiten','te ontdekken'],de:['🌿 Natur und Wanderungen','🏛️ Sehenswertes und Aktivitäten','zu entdecken'],
 es:['🌿 Naturaleza y paseos','🏛️ Visitas y actividades','por descubrir']};
var NATRE=/Nature et découverte|Nature and discovery|Natuur en ontdekking|Natur und Entdeckung|Naturaleza y descubrimiento/;
var NB=null;
function cnt(){if(NB||!window.fetch)return;NB={n:0,a:0,t:0};fetch('/data/guide/algerie.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){var n=0;(j.K||[]).forEach(function(k){if(/^Nature et découverte/.test(k[0]))n++});NB={n:n,a:(j.K||[]).length-n+(j.TF||[]).length+(j.E||[]).length,t:(j.K||[]).length+(j.TF||[]).length+(j.E||[]).length};run()}).catch(function(){NB=null})}
function mode(){try{return sessionStorage.getItem('dzMode')||''}catch(e){return window.dzM||''}}
function setMode(v){try{sessionStorage.setItem('dzMode',v)}catch(e){window.dzM=v}run()}
function sel(on){var l=lg(),T=SEL[l],m=mode(),x=document.getElementById('dzSel'),eg=document.getElementById('mets');
 var h=document.documentElement;if(h.classList.contains('dzN')!==(on&&m==='n'))h.classList.toggle('dzN',on&&m==='n');if(h.classList.contains('dzA')!==(on&&m==='a'))h.classList.toggle('dzA',on&&m==='a');
 if(!on){if(x)x.style.display='none';return}
 cnt();if(!eg)return;
 if(!x){x=document.createElement('div');x.id='dzSel';x.setAttribute('role','group');x.innerHTML='<button type="button" data-v="n"></button><button type="button" data-v="a"></button>';
  x.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();setMode(mode()===b.dataset.v?'':b.dataset.v)});}
 if(x.previousElementSibling!==eg)eg.insertAdjacentElement('afterend',x);x.style.display='';
 var bs=x.querySelectorAll('button');[['n',0],['a',1]].forEach(function(p,i){var b=bs[i],c=NB&&NB.t?(p[0]==='n'?NB.n:NB.a):'',html=T[p[1]]+(c!==''?'<b>'+c+'</b>':'');if(b.innerHTML!==html)b.innerHTML=html;var pr=String(m===p[0]);if(b.getAttribute('aria-pressed')!==pr)b.setAttribute('aria-pressed',pr)});
 var cp=document.querySelector('#mets button[data-m=algerie] .cptN');if(cp&&NB&&NB.t){var t=NB.t+' '+T[2];if(cp.textContent!==t)cp.textContent=t}
 document.querySelectorAll('#res li,#cont li,#days li,#temps-forts li').forEach(function(li){var nat=NATRE.test(li.textContent);if(nat!==li.hasAttribute('data-dzn')){if(nat)li.setAttribute('data-dzn','');else li.removeAttribute('data-dzn')}});
}

/* 31/12/2026, 10 h 06 (Christophe : « chaque région correspond à une photo ») : photo libre de droits (Wikimedia Commons) en fond léger
   de la carte Algérie, selon le choix « Où ? » (Toute l'Algérie : « Esprit nomade », choix de Christophe) ; auteur et licence affichés dessous. */
var PH={"": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Esprit_nomade.JPG/1280px-Esprit_nomade.JPG", "https://commons.wikimedia.org/wiki/Special:Redirect/page/40691075", "Hamdanmourad", "CC BY-SA 3.0"], "alger": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/View_of_the_Casbah_%28Old_City_of_Algiers%29.jpg/1280px-View_of_the_Casbah_%28Old_City_of_Algiers%29.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/72293372", "Dreams", "CC BY-SA 4.0"], "oranie": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Vue_sur_Oran_-_Chapelle_de_Santa-Cruz.jpg/1280px-Vue_sur_Oran_-_Chapelle_de_Santa-Cruz.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/94858315", "R hakka", "CC BY-SA 4.0"], "kabylie": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Djurdjura_vue_des_Ath_Yenni.jpg/1280px-Djurdjura_vue_des_Ath_Yenni.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/91070200", "Rcasanova68", "CC BY-SA 4.0"], "est": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Pont_de_Sidi_M%27Cid_04.jpg/1280px-Pont_de_Sidi_M%27Cid_04.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/181728465", "Bernard Gagnon", "CC BY 4.0"], "aures": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Ghoufi_%D8%BA%D9%88%D9%81%D9%8A_3.jpg/1280px-Ghoufi_%D8%BA%D9%88%D9%81%D9%8A_3.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/51943119", "Habib kaki", "CC BY-SA 4.0"], "hautsplateaux": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Champ_et_Palmeraie_Bou-sa%C3%A2da.jpg/1280px-Champ_et_Palmeraie_Bou-sa%C3%A2da.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/157217542", "BessenouciIslem", "CC BY-SA 4.0"], "mzab": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/View_of_Gharda%C3%AFa_03.jpg/1280px-View_of_Gharda%C3%AFa_03.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/180612226", "Bernard Gagnon", "CC BY 4.0"], "saoura": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Ksar_Taghit2.jpg/1280px-Ksar_Taghit2.jpg", "https://commons.wikimedia.org/wiki/Special:Redirect/page/73206467", "Chettouh Nabil", "CC BY-SA 4.0"], "grandsud": ["https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Tadrart01.JPG/1280px-Tadrart01.JPG", "https://commons.wikimedia.org/wiki/Special:Redirect/page/982665", "Pir6mon", "CC BY-SA 3.0"]};
var PHL={fr:'Photo',en:'Photo',nl:'Foto',de:'Foto',es:'Foto'};
function photo(on){var t=document.getElementById('metF'),cr=document.getElementById('dzCr');
 if(!on||!t){if(t&&t.dataset.dzPh){t.style.backgroundImage='';t.style.minHeight='';t.style.alignItems='';delete t.dataset.dzPh}if(cr)cr.style.display='none';var f2=document.getElementById('dzCredits');if(f2)f2.style.display='none';var b2=document.getElementById('dzCrBtn');if(b2)b2.style.display='none';return}
 var f=document.getElementById('fv'),k=f&&PH[f.value]?f.value:'',p=PH[k];
 if(t.dataset.dzPh!==k){t.dataset.dzPh=k;t.style.backgroundImage='linear-gradient(90deg,rgba(12,24,52,.85) 0%,rgba(12,24,52,.45) 55%,rgba(12,24,52,.15) 100%),url("'+p[0]+'")';t.style.backgroundSize='cover';t.style.backgroundPosition='center 40%';t.style.minHeight='170px';t.style.alignItems='flex-end'}
 if(cr)cr.style.display='none';
 /* 31/12/2026, 11 h 17 (Christophe) : crédits des photos regroupés dans un petit encart tout en bas de la page, une ligne par photo */
 var ft=document.getElementById('dzCredits');
 if(!ft){ft=document.createElement('div');ft.id='dzCredits';ft.style.cssText='max-width:720px;margin:18px auto 8px;padding:10px 14px;border:1px solid rgba(233,196,106,.35);border-radius:10px;font:11px/1.5 Inter,system-ui,sans-serif;color:#b9b6ae'}
 var foot=document.querySelector('footer')||document.body.lastElementChild;
 if(ft.parentNode!==(foot&&foot.parentNode)||ft.nextElementSibling!==foot){if(foot&&foot.parentNode)foot.parentNode.insertBefore(ft,foot);else document.body.appendChild(ft)}
 ft.style.display='';
 var N={"":{fr:"Toute l'Algérie",en:'All of Algeria',nl:'Heel Algerije',de:'Ganz Algerien',es:'Toda Argelia'}},l=lg(),T={fr:'Crédits photos',en:'Photo credits',nl:'Fotoverantwoording',de:'Bildnachweise',es:'Créditos de las fotos'};
 var o=document.getElementById('fv'),opt={};if(o)for(var i=0;i<o.options.length;i++)opt[o.options[i].value]=o.options[i].text;
 var h='<b style="color:#e9c46a">📷 '+(T[l]||T.fr)+'</b> (Wikimedia Commons)<br>';
 Object.keys(PH).forEach(function(k){var q=PH[k],nm=k?(opt[k]||k):(N[""][l]||N[""].fr);h+=nm+' : <a href="'+q[1]+'" target="_blank" rel="noopener" style="color:inherit">'+q[2]+'</a>, '+q[3]+'<br>'});
 if(ft.innerHTML!==h)ft.innerHTML=h;
 /* 31/12/2026, 11 h 58 (Christophe) : comme le reste du bas de page, les crédits s'ouvrent par un lien dans une fenêtre */
 ft.style.display='none';
 var w=document.querySelector('footer.ft .w'),bt=document.getElementById('dzCrBtn'),lb='📷 '+(T[l]||T.fr)+' ›';
 if(w){if(!bt){bt=document.createElement('button');bt.type='button';bt.id='dzCrBtn';bt.className='ftIn';
   bt.style.cssText='background:none;border:0;padding:0;margin:4px 0 0;font:inherit;font-size:13px;color:#e9c46a;text-decoration:underline;cursor:pointer;display:block';
   bt.addEventListener('click',function(){var d=document.getElementById('dzCredits'),o=document.createElement('div');o.id='ftPop';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    var X={fr:'Fermer',en:'Close',nl:'Sluiten',de:'Schließen',es:'Cerrar'}[lg()]||'Fermer';
    o.innerHTML='<div class="bx"><button class="x" type="button">'+X+' ✕</button><p style="font-size:14px;line-height:1.7">'+(d?d.innerHTML:'')+'</p></div>';document.body.appendChild(o);
    var close=function(){o.remove();document.removeEventListener('keydown',k);bt.focus()},k=function(e){if(e.key==='Escape')close()};
    o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))close()});document.addEventListener('keydown',k);o.querySelector('.x').focus()});}
  var ref=document.getElementById('ftPlus');if(ref&&bt.previousElementSibling!==ref)ref.after(bt);else if(!ref&&bt.parentNode!==w)w.appendChild(bt);
  bt.style.display='block';if(bt.textContent!==lb)bt.textContent=lb}
}
/* 31/12/2026, 11 h 02 (Christophe) : « Mes envies : personnaliser mon guide » au même niveau que « Tout » et « Expos » (Algérie seulement). */
function envies(on){var b=document.getElementById('prefb'),z=document.querySelector('#recherche .tyz');if(!b)return;
 if(b.classList.contains('dzHid')!==!!(on&&z))b.classList.toggle('dzHid',!!(on&&z));
 var c=document.getElementById('dzEnv');
 if(!on||!z){if(c)c.remove();return}
 if(!c){c=document.createElement('button');c.type='button';c.id='dzEnv';c.addEventListener('click',function(e){e.stopPropagation();var o=document.getElementById('prefb');if(o)o.click()})}
 var t=(b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue:b.textContent).trim();if(c.textContent!==t)c.textContent=t;
 var h=z.querySelector('.tyh');if(c.parentElement!==z||c.nextElementSibling!==h)z.insertBefore(c,h||null);
}
/* 31/12/2026, 11 h 18 (Christophe : « tous les menus déroulants ne fonctionnent pas ») : en Algérie,
   - Où manger / Où dormir : la liste s'ouvre tout de suite sur la région choisie dans « Où ? » (ou toute l'Algérie), au lieu d'attendre un choix ;
   - Agenda : les jours sans rendez-vous sont masqués et les grands événements de l'année (dates approximatives) sont rangés mois par mois. */
var RG={fr:['Choisir une région',"Toute l'Algérie"],en:['Choose a region','All of Algeria'],nl:['Kies een regio','Heel Algerije'],de:['Region wählen','Ganz Algerien'],es:['Elegir una región','Toda Argelia']};
var VFV=null;function vads(on){if(!on)return;var l=lg(),R=RG[l]||RG.fr,f=document.getElementById('fv'),want=f&&f.value?f.value:'*',fvChg=VFV!==null&&VFV!==want;
 document.querySelectorAll('#manger .vad select,#dormir .vad select').forEach(function(sl){
  for(var i=0;i<sl.options.length;i++){var o=sl.options[i];if(o.value===''&&o.text!==R[0])o.text=R[0];if(o.value==='*'){var t=o.text.replace(/^[^(]*/,R[1]+' ');if(o.text!==t)o.text=t}}
  var has=false;for(var j=0;j<sl.options.length;j++)if(sl.options[j].value===want)has=true;var w=has?want:'*';
  /* 31/12, 11 h 50 : ne suit « Où ? » que s'il change ou si rien n'est choisi ; le choix fait à la main dans la liste est gardé */
  if(sl.value===''||(fvChg&&sl.value!==w)){sl.value=w;sl.dispatchEvent(new Event('change',{bubbles:true}))}
 });VFV=want}
var TFD=null,MO={fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],nl:['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],es:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']};
var GT={fr:"🎉 Les grands événements de l'année (dates approximatives, mises à jour au fil des annonces)",en:'🎉 Major events of the year (approximate dates, updated as they are announced)',nl:'🎉 Grote evenementen van het jaar (data bij benadering, bijgewerkt zodra ze bekend zijn)',de:'🎉 Große Ereignisse des Jahres (ungefähre Termine, laufend aktualisiert)',es:'🎉 Grandes eventos del año (fechas aproximadas, actualizadas según se anuncian)'};
function agenda(on){var days=document.getElementById('days'),b=document.getElementById('dzTF');
 if(!on){if(b)b.style.display='none';if(days)days.querySelectorAll('.dzEmpty').forEach(function(d){d.classList.remove('dzEmpty')});return}
 if(!days)return;
 days.querySelectorAll('details.jour').forEach(function(d){var sm=d.querySelector('summary');var e=!!(sm&&/(^|\D)0\s/.test(sm.textContent.replace(/\s+/g,' ').split('·')[1]||''));if(d.classList.contains('dzEmpty')!==e)d.classList.toggle('dzEmpty',e)});
 if(!TFD){TFD=[];fetch('/data/guide/algerie.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){TFD=(j.TF||[]).slice();run()}).catch(function(){});return}
 if(!TFD.length)return;
 var l=lg(),tr=(window.ITA_G&&ITA_G.TRAD&&ITA_G.TRAD[l])||{},T=function(x){return l==='fr'?x:(tr[x]||x)};
 var by={};TFD.forEach(function(t){var m=String(t[5]||'').slice(0,7);(by[m]=by[m]||[]).push(t)});
 var h='<h3 style="margin:16px 0 8px;font:600 16px/1.3 Inter,system-ui,sans-serif;color:#e9c46a">'+(GT[l]||GT.fr)+'</h3>';
 Object.keys(by).sort().forEach(function(m){var y=m.slice(0,4),mo=+m.slice(5,7)-1;h+='<details class="dzm"><summary>'+(MO[l]||MO.fr)[mo]+' '+y+' · '+by[m].length+'</summary><ul style="margin:6px 0 10px;padding-left:18px">';
  by[m].forEach(function(t){h+='<li style="margin:6px 0"><b>'+T(t[1])+'</b><br><span style="opacity:.85">'+T(t[3])+'</span><br><span style="opacity:.75;font-size:13px">'+T(t[2])+'</span></li>'});h+='</ul></details>'});
 if(!b){b=document.createElement('div');b.id='dzTF'}
 if(b.parentNode!==days.parentNode||b.previousElementSibling!==days)days.insertAdjacentElement('afterend',b);
 b.style.display='';if(b.dataset.l!==l||!b.innerHTML){b.dataset.l=l;var op=[].map.call(b.querySelectorAll('details'),function(d){return d.open});b.innerHTML=h;b.querySelectorAll('details').forEach(function(d,i){if(op[i])d.open=true})}
}
function run(){var m=cur(),on=m==='algerie';try{vads(on)}catch(e){}try{agenda(on)}catch(e){}try{envies(on)}catch(e){}try{dz(on)}catch(e){}try{sel(on)}catch(e){}try{photo(on)}catch(e){}if(document.documentElement.classList.contains('itaDZ')!==on)document.documentElement.classList.toggle('itaDZ',on);/* nom du haut : AlgérieInTheAir (Christophe, 31/12, 9 h) */var b=document.querySelector('#logo-app b');if(b){var t=m==='algerie'?'Algérie':'Metropole';if(b.textContent!==t)b.textContent=t}var dt=m==='algerie'?"AlgérieInTheAir – l'air du temps en Algérie":null;if(dt&&document.title!==dt){window.itaT0=window.itaT0||document.title;document.title=dt}else if(!dt&&window.itaT0&&document.title!==window.itaT0)document.title=window.itaT0}
run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true});new MutationObserver(run).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});

/* 31/12/2026, 11 h 17 (Christophe : « quand on clique sur la photo Algérie, ça ne fait rien ») : un appui sur la carte Algérie
   ouvre le choix de la région (« Où ? »). */
document.addEventListener('click',function(e){if(!document.documentElement.classList.contains('itaDZ'))return;var m=e.target.closest&&e.target.closest('#metF');if(!m)return;
 var f=document.getElementById('fv');if(!f)return;e.preventDefault();e.stopPropagation();f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){try{f.focus();if(f.showPicker)f.showPicker()}catch(x){}},450)},true);
setInterval(run,1500);document.addEventListener('change',function(e){if(e.target&&e.target.id==='fv')run()});
})();

/* 31/12/2026, 11 h 52 (Christophe : « oui » aux deux détails) : texte du plan adapté à l'Algérie,
   et le bouton « Agenda » du bas amène au début de l'agenda (pas à la fin des grands événements). */
(function(){
 var PL={fr:"Les lieux des 30 prochains jours en Algérie. Touchez un point pour voir ce qui s'y passe, ou un nom de région pour la choisir.",
  en:"Places for the next 30 days in Algeria. Tap a dot to see what is on, or a region name to choose it.",
  nl:"Plekken voor de komende 30 dagen in Algerije. Tik op een punt om te zien wat er gebeurt, of op een regio om die te kiezen.",
  de:"Orte der nächsten 30 Tage in Algerien. Tippen Sie auf einen Punkt, um zu sehen, was los ist, oder auf eine Region, um sie zu wählen.",
  es:"Lugares de los próximos 30 días en Argelia. Toque un punto para ver qué pasa, o el nombre de una región para elegirla."};
 function plan(){if(!document.documentElement.classList.contains('itaDZ'))return;var p=document.querySelector('#carte p.lead');if(!p)return;
  var l=(document.documentElement.lang||'fr').slice(0,2),t=PL[l]||PL.fr;if(p.textContent!==t)p.textContent=t}
 setInterval(plan,1500);setTimeout(plan,500);
 document.addEventListener('click',function(e){if(!document.documentElement.classList.contains('itaDZ'))return;
  var b=e.target.closest&&e.target.closest('.acc2bar button[data-v=agenda]');if(!b)return;
  setTimeout(function(){var a=document.getElementById('agenda');if(a)a.scrollIntoView({behavior:'smooth',block:'start'})},450)},false);
})();
