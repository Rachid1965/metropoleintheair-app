/* Deux applis, un même moteur : MetropoleInTheAir France et MetropoleInTheAir International (Christophe, 25/12/2026, maquette validée « nickel on lance »).
   1) Première ouverture de l'appli : un écran propose seulement les deux choix, France ou International.
   2) Dans l'appli choisie, on arrive sur la métropole la plus proche (géolocalisation) ; sans position, sur la dernière consultée.
   3) « Autres métropoles » ne montre que les villes de l'appli choisie ; un bouton France / International permet de passer de l'une à l'autre.
   La famille suit toujours la métropole affichée : un lien partagé vers Londres ouvre l'International. Chargé par coeur.js. */
(function(){
if(window.itaFAM)return;window.itaFAM=1;
var INTL={londres:1,bruxelles:1,kortrijk:1,gand:1,newyork:1,barcelone:1,madrid:1,anvers:1,bruges:1};
var DEF={fr:'lille',intl:'londres'};
var GEO={gand:[51.0543,3.7174],anvers:[51.2194,4.4025],newyork:[40.758,-73.9855],marseille:[43.2965,5.3698],nice:[43.7102,7.262],barcelone:[41.3874,2.1686],madrid:[40.4168,-3.7038],montpellier:[43.6108,3.8767],paris:[48.8566,2.3522],londres:[51.5074,-0.1278],bruxelles:[50.8503,4.3517],lille:[50.6292,3.0573],lyon:[45.764,4.8357],strasbourg:[48.5734,7.7521],toulouse:[43.6047,1.4442],bordeaux:[44.8378,-0.5792],nantes:[47.2184,-1.5536]};
var TX={
 fr:{fr:'France',intl:'International',q:'Où sortez-vous ?',ev:'événements à venir, en 5 langues',go:'Entrer →',soon:'Bientôt :',keep:'Votre choix est gardé pour la prochaine fois.',nyc:'Le guide de New York',lab:'Choisir l\u2019appli',met:'métropoles',wait:'Recherche de la métropole la plus proche…'},
 en:{fr:'France',intl:'International',q:'Where are you going out?',ev:'upcoming events, in 5 languages',go:'Enter →',soon:'Soon:',keep:'Your choice is kept for next time.',nyc:'The New York guide',lab:'Choose the app',met:'cities',wait:'Finding the nearest city…'},
 nl:{fr:'Frankrijk',intl:'Internationaal',q:'Waar gaat u uit?',ev:'komende evenementen, in 5 talen',go:'Openen →',soon:'Binnenkort:',keep:'Uw keuze wordt onthouden.',nyc:'De gids van New York',lab:'Kies de app',met:'steden',wait:'Dichtstbijzijnde stad zoeken…'},
 de:{fr:'Frankreich',intl:'International',q:'Wo gehen Sie aus?',ev:'kommende Veranstaltungen, in 5 Sprachen',go:'Öffnen →',soon:'Bald:',keep:'Ihre Wahl wird gespeichert.',nyc:'Der New-York-Guide',lab:'App wählen',met:'Städte',wait:'Nächste Stadt wird gesucht…'},
 es:{fr:'Francia',intl:'Internacional',q:'¿Dónde sale?',ev:'eventos próximos, en 5 idiomas',go:'Entrar →',soon:'Pronto:',keep:'Su elección se guarda para la próxima vez.',nyc:'La guía de Nueva York',lab:'Elegir la app',met:'ciudades',wait:'Buscando la ciudad más cercana…'}};
function lg(){var l='fr';try{l=String((typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||'fr').slice(0,2)}catch(e){}return TX[l]?l:'fr'}
function X(){return TX[lg()]}
function fam(m){return (m==='algerie'||m==='baltimore')?'dz':INTL[m]?'intl':'fr'} /* 31/12/2026 : l'Algérie et Baltimore sont des éditions à part, ni France ni International (algerie_seule.js) */
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
var ICF='<svg viewBox="0 0 48 48" width="22" height="22" fill="none" aria-hidden="true"><path d="M24 4l17 9.8v20.4L24 44 7 34.2V13.8z" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 15.5l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.1 6.1-.6z" fill="currentColor"/></svg>';
var ICI='<svg viewBox="0 0 48 48" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="24" cy="24" r="15"/><path d="M9 24h30M24 9c-5 5-5 25 0 30M24 9c5 5 5 25 0 30"/><path d="M4 30c8 6 32 2 40-14" stroke-linecap="round"/></svg>';
var st=document.createElement('style');st.textContent=
 '#itaFam{display:flex;gap:6px;margin:0 0 8px;padding:3px;border-radius:999px;border:1px solid rgba(233,196,106,.55);background:rgba(11,29,58,.35)}'+
 'html body #mets #itaFam button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px!important;border:0;border-radius:999px;background:transparent;color:#f5ecd6;font:700 19px/1 Georgia,serif!important;cursor:pointer;padding:0 10px!important}html body #mets #itaFam button svg{width:28px!important;height:28px!important}html body #mets #itaFam button span{font:inherit!important}'+
 'html body #mets #itaFam button[aria-pressed=true]{background:#e9c46a!important;color:#0b1d3a!important}#itaFam button:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}'+
 '#mets .eg .itaFx{display:none!important}'+
 '#mets .eg a.itaNY{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:7px 4px 6px;border-radius:11px;border:1px solid rgba(233,196,106,.45);background:rgba(255,255,255,.06);color:#f5ecd6;text-decoration:none}'+
 '#mets .eg a.itaNY .fl{font-size:17px}#mets .eg a.itaNY .nm{font-size:12.5px;margin-top:3px;font-family:Georgia,serif;font-weight:700}#mets .eg a.itaNY .bt{font-size:10px;margin-top:2px;color:#e9c46a}'+
 '#itaCh{position:fixed;inset:0;z-index:2147482500;overflow-y:auto;background:linear-gradient(180deg,#0b1d3a 0%,#132f5e 100%);color:#f5ecd6;font-family:Inter,system-ui,-apple-system,sans-serif}'+
 '#itaCh .cX{max-width:440px;margin:0 auto;padding:max(26px,env(safe-area-inset-top)) 16px 22px;display:flex;flex-direction:column;gap:16px;min-height:100%;box-sizing:border-box}'+
 '#itaCh .cD{text-align:center}#itaCh .cR{font:italic 700 20px/1.2 Georgia,serif;color:#e9c46a}#itaCh h2{font:400 30px/1.2 Georgia,serif;margin:6px 0 4px;color:#f5ecd6}#itaCh .cE{font-size:14px;color:#d9d2c0}#itaCh .cE b{color:#e9c46a}'+
 '#itaCh .cB{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;border:1px solid rgba(233,196,106,.6);background:rgba(233,196,106,.08);text-align:left;color:inherit;font:inherit;cursor:pointer;width:100%;box-sizing:border-box}'+
 '#itaCh .cB:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}'+
 '#itaCh .cH{display:flex;align-items:center;gap:12px}#itaCh .cH .cK{width:44px;height:44px;flex:none;display:grid;place-items:center;color:#e9c46a}#itaCh .cH .cK svg{width:40px;height:40px}'+
 '#itaCh .cH .cT{flex:1;min-width:0}#itaCh .cH .cT b{display:block;font:400 24px/1.1 Georgia,serif;color:#e9c46a}#itaCh .cH .cT span{font-size:13px;color:#d9d2c0}#itaCh .cH .cGo{font-weight:700;font-size:15px;color:#e9c46a;white-space:nowrap}'+
 '#itaCh .cG{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'+
 '#itaCh .cG>span{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px 9px;border-radius:12px;border:1px solid rgba(233,196,106,.45);background:rgba(255,255,255,.06)}'+
 '#itaCh .cG .cI{font-size:22px;line-height:1}#itaCh .cG .cN{font:700 15px/1.15 Georgia,serif;text-align:center}'+
 '#itaCh .cS{font-size:14px;line-height:1.45;color:#d9d2c0}#itaCh .cS b{color:#e9c46a}'+
 '#itaCh .cF{margin-top:auto;text-align:center;font-size:13px;color:#d9d2c0}#itaCh .cW{text-align:center;font-size:15px;color:#e9c46a}'+
'#itaCh span{border:0;background:none;box-shadow:none;margin:0}#itaCh .cG>span{border:1px solid rgba(233,196,106,.45);background:rgba(255,255,255,.06)}';
document.head.appendChild(st);

var mets,eg,chosen=null,lockUntil=0,lockTo='';
function cur(){var b=mets&&mets.querySelector('.eg button[data-m][aria-pressed=true]');return b?b.dataset.m:''}
function tile(m){return eg&&eg.querySelector('button[data-m="'+m+'"]')}
function nearest(f,la,lo){var best='',bd=1e9;for(var k in GEO){if(fam(k)!==f||!tile(k))continue;var t=Math.PI/180,x=(GEO[k][1]-lo)*t*Math.cos((GEO[k][0]+la)/2*t),y=(GEO[k][0]-la)*t,d=x*x+y*y;if(d<bd){bd=d;best=k}}return best}
function fallback(f){var m=ls('ita-metro-'+f);if(m&&fam(m)===f&&tile(m))return m;m=ls('ita-metro');if(m&&fam(m)===f&&tile(m))return m;return DEF[f]}
function go(m){var b=tile(m);if(!b)return;lockTo=m;lockUntil=Date.now()+15000;if(b.getAttribute('aria-pressed')!=='true')b.click();apply()}
function pick(f,ask,done){var fb=fallback(f);
 if(!navigator.geolocation){go(fb);if(done)done();return}
 var fin=0,end=function(m){if(fin)return;fin=1;go(m||fb);if(done)done()};
 var run=function(){navigator.geolocation.getCurrentPosition(function(p){end(nearest(f,p.coords.latitude,p.coords.longitude))},function(){end('')},{timeout:9000,maximumAge:600000});setTimeout(function(){end('')},10000)};
 if(ask){run();return}
 try{navigator.permissions.query({name:'geolocation'}).then(function(r){if(r.state==='granted')run();else end('')},function(){end('')})}catch(e){end('')}}
function setFam(f){chosen=f;ls('ita-famille',f)}

function bar(){var B=document.getElementById('itaFam');if(B)return B;var F=document.getElementById('metF');if(!F)return null;
 B=document.createElement('div');B.id='itaFam';B.setAttribute('role','group');B.setAttribute('translate','no');
 B.innerHTML='<button type="button" data-f="fr">'+ICF+'<span></span></button><button type="button" data-f="intl">'+ICI+'<span></span></button>';
 F.parentNode.insertBefore(B,F);
 B.addEventListener('click',function(e){var b=e.target.closest('button[data-f]');if(!b)return;e.stopPropagation();var f=b.dataset.f;if(fam(cur())===f)return;setFam(f);pick(f,false)});
 return B}
/* 26/12/2026 : New York est une édition du guide ; la tuile qui menait à l'appli séparée ne sert plus que si l'édition manque */
function nyTile(){var a=eg.querySelector('a.itaNY');if(tile('newyork')){if(a)a.remove();return}if(a)return a;a=document.createElement('a');a.className='itaNY';a.href='https://newyork.metropoleintheair.com/';a.setAttribute('translate','no');
 a.innerHTML='<span class="fl">🗽</span><span class="nm">New York</span><span class="bt">↗</span>';eg.appendChild(a);return a}
var busy=0;
function apply(){if(busy||!mets)return;busy=1;try{
 eg=mets.querySelector('.eg:not(.sx)');if(!eg)return;
 var m=cur();if(!m)return;
 // un choix automatique (géolocalisation de l'ancien code) ne doit pas faire sortir de l'appli que l'on vient de choisir
 if(lockUntil>Date.now()&&lockTo&&m!==lockTo&&fam(m)!==fam(lockTo)&&tile(lockTo)){var t=tile(lockTo);busy=0;t.click();return}
 var f=fam(m);ls('ita-metro-'+f,m);if(chosen!==f){chosen=f;ls('ita-famille',f)}
 var B=bar(),x=X();if(B)B.style.display=f==='dz'?'none':'';if(B&&f!=='dz'){[].forEach.call(B.querySelectorAll('button'),function(b){var on=String(b.dataset.f===f);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on);var s=b.querySelector('span');if(s.textContent!==x[b.dataset.f])s.textContent=x[b.dataset.f]});B.setAttribute('aria-label',x.lab)}
 nyTile();doigt();
 [].forEach.call(eg.children,function(c){var k=c.dataset.m||c.dataset.s||(c.classList.contains('itaNY')?'newyork':'');if(!k)return;var hide=fam(k)!==f;if(c.classList.contains('itaFx')!==hide)c.classList.toggle('itaFx',hide)});
 }finally{busy=0}}


// doigts animés permanents sur les endroits à toucher (Christophe, 26/12/2026) :
// la brique de la ville (ouvre les autres métropoles), le bouton « La nuit à … » et « Mes envies ».
(function(){var c=document.createElement('style');c.textContent='#metF,#acc2Nb,#prefb{position:relative}'+
 '.itaDg{position:absolute;z-index:3;pointer-events:none;width:34px;height:34px}'+
 '.itaDg .d{position:absolute;left:0;top:0;font-size:28px;line-height:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));animation:itaTap 1.6s ease-in-out infinite;transform-origin:50% 0}'+
 '.itaDg .r{position:absolute;left:6px;top:-6px;width:20px;height:20px;border-radius:50%;border:2px solid #e9c46a;opacity:0;animation:itaRing 1.6s ease-out infinite}'+
 '#metF>.itaDg{left:52%;bottom:-16px}#acc2Nb>.itaDg{right:22px;bottom:-14px}#prefb>.itaDg{right:-6px;bottom:-16px}'+
 'header.top .w>#prefb+.acc2g.inl{display:none!important}'+
 '@keyframes itaTap{0%,100%{transform:translateY(0) rotate(-12deg)}45%{transform:translateY(-10px) rotate(-12deg)}55%{transform:translateY(-2px) scale(.92) rotate(-12deg)}}'+
 '@keyframes itaRing{0%,50%{opacity:0;transform:scale(.4)}60%{opacity:.9}100%{opacity:0;transform:scale(1.8)}}'+
 '@media(prefers-reduced-motion:reduce){.itaDg .d,.itaDg .r{animation:none}}';document.head.appendChild(c)})();
function doigt(){['metF','acc2Nb','prefb'].forEach(function(id){var e=document.getElementById(id);if(!e||e.querySelector(':scope>.itaDg'))return;
 var d=document.createElement('span');d.className='itaDg';d.setAttribute('aria-hidden','true');d.innerHTML='<span class="r"></span><span class="d">👆</span>';e.appendChild(d)})}
setInterval(doigt,1500);
// écran de première ouverture : seulement les deux choix
function choix(){var x=X(),cnt=(document.querySelector('#mets .cptT b,#mets .cptT')||{}).textContent||'';var n=(cnt.match(/[\d\s\u00a0\u202f]{3,}/)||[''])[0].trim();
 var open={fr:[],intl:[]},soon={fr:[],intl:[]};
 [].forEach.call(eg.querySelectorAll('button[data-m]'),function(b){var k=b.dataset.m;open[fam(k)].push([(b.querySelector('.fl')||{}).textContent||'✦',(b.querySelector('.nm')||{}).textContent||k,k])});
 if(!tile('newyork'))open.intl.push(['🗽','New York','newyork']);
 [].forEach.call(eg.querySelectorAll('button.itaSoon'),function(b){soon[fam(b.dataset.s)].push(b.dataset.n||b.textContent)});
 var o=document.createElement('div');o.id='itaCh';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',x.q);o.setAttribute('translate','no');
 var brick=function(f){var L=open[f];return '<button type="button" class="cB" data-f="'+f+'"><span class="cH"><span class="cK">'+(f==='fr'?ICF:ICI)+'</span><span class="cT"><b>'+x[f]+'</b><span>'+L.length+' '+x.met+'</span></span><span class="cGo">'+x.go+'</span></span>'+
  '<span class="cG">'+L.map(function(c){return '<span data-m="'+c[2]+'"><span class="cI">'+c[0]+'</span><span class="cN">'+c[1]+'</span></span>'}).join('')+'</span>'+
  (soon[f].length?'<span class="cS"><b>'+x.soon+'</b> '+soon[f].join(', ')+'</span>':'')+'</button>'};
 o.innerHTML='<div class="cX"><div class="cD"><div class="cR">MetropoleInTheAir</div><h2>'+x.q+'</h2>'+(n?'<div class="cE"><b>'+n+'</b> '+x.ev+'</div>':'')+'</div>'+brick('fr')+brick('intl')+'<div class="cF">'+x.keep+'</div></div>';
 document.body.appendChild(o);document.documentElement.style.overflow='hidden';
 o.addEventListener('click',function(e){var bk=e.target.closest('.cB');if(!bk)return;var f=bk.dataset.f,c=e.target.closest('.cG [data-m]'),m=c&&c.dataset.m;
  if(m==='newyork'&&!tile(m)){location.href='https://newyork.metropoleintheair.com/';return}
  setFam(f);ls('ita-choix','1');
  var close=function(){o.remove();document.documentElement.style.overflow='';try{window.scrollTo(0,0)}catch(e){}};
  if(m){go(m);close();return}
  o.querySelector('.cX').innerHTML='<div class="cW" role="status">'+x.wait+'</div>';
  pick(f,true,close)});
 setTimeout(function(){var b=o.querySelector('.cB');if(b)b.focus()},60)}

function start(){mets=document.getElementById('mets');if(!mets||!mets.querySelector('.eg:not(.sx) button[data-m]')||!document.getElementById('metF'))return false;
 var neuf=!ls('ita-choix')&&!ls('ita-famille')&&!ls('mita-vu');
 eg=mets.querySelector('.eg:not(.sx)');chosen=ls('ita-famille');apply();
 new MutationObserver(function(){apply()}).observe(mets,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
 var q=new URLSearchParams(location.search),app=/^app\.|^localhost$|^127\./.test(location.hostname);

 var lien=q.get('m')||q.get('c')||location.hash.length>1;try{if(sessionStorage.getItem('ita-lien')==='1')lien=true}catch(e){} /* 27/12/2026 : lien vers une ville noté dès l'arrivée (index.html) */
 if(q.get('choix')==='1'||(app&&neuf&&!lien))choix();
 else if(!ls('ita-famille'))ls('ita-famille',fam(cur()));
 return true}
var k=0,iv=setInterval(function(){if(start()||++k>200)clearInterval(iv)},100);
})();
;(function(){try{if(document.getElementById('itaFamW'))return;var s=document.createElement('style');s.id='itaFamW';s.textContent='html body #mets #itaFam{overflow:hidden}html body #mets #itaFam button{min-width:0!important;white-space:nowrap!important}html body #mets #itaFam button[data-f=fr]{flex:0 1 40%!important;font-size:16px!important;justify-content:flex-start!important;padding:0 8px 0 12px!important;gap:6px!important}html body #mets #itaFam button[data-f=fr] svg{width:24px!important;height:24px!important}html body #mets #itaFam button[data-f=intl]{flex:1 1 60%!important;padding:0 10px!important}';(document.head||document.documentElement).appendChild(s)}catch(e){}})();
