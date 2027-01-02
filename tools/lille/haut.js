/* MetropoleInTheAir-Lille (essai, 20/12/2026) : carte du haut et choix parmi les 8 territoires officiels de la MEL.
   Source : tools/lille/haut.js ; copié dans lille/ par tools/lille_build.py. */
(function(){
var TX={fr:['événements à venir','dans la métropole lilloise','événements','Métropole de Lille','communes','8 territoires','Choisir un territoire ▾','Toute la métropole','Tout le territoire','Rien ici ce jour-là. Voir tout le territoire','fr-FR','événement'],
en:['upcoming events','across the Lille area','events','Lille Metropolis','towns','8 areas','Choose an area ▾','Whole metropolis','Whole area','Nothing here that day. See the whole area','en-GB','event'],
nl:['komende activiteiten','in de metropool Rijsel','activiteiten','Metropool Rijsel','gemeenten','8 gebieden','Kies een gebied ▾','Hele metropool','Hele gebied','Hier niets die dag. Bekijk het hele gebied','nl-BE','activiteit'],
de:['kommende Termine','in der Metropole Lille','Termine','Metropole Lille','Gemeinden','8 Gebiete','Gebiet wählen ▾','Ganze Metropole','Ganzes Gebiet','Hier nichts an diesem Tag. Ganzes Gebiet ansehen','de-DE','Termin'],
es:['próximos eventos','en la metrópolis de Lille','eventos','Metrópolis de Lille','municipios','8 territorios','Elegir un territorio ▾','Toda la metrópolis','Todo el territorio','Nada aquí ese día. Ver todo el territorio','es-ES','evento']};
TX.fr.cm='choisissez votre ville';TX.en.cm='choose your town';TX.nl.cm='kies uw gemeente';TX.de.cm='Gemeinde wählen';TX.es.cm='elija su municipio';
var IND={fr:'Appli indépendante, non éditée par la Métropole Européenne de Lille ni par une commune.',en:'Independent app, not published by the Métropole Européenne de Lille or any town.',nl:'Onafhankelijke app, niet uitgegeven door de Métropole Européenne de Lille of een gemeente.',de:'Unabhängige App, nicht von der Métropole Européenne de Lille oder einer Gemeinde herausgegeben.',es:'Aplicación independiente, no editada por la Métropole Européenne de Lille ni por ningún municipio.'};
var TER=window.itaTER,N={},TOT=0,L,t;
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function F(n){return n.toLocaleString(t[10],{useGrouping:'always'})}
function terOf(c){for(var k in TER)if(TER[k].k.indexOf(c)>=0)return k;return ''}
/* liste « Où ? » : métropole, puis chaque territoire et ses communes (avec le nombre d'événements) */
window.itaFV=function(C,esc,lang){var x=TX[lang]||TX.fr;var h='<option value="">'+esc(x[7])+'</option>';
 /* 2/01/2027 (Christophe : « c'est fouillis ») : « Où ? » ne propose d'abord que la métropole et les 8 territoires ; un territoire choisi liste ses communes */
 for(var k in TER){h+='<option value="'+k+'">'+esc(TER[k].n)+'</option>'}return h};
function count(){var A=window.itaL,d=A.day;N={};TOT=0;A.E.forEach(function(e){if((e[9]||A.ND(e[0]))<d)return;var c=A.cityOf(e[3]);if(!c)return;N[c]=(N[c]||0)+1;TOT++});
 for(var k in TER)N[k]=TER[k].k.reduce(function(s,c){return s+(N[c]||0)},0)}
window.itaVis=function(k){var A=window.itaL;return !A||!!N[k]||A.city===k};
function ui(){var mets=document.getElementById('mets');if(!mets||document.getElementById('metF'))return;
 var s=el('style');s.textContent=
 '#mets>span,#mets>.eg{display:none!important}.cptT{font:15px/1.4 system-ui,-apple-system,sans-serif;color:#f5ecd6;margin:0 0 14px}.cptT b{font:700 30px/1.1 Georgia,serif;color:#e9c46a;margin-right:4px;font-variant-numeric:tabular-nums}.cptT i{font-style:normal;opacity:.8}'+
 '#metF{display:flex;align-items:center;gap:12px;margin:0 0 8px;padding:11px 14px;border-radius:14px;border:1px solid #e9c46a;background:#7a1633;color:#fff;cursor:pointer;width:100%;text-align:left;font:inherit}#metF:focus-visible,#terG button:focus-visible,#metH:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
 'header.top #mets{position:relative;z-index:1}#metF span{opacity:1;margin-right:0}#ob h2{overflow-wrap:anywhere}@media(min-width:421px){#itaShr .lg{display:inline!important}}'+
 '#metF .fl{font-size:28px;line-height:1}#metF .tx{flex:1;min-width:0;display:block}#metF .nm{display:block;font:700 17px/1.2 Georgia,serif;color:#fff}#metF .sbw{display:block;overflow:hidden;white-space:nowrap;font-size:12.5px;margin-top:3px;text-overflow:ellipsis}'+
 '#metF .ct{text-align:right;font:700 12.5px/1.2 system-ui,sans-serif;color:#fff;white-space:nowrap}#metF .ct b{display:block;font:700 22px/1.1 Georgia,serif;color:#ffe3a0}'+
 '#metH{display:block;margin:2px 0 0 auto!important;font:600 12.5px/1.2 system-ui,-apple-system,sans-serif!important;color:#e9c46a!important;background:none!important;border:0!important;padding:6px 2px!important;min-height:0!important;cursor:pointer}'+
 '#terG{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 4px}#terG[hidden]{display:none}#terG button{display:flex;align-items:center;gap:8px;text-align:left;min-height:52px;padding:7px 9px;border-radius:11px;border:1px solid rgba(233,196,106,.45);background:rgba(255,255,255,.06);color:#f5ecd6;font:inherit}'+
 '#terG button[aria-pressed=true]{background:#7a1633;border-color:#e9c46a}#terG .fl{font-size:18px;line-height:1;margin:0;opacity:1}#terG .b{flex:1;min-width:0;margin:0;opacity:1}#terG .nm{display:block;margin:0;opacity:1;font:700 13.5px/1.2 Georgia,serif;color:#fff}#terG .sb{display:block;margin:1px 0 0;opacity:.85;font-size:11px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#terG .n{margin:0;opacity:1;font:700 13px/1 Georgia,serif;color:#e9c46a}#terG .all{grid-column:1/-1;justify-content:center;min-height:40px;font-weight:600}#terG .cmT{grid-column:1/-1;margin:8px 2px 0;font:700 13px/1.3 system-ui,sans-serif;color:#e9c46a;opacity:1}#terG .cmG{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}#terG .cmG button{min-height:40px;padding:6px 12px;border-radius:20px;flex:0 0 auto}#terG .cmG .nm{font:600 13.5px/1.2 system-ui,sans-serif}#terG .cmG .n{margin-left:6px;font-size:12px}'+
 'header.top #mets{margin-bottom:0!important;padding-bottom:0!important}header.top #mets+#recherche{margin-top:4px!important}#recherche .geo{display:none!important}'+
 '@media(max-width:700px){header.top .lgsw{float:none;justify-content:flex-end;margin:0 0 8px}.cptT{font-size:clamp(10.5px,3.4vw,14px);white-space:nowrap;margin-bottom:10px}.cptT b{font-size:clamp(18px,5.8vw,26px);margin-right:2px}#terG{grid-template-columns:1fr 1fr}'+
 '#recherche .qk{display:grid!important;grid-template-columns:repeat(3,auto);justify-content:center;gap:6px!important;margin:2px 0 8px!important}#recherche .qk button{font-size:14px!important;padding:0 12px!important;min-height:40px!important}#recherche .qk button[data-q=am]{grid-column:1/-1;justify-self:center}'+
 'header.top #mets+#recherche>.sr{padding-top:10px!important;padding-bottom:12px!important}#recherche .kw{margin-top:4px!important}#recherche h2{margin-bottom:6px!important}#recherche .ck{margin-top:6px!important;row-gap:2px!important}#recherche .ck label{min-height:36px!important}#cnt{font-size:13px!important;letter-spacing:-.2px}#recherche .f{gap:8px!important}#recherche .f label{margin-bottom:2px!important}}'+
 '.lilT button{font:600 14px/1.3 system-ui,sans-serif;background:#7a1633;color:#fff;border:0;border-radius:18px;min-height:40px;padding:6px 14px;margin:4px 0;cursor:pointer}';document.head.appendChild(s);
 var c=el('div','cptT');c.setAttribute('translate','no');mets.insertBefore(c,mets.firstChild);
 var f=el('button');f.type='button';f.id='metF';f.setAttribute('translate','no');f.setAttribute('aria-controls','terG');mets.appendChild(f);
 var h=el('button',null,t[6]);h.type='button';h.id='metH';h.setAttribute('aria-controls','terG');mets.appendChild(h);
 var g=el('div');g.id='terG';g.hidden=true;g.setAttribute('translate','no');mets.appendChild(g);
 function tog(e){e.stopPropagation();g.hidden=!g.hidden;f.setAttribute('aria-expanded',String(!g.hidden));h.setAttribute('aria-expanded',String(!g.hidden))}
 f.addEventListener('click',tog);h.addEventListener('click',tog);
 g.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('button');if(!b)return;var v=b.dataset.t;/* 2/01/2027 : un territoire choisi garde la liste ouverte pour montrer ses communes */g.hidden=!(v&&TER[v]&&TER[v].k.length>1);window.itaL.setCity(v);f.setAttribute('aria-expanded',String(!g.hidden));h.setAttribute('aria-expanded',String(!g.hidden))});
 var ft=document.querySelector('footer.ft .w');if(ft){var p=el('p',null,IND[L]);p.id='lilInd';ft.insertBefore(p,ft.firstChild)}
 // commune sans événement ce jour-là : proposer tout le territoire
 var res=document.getElementById('res');if(res)new MutationObserver(vide).observe(res,{childList:true})}
function vide(){var A=window.itaL,res=document.getElementById('res');if(!A||!A.city||!res||res.children.length)return;var k=TER[A.city]?'':terOf(A.city);if(k&&TER[k].k.length<2)k='';
 var li=el('li','lilT'),b=el('button',null,k?t[9]+' ('+TER[k].n+')':'↩ '+t[7]);b.type='button';b.addEventListener('click',function(){A.setCity(k)});suivant(A,li);li.appendChild(b);res.appendChild(li)}
/* rien ce jour-là : bouton vers le prochain rendez-vous de la commune ou du territoire */
var PRO={fr:'Prochain rendez-vous : ',en:'Next event: ',nl:'Volgende activiteit: ',de:'Nächster Termin: ',es:'Próximo evento: '};
function suivant(A,li){var fd=document.getElementById('fd');if(!fd)return;var v=fd.value,de=v.indexOf('M:')===0?v.slice(2)+'-99':v==='W'?A.day:v,m='';
 A.E.forEach(function(e){if(e[0]>de&&(!m||e[0]<m)){var c=A.cityOf(e[3]);if(c===A.city||(TER[A.city]&&TER[A.city].k.indexOf(c)>=0))m=e[0]}});if(!m)return;
 var o=[].filter.call(fd.options,function(x){return x.value===m||x.value==='M:'+m.slice(0,7)})[0];if(!o)return;
 var b=el('button','pro',PRO[L]+new Date(m+'T12:00:00').toLocaleDateString(t[10],{weekday:'long',day:'numeric',month:'long',year:m.slice(0,4)===A.day.slice(0,4)?undefined:'numeric'}));b.type='button';
 b.addEventListener('click',function(){fd.value=o.value;fd.dispatchEvent(new Event('change',{bubbles:true}))});li.appendChild(b)}
function draw(){var A=window.itaL;if(!A)return;L=TX[A.LANG]?A.LANG:'fr';t=TX[L];count();ui();var f=document.getElementById('metF');if(!f)return;
 document.querySelector('.cptT').innerHTML='<b>'+F(TOT)+'</b> '+t[0]+' <i>'+t[1]+'</i>';
 var c=A.city,k=TER[c]?c:terOf(c),nm=!c?t[3]:TER[c]?TER[c].n:A.C[c][0],sb=!c?'Lille, Roubaix, Tourcoing…':TER[c]?TER[c].k.map(function(x){return A.C[x][0]}).join(', '):TER[k].n;
 f.textContent='';var fl=el('span','fl',!c?'':TER[k].i);if(!c)fl.innerHTML='<svg viewBox="8 0 84 194" width="26" height="48" aria-hidden="true" style="display:block"><g fill="#e9c46a"><path d="M48.8 2h2.4v16h-2.4z"/><path d="M50 14c3 8 10 12 10 20H40c0-8 7-12 10-20z"/><path d="M42 36h16v13H42z"/><path d="M36 49h28c1 9 8 12 10 21H26c2-9 9-12 10-21z"/><path d="M20 70h60v7H20z"/><path d="M20 70v-9l3.5-8 3.5 8v9zM73 70v-9l3.5-8 3.5 8v9z"/><path d="M26 77h48v91H26z"/><path d="M18 168h64v9H18zM11 177h78v15H11z"/></g><g fill="#7a1633"><path d="M46.5 40h2.5v9h-2.5zM51 40h2.5v9H51z"/><circle cx="50" cy="95" r="13"/><path d="M34 134v-13a5 5 0 0 1 10 0v13zM56 134v-13a5 5 0 0 1 10 0v13z"/><path d="M26 141h48v3H26z"/><path d="M42 168v-11a8 8 0 0 1 16 0v11z"/></g><circle cx="50" cy="95" r="10" fill="#fff"/><path d="M50 88v7l5 3" fill="none" stroke="#7a1633" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';f.appendChild(fl);var x=el('span','tx');x.appendChild(el('span','nm',nm));x.appendChild(el('span','sbw',sb));f.appendChild(x);
 var n=el('span','ct'),v=c?(N[c]||0):95;n.appendChild(el('b',null,F(v)));n.appendChild(document.createTextNode(c?(v===1?t[11]:t[2]):t[4]));f.appendChild(n);
 var g=document.getElementById('terG');g.textContent='';
 if(c){var a=el('button','all','↩ '+t[7]);a.type='button';a.dataset.t='';g.appendChild(a)}
 for(var q in TER){var b=el('button');b.type='button';b.dataset.t=q;b.setAttribute('aria-pressed',String(q===c));b.appendChild(el('span','fl',TER[q].i));var y=el('span','b');y.appendChild(el('span','nm',TER[q].n));y.appendChild(el('span','sb',TER[q].r));b.appendChild(y);b.appendChild(el('span','n',F(N[q])));g.appendChild(b)}
 /* 2/01/2027 (Christophe : « je ne vois pas où mettre la ville ») : les communes du territoire choisi, sous les territoires */
 if(k&&TER[k]&&TER[k].k.length>1){g.appendChild(el('p','cmT',TER[k].n+' · '+(TX[L].cm||TX.fr.cm)));var w=el('div','cmG');
  var ta=el('button','com',(L==='de'?t[8].charAt(0).toLowerCase()+t[8].slice(1):t[8].toLowerCase()));ta.type='button';ta.dataset.t=k;ta.setAttribute('aria-pressed',String(c===k));ta.textContent=t[8];w.appendChild(ta);
  TER[k].k.slice().sort(function(a,b){return A.C[a][0].localeCompare(A.C[b][0],'fr')}).forEach(function(x){var cb=el('button','com');cb.type='button';cb.dataset.t=x;cb.setAttribute('aria-pressed',String(c===x));cb.appendChild(el('span','nm',A.C[x][0]));if(N[x])cb.appendChild(el('span','n',F(N[x])));w.appendChild(cb)});g.appendChild(w)}
 // « Où ? » : une fois un territoire choisi, seulement ses communes
 var fv=document.getElementById('fv');if(fv){var kk=c?(k||''):'',ks=kk+'|'+L;if(fv.dataset.ter!==ks){var E=function(x){return String(x).replace(/[&<>"]/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};fv.innerHTML=!kk?window.itaFV(A.C,E,L):'<option value="">↩ '+E(t[7])+'</option>'+(TER[kk].k.length>1?'<option value="'+kk+'">'+E(TER[kk].n)+' · '+E(L==='de'?TX[L][8].charAt(0).toLowerCase()+TX[L][8].slice(1):TX[L][8].toLowerCase())+'</option>':'')+TER[kk].k.map(function(x){return '<option value="'+x+'">'+E(A.C[x][0])+'</option>'}).join('');fv.dataset.ter=ks}fv.value=c||''}
 // nombres dans « Où ? »
 if(fv)[].forEach.call(fv.options,function(o){if(!o.value)return;if(!o.dataset.b)o.dataset.b=o.textContent;var w=o.dataset.b+(N[o.value]?' ('+F(N[o.value])+')':'');if(o.textContent!==w)o.textContent=w});
 vide()}
window.itaLdraw=draw;
/* rendez-vous vérifiés à la main de toute la MEL (InTheAirLille + applis de commune), regroupés dans data/ajouts/_mel.json par tools/ajouts_mel.py */
window.itaAJ=function(j){var C=window.ITA_G.C,TR=window.ITA_G.TRAD,key={};function nz(s){return String(s||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[^a-z0-9]/g,'')}
 for(var k in C)key[nz(C[k][0])]=k;
 return Promise.all(['_mel'].map(function(a){return fetch('/data/ajouts/'+a+'.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []})})).then(function(R){
  var JR={dimanche:0,lundi:1,mardi:2,mercredi:3,jeudi:4,vendredi:5,samedi:6},t0=new Date();t0.setHours(0,0,0,0);function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  /* rendez-vous récurrents ("rec":"mardi") : une ligne par jour sur 9 semaines glissantes */
  var X=[];[].concat.apply([],R).forEach(function(x){if(!x||!x.rec){X.push(x);return}var js=[].concat(x.rec).map(function(v){return JR[String(v).toLowerCase()]}),st=new Date(x.d+'T00:00:00'),lim=new Date(t0);lim.setDate(lim.getDate()+63);var fin=x.fin?new Date(x.fin+'T00:00:00'):lim;for(var d=new Date(st>t0?st:t0);d<=lim&&d<=fin;d.setDate(d.getDate()+1))if(js.indexOf(d.getDay())>=0){var y={};for(var q in x)y[q]=x[q];y.d=iso(d);y.fin='';y.rec=null;X.push(y)}});
  var ev=[];X.forEach(function(x){if(!x)return;var c=key[nz(x.commune)];if(!c||typeof x.lat!=='number')return;var p='aj_'+nz(x.lieu||x.commune)+'_'+c;
   if(!j.places[p])j.places[p]=[x.lieu||x.commune,c,x.lat,x.lng];
   if(x.de&&TR.de)TR.de[x.t]=x.de;if(x.es&&TR.es)TR.es[x.t]=x.es;
   var gr=/^(gratuit|entr[ée]e libre|acc[èe]s libre)/i.test(x.prix||'');
   ev.push([x.d,x.h||'',x.t,p,x.prix||'',gr,!!x.enfants,x.type==='vie'?'fete':(x.type||'spec'),0,x.fin&&x.fin!==x.d?x.fin:'',x.en||'',x.nl||x.en||''])});
  j.events=ev.concat(j.events||[]);return j}).catch(function(){return j})};
})();
