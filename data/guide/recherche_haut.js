/* Recherche en haut du guide (demandes de Christophe, 20/12/2026) : le titre MetropoleInTheAir et les lignes de présentation
   (sous-titre, ligne du numéro) sont masqués, et la rubrique « Je cherche une sortie » (#recherche) est placée juste après
   les tuiles des métropoles ; le menu « Toute la métropole » (doublon du champ « Où ? ») est masqué et sa phrase passe sous « Où ? ».
   Chargé par compteur.js : site ET appli. */
(function(){
if(window.itaHQ)return;window.itaHQ=1;
(function(){if(document.getElementById('itaEarly'))return;var s=document.createElement('style');s.id='itaEarly';s.textContent='header.top .mk,header.top h1,header.top #sub,header.top #dt,header.top .algs,#temps-forts,#q1,#q2,#frl,#cities{display:none!important}html:not(.ita-ok) #recherche,html:not(.ita-ok) #pour-vous,html:not(.ita-ok) #prefb,html:not(.ita-ok) header.top .geo,html:not(.ita-ok) section.sec,html:not(.ita-ok) footer{display:none!important}html:not(.ita-ok),html:not(.ita-ok) body,html:not(.ita-ok) .mita{background:#0b1d3a!important}html:not(.ita-ok) header.top .w{visibility:hidden}';(document.head||document.documentElement).appendChild(s);var G=(/^app\./.test(location.hostname)&&/^\/(index\.html)?$/.test(location.pathname))||/^\/metropoleintheair/.test(location.pathname);if(!G)document.documentElement.classList.add('ita-ok');setTimeout(function(){document.documentElement.classList.add('ita-ok')},5000)})();
function lgx(){var l='fr';try{l=String((typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||'fr').slice(0,2)}catch(e){}return l}
var SN={newyork:{es:'Nueva York'},londres:{en:'London',nl:'Londen',de:'London'},bruxelles:{en:'Brussels',nl:'Brussel',de:'Brüssel',es:'Bruselas'},barcelone:{en:'Barcelona',nl:'Barcelona',de:'Barcelona',es:'Barcelona'},marseille:{es:'Marsella'},nice:{es:'Niza'},gand:{en:'Ghent',nl:'Gent',de:'Gent',es:'Gante'},anvers:{en:'Antwerp',nl:'Antwerpen',de:'Antwerpen',es:'Amberes'}};
var CN={newyork:'New York',montpellier:'Montpellier',paris:'Paris',londres:'Londres',bruxelles:'Bruxelles',lille:'Lille',lyon:'Lyon',strasbourg:'Strasbourg',toulouse:'Toulouse',bordeaux:'Bordeaux',nantes:'Nantes',marseille:'Marseille',nice:'Nice',barcelone:'Barcelone',madrid:'Madrid',gand:'Gand',anvers:'Anvers'};
var GEO={montpellier:[43.6108,3.8767],paris:[48.8566,2.3522],londres:[51.5074,-0.1278],bruxelles:[50.8503,4.3517],lille:[50.6292,3.0573],lyon:[45.764,4.8357],strasbourg:[48.5734,7.7521],toulouse:[43.6047,1.4442],bordeaux:[44.8378,-0.5792],nantes:[47.2184,-1.5536],marseille:[43.2965,5.3698],nice:[43.7102,7.262],barcelone:[41.3874,2.1686],madrid:[40.4168,-3.7038],gand:[51.0543,3.7174],anvers:[51.2194,4.4025]};
function mf(mets){var eg=mets.querySelector('.eg:not(.sx)');if(!eg){if(!mets.itaMFw){mets.itaMFw=1;window.itaGeoW=window.itaGeoW||3;var k=0,iv=setInterval(function(){if(mets.querySelector('.eg:not(.sx)')||++k>80){clearInterval(iv);if(window.itaGeoW===3)window.itaGeoW=0;mf(mets)}},50)}return}if(eg.itaMF)return;eg.itaMF=1;
 if(!document.getElementById('itaMF')){var st=document.createElement('style');st.id='itaMF';st.textContent=
  '#mets .eg:not(.sx){grid-template-columns:repeat(4,1fr)!important;gap:6px!important}'+
  '#mets .eg:not(.sx) button[aria-pressed=true]{display:none!important}'+
  '#mets .eg:not(.sx) button{align-items:center!important;text-align:center!important;padding:7px 4px 6px!important;border-radius:11px!important}'+
  '#mets .eg:not(.sx) .sb,#mets .eg:not(.sx) .cw{display:none!important}'+
  '#mets .eg:not(.sx) .fl{font-size:17px!important}#mets .eg:not(.sx) .nm{font-size:12.5px!important;margin-top:3px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'+
  '#mets .eg:not(.sx) .cptN{margin-top:2px!important;font-size:11.5px!important}'+
  '#metF{display:flex;align-items:center;gap:12px;margin:0 0 8px;padding:11px 14px;border-radius:14px;border:1px solid #e9c46a;background:rgba(233,196,106,.2);color:#f5ecd6}'+
  '#metF .fl{font-size:28px;line-height:1}#metF .tx{flex:1;min-width:0}#metF .nm{font:700 17px/1.2 Georgia,serif;color:#e9c46a}'+
  '#metF .sbw{overflow:hidden;white-space:nowrap;font-size:12.5px;opacity:.85;margin-top:3px}#metF .sbw span{display:inline-block;padding-right:40px}'+
  '#metF .sbw.mv span{animation:itaMQ var(--d,12s) linear infinite}@keyframes itaMQ{from{transform:translateX(0)}to{transform:translateX(-100%)}}'+
  '#metF .ct{text-align:right;font:700 12.5px/1.2 system-ui,sans-serif;color:#e9c46a;white-space:nowrap}#metF .ct b{display:block;font:700 22px/1.1 Georgia,serif}'+
  '@media(prefers-reduced-motion:reduce){#metF .sbw.mv span{animation:none}}';document.head.appendChild(st)}
 var F=document.createElement('div');F.id='metF';F.setAttribute('translate','no');eg.parentNode.insertBefore(F,eg);
 var last='';
 function draw(){var l=lgx();
  eg.querySelectorAll('button[data-m]').forEach(function(b){var k=b.dataset.m,nm=b.querySelector('.nm');if(!nm||!CN[k])return;var v=(SN[k]&&SN[k][l])||CN[k];if(!b.itaFull)b.itaFull=nm.textContent;if(nm.textContent!==v)nm.textContent=v;
   var c=b.querySelector('.cptN');if(c&&!c.querySelector('.cw')){var t=c.textContent,i=t.search(/\s[^\d\s\u00a0\u202f]/);if(i>0)c.innerHTML=t.slice(0,i)+'<span class="cw">'+t.slice(i)+'</span>'}});
  var b=eg.querySelector('button[aria-pressed=true]');if(!b){F.style.display='none';return}F.style.display='';
  var fl=b.querySelector('.fl'),sb=b.querySelector('.sb'),c=b.querySelector('.cptN'),n=c?c.textContent.replace(/\s*[^\d\s\u00a0\u202f.,].*$/,''):'',w=c&&c.querySelector('.cw')?c.querySelector('.cw').textContent:'';
  var key=[b.dataset.m,b.itaFull,sb&&sb.textContent,n,w].join('|');if(key===last)return;last=key;
  F.innerHTML='<span class="fl">'+(fl?fl.innerHTML:'')+'</span><div class="tx"><div class="nm"></div><div class="sbw"><span></span></div></div>'+(n?'<div class="ct"><b></b></div>':'');
  F.querySelector('.nm').textContent=b.itaFull||(b.querySelector('.nm')||{}).textContent||'';F.querySelector('.sbw span').textContent=sb?sb.textContent:'';
  if(n){F.querySelector('.ct b').textContent=n;F.querySelector('.ct').appendChild(document.createTextNode(w.trim()))}
  var sw=F.querySelector('.sbw'),sp=sw.firstChild;requestAnimationFrame(function(){if(sp.scrollWidth-40>sw.clientWidth){sp.textContent=sp.textContent;var sp2=sp.cloneNode(true);sw.appendChild(sp2);sw.classList.add('mv');sw.style.setProperty('--d',Math.max(8,sp.scrollWidth/30)+'s')}})}
 // éditions à venir (Christophe, 20/12/2026) : Montpellier dès mardi 22/12, puis Marseille, Nice, Gand — un toucher ouvre « Prévenez-moi ».
 // Placées dans la même grille que les métropoles, à la suite (3 rangées de 4) ; une édition ouverte disparaît d'ici.
 if(!eg.querySelector('button.itaSoon')){var l0=lgx();
  var BT={fr:'Bientôt',en:'Soon',nl:'Binnenkort',de:'Bald',es:'Pronto'},MA={fr:'Dès mardi',en:'From Tuesday',nl:'Vanaf dinsdag',de:'Ab Dienstag',es:'Desde el martes'};
  var NX={montpellier:{n:'Montpellier'},marseille:{n:'Marseille',es:'Marsella'},nice:{n:'Nice',es:'Niza'},gand:{n:'Gand',en:'Ghent',nl:'Gent',de:'Gent',es:'Gante'},anvers:{n:'Anvers',en:'Antwerp',nl:'Antwerpen',de:'Antwerpen',es:'Amberes'},bruges:{n:'Bruges',nl:'Brugge',de:'Brügge',es:'Brujas'}};
  var IC={montpellier:'⛲',marseille:'⛵',nice:'🌴',gand:'🏰',anvers:'💎',bruges:'🦢'},before22=false;
  // 29/12/2026 (Christophe) : Anvers, Gand et Bruges « Bientôt » ; Gand et Anvers ouvertes le 30/12/2026
  ['bruges'].forEach(function(k){if(eg.querySelector('button[data-m="'+k+'"]'))return;var nm=NX[k][l0]||NX[k].n,lb=(k==='montpellier'&&before22)?(MA[l0]||MA.fr):(BT[l0]||BT.fr);
   var b=document.createElement('button');b.type='button';b.className='itaSoon';b.dataset.s=k;b.dataset.n=nm;b.setAttribute('translate','no');
   b.innerHTML='<span class="fl">'+IC[k]+'</span><span class="nm">'+nm+'</span><span class="bt">'+lb+'</span>';
   b.addEventListener('click',function(e){e.stopPropagation();if(window.itaPM)window.itaPM(nm,k,l0)});eg.appendChild(b)});
  var st2=document.createElement('style');st2.textContent='#mets .eg button.itaSoon{border:1px dashed rgba(233,196,106,.45)!important;background:rgba(255,255,255,.03)!important;padding:6px 4px 5px!important}'+
   '#mets .eg button.itaSoon .fl{font-size:15px!important;opacity:.9}#mets .eg button.itaSoon .nm{font-size:12px!important;opacity:.85}'+
   '#mets .eg button.itaSoon .bt{font-size:10px;margin-top:2px;color:#e9c46a;opacity:.85}#mets .eg button.itaSoon[data-s=montpellier] .bt{opacity:1;font-weight:700}';document.head.appendChild(st2)}
 // 20/12/2026 (Christophe) : dès qu'on touche une métropole (celle du haut ou une autre), les pavés se replient et
 // « Je cherche une sortie » remonte ; seule la métropole choisie reste. « Autres métropoles ▾ » (ou un toucher sur elle) les rouvre.
 if(!document.getElementById('metH')){var HT={fr:'Autres métropoles ▾',en:'Other cities ▾',nl:'Andere steden ▾',de:'Andere Städte ▾',es:'Otras ciudades ▾'};
  var H=document.createElement('button');H.type='button';H.id='metH';H.setAttribute('translate','no');H.textContent=HT[lgx()]||HT.fr;F.parentNode.insertBefore(H,F.nextSibling);
  var st3=document.createElement('style');st3.textContent='#mets.itaCol .eg:not(.sx){display:none!important}#metH{display:none}#mets.itaCol #metH{display:block;margin:2px 0 0 auto!important;font:600 12.5px/1.2 system-ui,-apple-system,sans-serif!important;color:#e9c46a!important;background:none!important;border:0!important;padding:2px!important;min-height:0!important;height:auto!important;cursor:pointer}header.top #mets.itaCol{margin-bottom:0!important;padding-bottom:0!important}#metF{cursor:pointer}'+
   // « Je cherche une sortie » collé sous « Autres métropoles » ; boutons rapides : Ce soir, Demain, Ce week-end sur une ligne, Autour de moi centré dessous (Christophe, 20/12/2026)
   'header.top #mets.itaCol+#recherche{margin-top:4px!important}@media(max-width:700px){#recherche .qk{display:grid!important;grid-template-columns:repeat(3,auto);justify-content:center;gap:6px!important}#recherche .qk button{font-size:14px!important;padding:0 12px!important;min-height:40px!important}#recherche .qk button[data-q=am]{grid-column:1/-1;justify-self:center}'+
   // tout « Je cherche une sortie » sur un écran de téléphone : marges resserrées ; dans l'appli, la phrase « la ville se choisit toute seule » est inutile
   'header.top #mets.itaCol+#recherche>.sr{padding-top:14px!important;padding-bottom:12px!important}#recherche .qk{margin:2px 0 8px!important}#recherche .kw{margin-top:4px!important}#recherche h2{margin-bottom:6px!important}#recherche .ck{margin-top:6px!important;row-gap:2px!important}#recherche .ck label{min-height:36px!important}#cnt{font-size:13px!important;letter-spacing:-.2px}#recherche .f{gap:8px!important}#recherche .f label{margin-bottom:2px!important}}'+(/^app\./.test(location.hostname)?'#recherche .geo{display:none!important}':'');document.head.appendChild(st3);
  var col=function(on){mets.classList.toggle('itaCol',on)};
  H.addEventListener('click',function(e){e.stopPropagation();col(false)});
  F.addEventListener('click',function(){col(!mets.classList.contains('itaCol'))});
  eg.addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(b&&e.isTrusted)setTimeout(function(){col(true)},0)})
  // dès l'ouverture : seule la métropole du lieu (ou la dernière choisie) est affichée, la recherche est tout de suite à l'écran (Christophe, 20/12/2026, 16 h 24)
  col(true)}
 var busy=0;new MutationObserver(function(){if(busy)return;busy=1;try{draw()}finally{busy=0}}).observe(mets,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-pressed']});draw();
 geo(eg)}
// dans l'appli : la métropole la plus proche de l'endroit où l'on se trouve s'ouvre toute seule
// (sauf lien partagé vers une métropole précise, ou choix fait à la main entre-temps)
function geo(eg){if(!/^app\./.test(location.hostname)||!navigator.geolocation)return;
 try{var q=new URLSearchParams(location.search);if((q.get('m')&&!window.itaMAuto)||q.get('c')||location.hash.length>1)return}catch(e){}
 var manual=0;eg.addEventListener('click',function(e){if(e.isTrusted)manual=1},true);
 var ask=function(){window.itaGeoW=2;setTimeout(function(){window.itaGeoW=0},1500);
  navigator.geolocation.getCurrentPosition(function(p){window.itaGeoW=0;if(manual)return;var la=p.coords.latitude,lo=p.coords.longitude,best='',bd=1e9;
   for(var k in GEO){if(!eg.querySelector('button[data-m="'+k+'"]'))continue;var t=Math.PI/180,x=(GEO[k][1]-lo)*t*Math.cos((GEO[k][0]+la)/2*t),y=(GEO[k][0]-la)*t,d=Math.sqrt(x*x+y*y);if(d<bd){bd=d;best=k}}
   var b=best&&eg.querySelector('button[data-m="'+best+'"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()},function(){window.itaGeoW=0},{maximumAge:3600000,timeout:10000,enableHighAccuracy:false})};
 // si l'autorisation est déjà donnée, on attend la position (1,5 s au plus) avant d'afficher ; sinon on affiche d'abord, puis on demande
 try{if(navigator.permissions&&navigator.permissions.query){window.itaGeoW=1;setTimeout(function(){if(window.itaGeoW===1)window.itaGeoW=0},1500);
  navigator.permissions.query({name:'geolocation'}).then(function(r){if(r.state==='granted')ask();else{window.itaGeoW=0;if(r.state==='prompt')setTimeout(ask,600)}}).catch(function(){window.itaGeoW=0;setTimeout(ask,600)});return}}catch(e){}
 setTimeout(ask,600)}
function env(){var w=document.querySelector('header.top .lgsw'),pb=document.getElementById('prefb');if(!w||!pb){setTimeout(env,300);return}if(document.getElementById('itaEnv'))return;
 var TX={fr:['✦ Mes envies','✦ Envies'],en:['✦ My interests','✦ Interests'],nl:['✦ Mijn interesses','✦ Interesses'],de:['✦ Meine Interessen','✦ Interessen'],es:['✦ Mis intereses','✦ Intereses']};
 var b=document.createElement('button');b.type='button';b.id='itaEnv';b.setAttribute('translate','no');
 var lab=function(){var t=TX[lgx()]||TX.fr;b.innerHTML='<span class="e1">'+t[0]+'</span><span class="e2">'+t[1]+'</span>'};lab();
 new MutationObserver(lab).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 var st=document.createElement('style');st.textContent='#itaEnv{font:600 13px/1.2 system-ui,-apple-system,sans-serif;color:#e9c46a;background:rgba(233,196,106,.12);border:1px solid rgba(233,196,106,.85);border-radius:16px;padding:4px 12px;min-height:32px;cursor:pointer;white-space:nowrap}#itaEnv:focus-visible{outline:3px solid #fff;outline-offset:2px}#itaEnv .e1{display:inline!important}#itaEnv .e2{display:none!important}@media(max-width:700px){#itaEnv{font-size:12.5px;padding:4px 10px}}@media(max-width:520px){#itaEnv .e1{display:none!important}#itaEnv .e2{display:inline!important}}';document.head.appendChild(st);
 var sh=document.getElementById('itaShr');if(sh&&sh.parentNode===w)w.insertBefore(b,sh.nextSibling);else w.insertBefore(b,w.firstChild);
 b.addEventListener('click',function(){pb.click()})}
function shr(){var w=document.querySelector('header.top .lgsw');if(!w){setTimeout(shr,300);return}if(document.getElementById('itaShr'))return;
 var l=lgx(),TX={fr:["Partagez l'application","Lien copié !","L'agenda des sorties de votre métropole, chaque jour","Partagez l'appli"],en:['Share the app','Link copied!','What\u2019s on in your city, every day'],
  nl:['Deel de app','Link gekopieerd!','Wat er te doen is in uw stad, elke dag'],de:['App teilen','Link kopiert!','Was in Ihrer Stadt los ist, jeden Tag'],es:['Comparte la app','¡Enlace copiado!','La agenda de su ciudad, cada día']},t=TX[l]||TX.fr;
 var b=document.createElement('button');b.type='button';b.id='itaShr';b.setAttribute('translate','no');b.innerHTML='<span class="lg">'+t[0]+'</span><span class="sh">'+(t[3]||t[0])+'</span>';
 var st=document.createElement('style');st.textContent='#itaShr{margin-right:auto;font:600 13px/1.2 system-ui,-apple-system,sans-serif;color:#0b1d3a;background:#e9c46a;border:0;border-radius:16px;padding:4px 12px;min-height:32px;cursor:pointer;white-space:nowrap}#itaShr:focus-visible{outline:3px solid #fff;outline-offset:2px}#itaShr .lg{display:inline}#itaShr .sh{display:none}@media(min-width:701px){#itaShr{margin-right:4px}}@media(max-width:700px){header.top .lgsw{flex-wrap:nowrap!important;gap:6px!important}#itaShr{font-size:12.5px;padding:4px 10px}}@media(max-width:420px){#itaShr .lg{display:none}#itaShr .sh{display:inline}}';document.head.appendChild(st);
 w.insertBefore(b,w.firstChild);
 b.addEventListener('click',function(){var P=window.ITA_PARTAGE,u=(P&&P.url||'https://app.metropoleintheair.com/')+(l!=='fr'?'?lang='+l:'');var d={title:P&&P.titre||'MetropoleInTheAir',text:P&&P.texte&&(P.texte[l]||P.texte.fr)||t[2],url:u};/* 2/01/2027 : une appli peut donner son propre lien et son slogan (window.ITA_PARTAGE) */
  var done=function(){var o=b.innerHTML;b.textContent='✓ '+t[1];setTimeout(function(){b.innerHTML=o},2000)};
  if(navigator.share){navigator.share(d).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(done,function(){prompt('',u)})}else prompt('',u)})}
function go(){var h=document.querySelector('header.top h1'),mets=document.getElementById('mets'),r=document.getElementById('recherche');
 if(!h||!mets||!r)return false;
 h.style.display='none';['sub','dt'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none'});
 var old=document.getElementById('hq');if(old&&old.form)old.form.remove();
  var pb=document.getElementById('prefb'),pv=document.getElementById('pour-vous');
 if(!document.getElementById('itaHQo')){var s3=document.createElement('style');s3.id='itaHQo';s3.textContent='header.top #prefb{margin:6px 0 0}header.top #pour-vous{margin:14px 0 0;padding:0;max-width:none}header.top #pour-vous>*{margin-left:0;margin-right:0}header.top #pour-vous .who{color:#d9d2bf!important}header.top #pour-vous .who b{color:#fff!important}header.top #pour-vous li>b{color:#14223b!important}';document.head.appendChild(s3)}
 // ordre (Christophe, 20/12/2026 vers 11 h 15) : tuiles, « Je cherche une sortie », « Mes envies », « Pour vous »
 var at=mets;[r,pb,pv].forEach(function(e){if(e){if(at.nextSibling!==e)at.parentNode.insertBefore(e,at.nextSibling);at=e}});
 if(!document.getElementById('itaHQr')){var st=document.createElement('style');st.id='itaHQr';st.textContent='header.top #recherche{margin:16px 0 8px;padding:0;max-width:none}header.top #recherche>.sr{margin:0}header.top #recherche h2{font-size:clamp(20px,6vw,28px)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:10px}';document.head.appendChild(st)}
 // menu « Toute la métropole » (créé par allege.js) : doublon du champ « Où ? » de la recherche -> masqué ;
 // la phrase sur le choix de la ville passe sous le champ « Où ? »
 if(!document.getElementById('itaHQs')){var s2=document.createElement('style');s2.id='itaHQs';s2.textContent='header.top .algs{display:none!important}#recherche .geo{margin:6px 0 2px;font-size:13px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';document.head.appendChild(s2)}
 var g=document.querySelector('header.top .geo')||r.querySelector('.geo'),f=r.querySelector('.f');if(g&&f&&g.previousElementSibling!==f)f.parentNode.insertBefore(g,f.nextSibling);
 if(g&&!g.itaShort){g.itaShort=1;var SH={fr:"Dans l'appli, la ville se choisit toute seule.",en:'In the app, your town is picked automatically.',nl:'In de app wordt uw stad automatisch gekozen.',de:'In der App wird Ihre Stadt automatisch gewählt.',es:'En la app, su ciudad se elige sola.'};
  var fix=function(){var l='fr';try{l=String((typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||'fr').slice(0,2)}catch(e){}var t=SH[l]||SH.fr;if(g.textContent!==t)g.textContent=t};
  fix();new MutationObserver(fix).observe(g,{childList:true,characterData:true,subtree:true})}
 // « Où ? » : première option « Toute la métropole » raccourcie en « Métropole » (Christophe, 20/12/2026)
 var fv=document.getElementById('fv');if(fv&&!fv.itaMet){fv.itaMet=1;var MT={fr:'Métropole',en:'Metro area',nl:'Metropool',de:'Metropole',es:'Metrópoli'};var DZ={fr:"Toute l'Algérie",en:'All of Algeria',nl:'Heel Algerije',de:'Ganz Algerien',es:'Toda Argelia'}; /* Algérie (Christophe, 31/12/2026) : « Toute l'Algérie » puis les 9 régions */
  var setm=function(){var o=fv.options[0];if(!o||o.value!=='')return;var l='fr';try{l=String((typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||'fr').slice(0,2)}catch(e){}var t=MT[l]||MT.fr;var b=document.querySelector('#mets .eg button[data-m][aria-pressed=true]'),cm=b?b.dataset.m:'';if(!cm)try{cm=new URLSearchParams(location.search).get('m')||''}catch(e){}if(cm==='algerie')t=DZ[l]||DZ.fr;if(o.text!==t)o.text=t};
  setm();new MutationObserver(setm).observe(fv,{childList:true,subtree:true,characterData:true});new MutationObserver(setm).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})}
 // métropoles (Christophe, 20/12/2026) : celle où l'on est en grand au-dessus (toutes les infos, texte qui défile),
 // les 8 autres en petits pavés, 4 par ligne (icône, nom de la ville, nombre de rendez-vous)
 mf(mets);
 // « rendez-vous » → « événements » dans la ligne de résultats de la recherche (français ; Christophe, 20/12/2026)
 var cn=document.getElementById('cnt');if(cn&&!cn.itaEv){cn.itaEv=1;var ev=function(){if(lgx()!=='fr')return;var t=cn.textContent,u=t.replace(/(^|\D)1 rendez-vous/g,'$11 événement').replace(/rendez-vous/g,'événements');if(u!==t)cn.textContent=u};ev();new MutationObserver(ev).observe(cn,{childList:true,characterData:true,subtree:true})}
 // bouton « Partagez l'application » en face des drapeaux (Christophe, 20/12/2026)
 shr();
 // bouton « Mes envies » en haut à droite, comme dans les applis ville (Christophe, 23/12/2026) ; le grand bouton reste à sa place
 env();
 // tout s'affiche d'un coup quand le compteur du haut est en place (sinon il fait remonter/descendre la recherche), au plus tard après 1,5 s
 var t0=Date.now(),rd=function(){if((document.querySelector('.cptT')&&!window.itaGeoW)||Date.now()-t0>1500)document.documentElement.classList.add('ita-ok');else setTimeout(rd,80)};rd();
 return true}
if(!go()){var n=0,iv=setInterval(function(){if(go()||++n>60)clearInterval(iv)},250)}
})();
