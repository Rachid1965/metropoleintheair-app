
{
// ===== Langue (fr / en / nl) =====
const LANG=(()=>{let q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}if(!q){try{q=localStorage.getItem('ita-lang')}catch(e){}}if(!q){try{const p=JSON.parse(localStorage.getItem('mita-profil')||'null');q=p&&p.lang}catch(e){}}if(!q)q=(navigator.language||'fr').slice(0,2);q=String(q).slice(0,2).toLowerCase();return ['fr','en','nl'].includes(q)?q:'fr'})();
try{localStorage.setItem('ita-lang',LANG)}catch(e){}
// TRAD : dictionnaire français -> anglais / néerlandais. Ajouter ici chaque nouveau texte (clé = texte français exact).
const TRAD=window.ITA_G.TRAD;
const T=s=>LANG==='fr'?s:((TRAD[LANG]&&TRAD[LANG][s]!==undefined)?TRAD[LANG][s]:s);
const TD=x=>typeof x==='string'?T(x):Array.isArray(x)?x.map(TD):(x&&typeof x==='object')?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,TD(v)])):x;
if(LANG!=='fr'){document.documentElement.lang=LANG;const root=document.currentScript?document.currentScript.closest('.mita'):document.querySelector('.mita');if(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const L=[];while(n=w.nextNode()){const p=n.parentElement;if(p&&(p.tagName==='STYLE'||p.tagName==='SCRIPT'))continue;L.push(n)}L.forEach(n=>{const t=n.nodeValue.trim();if(t&&T(t)!==t)n.nodeValue=n.nodeValue.replace(t,T(t))});root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>['placeholder','aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&T(v)!==v)e.setAttribute(a,T(v))}))}}
let C=window.ITA_G.C;
let P=window.ITA_G.P;
// [date, heure, titre, lieu, prix, gratuit, famille, type]
let E=window.ITA_G.E;
// en continu : [titre, lieu, quand, prix, gratuit, famille, type]
let K=window.ITA_G.K;
let X=window.ITA_G.X;
let R=window.ITA_G.R;
const TODAY=(()=>{const x=new Date();return new Date(x.getFullYear(),x.getMonth(),x.getDate())})();
const ISO=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const D=Array.from({length:30},(_,i)=>ISO(new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+i)));
const DEND=D[D.length-1];
const ND=x=>/^\d\d?$/.test(x)?'2026-12-'+String(x).padStart(2,'0'):x;
const NORM=a=>{(a||[]).forEach(e=>{e[0]=ND(e[0])});return a};
NORM(E);
const MOIS={fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],nl:['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december']};
const PD=d=>{const [y,m,j]=ND(d).split('-').map(Number);return [y,m,j,new Date(y,m-1,j)]};
const ADDTR=a=>{(a||[]).forEach(e=>{if(e[10]){TRAD.en[e[2]]=e[10];TRAD.nl[e[2]]=e[11]}})};
ADDTR(E);
const WD=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const WDL={en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],nl:['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag']};
const lab=d=>{const [y,m,j,x]=PD(d);const yy=y!==TODAY.getFullYear()?' '+y:'';return LANG==='en'?WDL.en[x.getDay()]+' '+j+' '+MOIS.en[m-1]+yy:LANG==='nl'?WDL.nl[x.getDay()]+' '+j+' '+MOIS.nl[m-1]+yy:WD[x.getDay()]+' '+(j===1?'1er':j)+' '+MOIS.fr[m-1]+yy};
const mlab=ym=>{const [y,m]=ym.split('-').map(Number);const M=(MOIS[LANG]||MOIS.fr)[m-1];return M.charAt(0).toUpperCase()+M.slice(1)+' '+y};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cityOf=k=>P[k]?P[k][1]:(C[k]?k:'');
const dts=f=>f===2?` <span class="dts" title="${T('Source : OpenAgenda')}">◆ OpenAgenda</span>`:f?` <span class="dts" title="${T('Source : DATAtourisme, fiche créée par Hauts-de-France Tourisme')}">◆ DATAtourisme</span>`:'';
const pname=k=>P[k]?P[k][0]:(C[k]?C[k][0]:k);
let city='';let metro='lille';
const MT={paris:['Paris'],londres:['Londres'],bruxelles:['Bruxelles'],lille:['Métropole de Lille'],lyon:['Métropole de Lyon'],strasbourg:['Métropole de Strasbourg'],toulouse:['Métropole de Toulouse'],bordeaux:['Métropole de Bordeaux'],nantes:['Métropole de Nantes'],kortrijk:['Courtrai (Kortrijk)',['Kortrijk','Menen','Wevelgem','Harelbeke','Waregem'],1],marseille:['Marseille',[],1],nice:['Nice',[],1]};
const SECS=['temps-forts','recherche','carte','agenda','expos','manger'];
const mets=document.getElementById('mets');
// 17/12 : sélecteur en tuiles comme l'accueil (ordre Paris, Londres, Bruxelles, Lille, Lyon) + prochaines escales
const ICO={paris:'🗼',londres:'🎡',bruxelles:'🏛️',lille:'⚜️',lyon:'🦁',strasbourg:'🥨',toulouse:'✈️',bordeaux:'🍷',nantes:'🐘'};
const MSB={fr:{paris:'Paris et petite couronne',londres:'Westminster, Soho, Camden…',bruxelles:'Brussel · 19 communes',lille:'Lille, Roubaix, Tourcoing…',lyon:'Lyon, Villeurbanne…',strasbourg:'Strasbourg, Schiltigheim, Illkirch…',nantes:'Nantes, Rezé, Saint-Herblain…',toulouse:'Toulouse, Blagnac…',bordeaux:'Bordeaux, Mérignac…',soon:'Bientôt · prévenez-moi',nx1:'D\u2019autres métropoles sont déjà sur la piste d\u2019envol…',nx2:'Prochaines escales :'},en:{paris:'Paris and inner suburbs',londres:'Westminster, Soho, Camden…',bruxelles:'Bruxelles · 19 municipalities',lille:'Lille, Roubaix, Tourcoing…',lyon:'Lyon, Villeurbanne…',strasbourg:'Strasbourg, Schiltigheim, Illkirch…',nantes:'Nantes, Rezé, Saint-Herblain…',toulouse:'Toulouse, Blagnac…',bordeaux:'Bordeaux, Mérignac…',soon:'Coming soon · notify me',nx1:'Other cities are already on the runway…',nx2:'Next stops:'},nl:{paris:'Parijs en de eerste gordel',londres:'Westminster, Soho, Camden…',bruxelles:'Bruxelles · 19 gemeenten',lille:'Lille, Roubaix, Tourcoing…',lyon:'Lyon, Villeurbanne…',strasbourg:'Straatsburg, Schiltigheim, Illkirch…',nantes:'Nantes, Rezé, Saint-Herblain…',toulouse:'Toulouse, Blagnac…',bordeaux:'Bordeaux, Mérignac…',soon:'Binnenkort · houd me op de hoogte',nx1:'Andere steden staan al klaar op de startbaan…',nx2:'Volgende bestemmingen:'}};
const MSL=MSB[LANG]||MSB.fr;
// 17/12 : fenêtre « Prévenez-moi » (même code que l'injection du site, script ita-pm)
window.itaPM=window.itaPM||function(name,key,L){
var X={fr:{t:' : bientôt !',p:'Laissez votre e-mail : nous vous écrirons une seule fois, le jour où cette édition ouvre. Chaque inscription compte comme un vote.',ph:'votre@e-mail.fr',b:'Prévenez-moi',ok:'Merci ! Nous vous écrirons le jour de l\u2019ouverture.',oka:'Merci ! La page du site s\u2019ouvre pour enregistrer votre inscription.',bad:'Adresse e-mail incomplète.',er:'L\u2019envoi n\u2019a pas abouti. Réessayez dans un instant.',x:'Fermer',w:'Envoi…',n:'Votre adresse ne sert qu\u2019à cela.'},
en:{t:': coming soon!',p:'Leave your e-mail: we\u2019ll write once, the day this edition opens. Every sign-up counts as a vote.',ph:'your@e-mail.com',b:'Notify me',ok:'Thank you! We\u2019ll write the day it opens.',oka:'Thank you! The website opens to record your sign-up.',bad:'Incomplete e-mail address.',er:'Sending failed. Please try again in a moment.',x:'Close',w:'Sending…',n:'Your address is used for this only.'},
nl:{t:': binnenkort!',p:'Laat uw e-mail achter: we schrijven u één keer, op de dag dat deze editie opent. Elke inschrijving telt als een stem.',ph:'uw@e-mail.be',b:'Houd me op de hoogte',ok:'Bedankt! We schrijven u op de openingsdag.',oka:'Bedankt! De website opent om uw inschrijving te registreren.',bad:'Onvolledig e-mailadres.',er:'Verzenden mislukt. Probeer het zo meteen opnieuw.',x:'Sluiten',w:'Verzenden…',n:'Uw adres dient alleen hiervoor.'}}[L]||null;
if(!X){L='fr';return window.itaPM(name,key,'fr')}
if(!document.getElementById('itapm-css')){var c=document.createElement('style');c.id='itapm-css';c.textContent='#itapm{position:fixed;inset:0;z-index:2147483000;background:rgba(6,14,30,.72);display:grid;place-items:center;padding:16px;font-family:Inter,system-ui,-apple-system,sans-serif}#itapm .bx{position:relative;width:min(420px,100%);background:linear-gradient(170deg,#0b1d3a,#16376b);color:#f5ecd6;border:1px solid rgba(233,196,106,.6);border-radius:18px;padding:22px 20px 18px;box-shadow:0 18px 50px rgba(0,0,0,.45)}#itapm h3{font-family:Georgia,serif;font-size:21px;line-height:1.25;margin:0 30px 8px 0;color:#fff}#itapm h3 b{color:#e9c46a}#itapm p{font-size:14.5px;line-height:1.45;margin:0 0 14px;color:#f5ecd6}#itapm form{display:flex;flex-wrap:wrap;gap:8px}#itapm input{flex:1 1 200px;min-width:0;min-height:46px;border-radius:12px;border:0;padding:0 14px;font-size:16px;color:#0b1d3a;background:#fbf8f1}#itapm button.go{min-height:46px;border-radius:23px;border:0;padding:0 18px;background:#e9c46a;color:#0b1d3a;font-weight:700;font-size:15px;cursor:pointer}#itapm .x{position:absolute;top:8px;right:10px;background:none;border:0;color:#f5ecd6;font-size:26px;line-height:1;cursor:pointer;padding:4px 8px}#itapm .ms{font-size:14px;margin-top:10px;min-height:1em}#itapm .ms.ok{color:#e9c46a;font-weight:600}#itapm .nt{font-size:12px;opacity:.7;margin:10px 0 0}';document.head.appendChild(c)}
var old=document.getElementById('itapm');if(old)old.remove();
var o=document.createElement('div');o.id='itapm';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
o.innerHTML='<div class="bx"><button type="button" class="x" aria-label="'+X.x+'">×</button><h3>✈ <b></b><span></span></h3><p></p><form novalidate><input type="email" autocomplete="email" required><button type="submit" class="go"></button></form><div class="ms" aria-live="polite"></div><p class="nt"></p></div>';
o.querySelector('h3 b').textContent=name;o.querySelector('h3 span').textContent=X.t;o.querySelector('.bx>p').textContent=X.p;var inp=o.querySelector('input');inp.placeholder=X.ph;inp.setAttribute('aria-label',X.ph);o.querySelector('.go').textContent=X.b;o.querySelector('.nt').textContent=X.n;
document.body.appendChild(o);setTimeout(function(){inp.focus()},50);
var ms=o.querySelector('.ms'),fm=o.querySelector('form'),busy=false;
function close(){o.remove();window.removeEventListener('message',onm);document.removeEventListener('keydown',onk)}
function onk(e){if(e.key==='Escape')close()}document.addEventListener('keydown',onk);
o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))close()});
function done(ok){busy=false;var fr=document.getElementById('itapm-fr');if(fr)fr.remove();if(ok){fm.style.display='none';ms.className='ms ok';ms.textContent=X.ok}else{ms.className='ms';ms.textContent=X.er;fm.querySelector('.go').disabled=false}}
function onm(e){if(!e.data||!e.data.ita)return;if(e.data.ita==='ita-pm-ok')done(true);else if(e.data.ita==='ita-pm-err')done(false)}
window.addEventListener('message',onm);
fm.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var v=inp.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)){ms.className='ms';ms.textContent=X.bad;inp.focus();return}
var u='/prevenez-moi?auto=1&e='+encodeURIComponent(v)+'&m='+encodeURIComponent(key||'')+(L!=='fr'?'&lang='+L:'');
if(/(^|\.)metropoleintheair\.com$/.test(location.hostname)&&!/^app\./.test(location.hostname)){busy=true;fm.querySelector('.go').disabled=true;ms.className='ms';ms.textContent=X.w;var f=document.createElement('iframe');f.id='itapm-fr';f.src=u;f.setAttribute('aria-hidden','true');f.style.cssText='position:absolute;width:1px;height:1px;opacity:0;border:0;left:-9999px';document.body.appendChild(f);setTimeout(function(){if(busy)done(false)},20000)}
else{window.open('https://www.metropoleintheair.com'+u,'_blank','noopener');fm.style.display='none';ms.className='ms ok';ms.textContent=X.oka}})};

const PMG=k=>window.itaPM(T(MT[k][0]),k,LANG);
const mtile=(k,sb)=>'<button type="button" data-m="'+k+'" aria-pressed="'+(k===metro)+'"><span class="fl">'+(ICO[k]||'✦')+'</span><span class="nm">'+esc(T(MT[k][0]))+'</span><span class="sb">'+esc(sb)+'</span></button>';
mets.insertAdjacentHTML('beforeend','<div class="eg">'+Object.keys(MT).filter(k=>!MT[k][2]).map(k=>mtile(k,MSL[k]||'')).join('')+'</div>');
const cb=document.getElementById('cities');
// Blason d'Annœullin (d'or à la croix ancrée de gueules) et position hors plan
const BLS={"annoeullin":"<path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"#e9c46a\" stroke=\"#0b1d3a\" stroke-width=\"2\"/><g fill=\"none\" stroke=\"#c8102e\" stroke-width=\"4.2\" stroke-linecap=\"round\"><path d=\"M20 12V34M10 23H30\"/><path d=\"M20 12C20 9 17 7 14 8M20 12C20 9 23 7 26 8M20 34C20 37 17 39 14 38M20 34C20 37 23 39 26 38M10 23C7 23 5 20 6 17M10 23C7 23 5 26 6 29M30 23C33 23 35 20 34 17M30 23C33 23 35 26 34 29\"/></g>","lille":"<defs><clipPath id=\"bc-lille\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-lille)\"><rect width=\"40\" height=\"48\" fill=\"#c8102e\"/><g fill=\"#ffffff\"><path d=\"M20 7C24 12 24.5 17 20 25C15.5 17 16 12 20 7Z\"/><path d=\"M18.6 23.5C14 24 9.5 21.5 9.5 17C9.5 13.5 13 12.5 14.8 14.6C12.6 14.6 12 16.6 13 18.4C14.2 20.6 16.4 21.8 18.6 21.9Z\"/><path d=\"M21.4 23.5C26 24 30.5 21.5 30.5 17C30.5 13.5 27 12.5 25.2 14.6C27.4 14.6 28 16.6 27 18.4C25.8 20.6 23.6 21.8 21.4 21.9Z\"/><rect x=\"12.5\" y=\"24\" width=\"15\" height=\"3\" rx=\"0.8\"/><path d=\"M18.3 27H21.7L20 34Z\"/><path d=\"M17.6 27C16.5 30 14.2 31.4 12 31C13.6 30.3 14.8 29 15.2 27Z\"/><path d=\"M22.4 27C23.5 30 25.8 31.4 28 31C26.4 30.3 25.2 29 24.8 27Z\"/></g></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","roubaix":"<defs><clipPath id=\"bc-roubaix\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-roubaix)\"><rect x=\"0\" y=\"0\" width=\"20\" height=\"48\" fill=\"#ffffff\"/><path d=\"M8 16.8L8.9 20L8 21.4L7.1 20Z\" fill=\"#111111\"/><circle cx=\"6.7\" cy=\"17.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"8\" cy=\"16.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"9.3\" cy=\"17.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M15 16.8L15.9 20L15 21.4L14.1 20Z\" fill=\"#111111\"/><circle cx=\"13.7\" cy=\"17.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"15\" cy=\"16.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"16.3\" cy=\"17.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M11.5 23.8L12.4 27L11.5 28.4L10.6 27Z\" fill=\"#111111\"/><circle cx=\"10.2\" cy=\"24.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"11.5\" cy=\"23.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"12.8\" cy=\"24.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M8 30.8L8.9 34L8 35.4L7.1 34Z\" fill=\"#111111\"/><circle cx=\"6.7\" cy=\"31.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"8\" cy=\"30.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"9.3\" cy=\"31.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M15 30.8L15.9 34L15 35.4L14.1 34Z\" fill=\"#111111\"/><circle cx=\"13.7\" cy=\"31.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"15\" cy=\"30.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"16.3\" cy=\"31.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M11.5 36.8L12.4 40L11.5 41.4L10.6 40Z\" fill=\"#111111\"/><circle cx=\"10.2\" cy=\"37.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"11.5\" cy=\"36.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"12.8\" cy=\"37.4\" r=\"0.6\" fill=\"#111111\"/><rect x=\"0\" y=\"0\" width=\"20\" height=\"13\" fill=\"#c8102e\"/><rect x=\"20\" y=\"0\" width=\"20\" height=\"48\" fill=\"#e9c46a\"/><path d=\"M22.5 5.5H34.5V24C34.5 33 30 38.5 22.5 42Z\" fill=\"#1f4fa3\"/><rect x=\"24.5\" y=\"17\" width=\"8\" height=\"11\" fill=\"#e9c46a\"/><rect x=\"25.8\" y=\"18.3\" width=\"5.4\" height=\"8.4\" fill=\"#111111\"/><path d=\"M26.5 18.3V26.7M28.5 18.3V26.7M30.5 18.3V26.7\" stroke=\"#e9c46a\" stroke-width=\"0.5\"/><path d=\"M28.5 8.2L29.4 11H32.3L30 12.7L30.9 15.5L28.5 13.8L26.1 15.5L27 12.7L24.7 11H27.6Z\" fill=\"#e9c46a\"/><rect x=\"23.3\" y=\"10\" width=\"2\" height=\"5\" rx=\"0.6\" fill=\"#ffffff\"/><rect x=\"32\" y=\"10\" width=\"2\" height=\"5\" rx=\"0.6\" fill=\"#ffffff\"/><path d=\"M24.3 33.5C26 31.8 31 31.8 32.7 33.5C31 35.2 26 35.2 24.3 33.5Z\" fill=\"#e9c46a\"/><path d=\"M20 0V48\" stroke=\"#0b1d3a\" stroke-width=\"0.8\"/></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","tourcoing":"<defs><clipPath id=\"bc-tourcoing\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-tourcoing)\"><rect width=\"40\" height=\"48\" fill=\"#ffffff\"/><rect x=\"16\" y=\"0\" width=\"8\" height=\"48\" fill=\"#111111\"/><rect x=\"0\" y=\"18\" width=\"40\" height=\"8\" fill=\"#111111\"/><circle cx=\"20\" cy=\"9\" r=\"2.7\" fill=\"#e9c46a\"/><circle cx=\"9\" cy=\"22\" r=\"2.7\" fill=\"#e9c46a\"/><circle cx=\"20\" cy=\"22\" r=\"2.7\" fill=\"#e9c46a\"/><circle cx=\"31\" cy=\"22\" r=\"2.7\" fill=\"#e9c46a\"/><circle cx=\"20\" cy=\"35\" r=\"2.7\" fill=\"#e9c46a\"/></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","vda":"<defs><clipPath id=\"bc-vda\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-vda)\"><rect x=\"0\" y=\"0\" width=\"40\" height=\"17\" fill=\"#e9c46a\"/><rect x=\"0\" y=\"7.5\" width=\"40\" height=\"4.5\" fill=\"#1f4fa3\"/><path d=\"M3 3L37 17M37 3L3 17\" stroke=\"#c8102e\" stroke-width=\"3.2\"/><defs><pattern id=\"bp-vda1\" x=\"0\" y=\"17\" width=\"8\" height=\"4.8\" patternUnits=\"userSpaceOnUse\"><rect width=\"8\" height=\"4.8\" fill=\"#ffffff\"/><rect x=\"4\" width=\"4\" height=\"2.4\" fill=\"#1f4fa3\"/><rect y=\"2.4\" width=\"4\" height=\"2.4\" fill=\"#1f4fa3\"/></pattern></defs><rect x=\"0\" y=\"17\" width=\"40\" height=\"7.19\" fill=\"url(#bp-vda1)\"/><rect x=\"0\" y=\"24.2\" width=\"40\" height=\"6.8\" fill=\"#c8102e\"/><rect x=\"0\" y=\"31\" width=\"40\" height=\"17\" fill=\"#2e7d32\"/><defs><clipPath id=\"bc-vda3\"><rect x=\"0\" y=\"31\" width=\"40\" height=\"17\"/></clipPath></defs><g clip-path=\"url(#bc-vda3)\"><g transform=\"rotate(38 20 38)\"><defs><pattern id=\"bp-vda2\" x=\"-6\" y=\"35.6\" width=\"7.2\" height=\"4.8\" patternUnits=\"userSpaceOnUse\"><rect width=\"7.2\" height=\"4.8\" fill=\"#ffffff\"/><rect x=\"3.6\" width=\"3.6\" height=\"2.4\" fill=\"#c8102e\"/><rect y=\"2.4\" width=\"3.6\" height=\"2.4\" fill=\"#c8102e\"/></pattern></defs><rect x=\"-6\" y=\"35.6\" width=\"50.4\" height=\"4.8\" fill=\"url(#bp-vda2)\"/></g></g><path d=\"M0 17H40M0 31H40\" stroke=\"#0b1d3a\" stroke-width=\"0.6\"/></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","croix":"<defs><clipPath id=\"bc-croix\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-croix)\"><rect width=\"40\" height=\"48\" fill=\"#ffffff\"/><rect x=\"16.5\" y=\"0\" width=\"7\" height=\"48\" fill=\"#1f4fa3\"/><rect x=\"0\" y=\"18.5\" width=\"40\" height=\"7\" fill=\"#1f4fa3\"/></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","marcq":"<defs><clipPath id=\"bc-marcq\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-marcq)\"><rect width=\"40\" height=\"48\" fill=\"#ffffff\"/><rect x=\"16.5\" y=\"0\" width=\"7\" height=\"48\" fill=\"#1f4fa3\"/><rect x=\"0\" y=\"18.5\" width=\"40\" height=\"7\" fill=\"#1f4fa3\"/></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","wattrelos":"<defs><clipPath id=\"bc-wattrelos\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-wattrelos)\"><defs><pattern id=\"bp-watt\" width=\"40\" height=\"3.6\" patternUnits=\"userSpaceOnUse\"><rect width=\"40\" height=\"1.8\" fill=\"#ffffff\"/><rect y=\"1.8\" width=\"40\" height=\"1.8\" fill=\"#c8102e\"/></pattern></defs><rect width=\"40\" height=\"48\" fill=\"#1f4fa3\"/><path d=\"M13 9C15 7 18 7 19.5 9C22 9 23.5 11 23 13.5C25 15 26 17.5 25.5 20C27 22 28 25 27 28C29 27 31 24 30.5 20C30.3 18 31.5 16.5 33 17C31.8 18 31.8 20 32.3 22C33 26 30.5 30 27.5 31L28 35L30.5 37L31 40L27.5 40L25.5 35.5C24.5 36 23.5 36 22.5 35.5L21.5 39L23 41.5L19 41.5L19 36C17.5 33 17 30.5 17.5 28L15 26.5L11 28.5L9.5 26.5L13.5 24.5L12 22L8.5 21.5L9 19.5L13 19.8C13.5 18 14.5 16.5 15.5 16C13.5 16 11.5 15 11 13L9.5 12.5L11 11Z\" fill=\"url(#bp-watt)\" stroke=\"#0b1d3a\" stroke-width=\"0.6\"/><path d=\"M13.2 8.4L12.8 4.8L14.6 6.4L16.2 4.2L17.6 6.4L19.4 5L19.2 8.4Z\" fill=\"#e9c46a\"/></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>","lambersart":"<defs><clipPath id=\"bc-lambersart\"><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\"/></clipPath></defs><g clip-path=\"url(#bc-lambersart)\"><rect width=\"40\" height=\"48\" fill=\"#ffffff\"/><path d=\"M30 4.8L30.9 8L30 9.4L29.1 8Z\" fill=\"#111111\"/><circle cx=\"28.7\" cy=\"5.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"30\" cy=\"4.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"31.3\" cy=\"5.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M9 27.8L9.9 31L9 32.4L8.1 31Z\" fill=\"#111111\"/><circle cx=\"7.7\" cy=\"28.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"9\" cy=\"27.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"10.3\" cy=\"28.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M33 24.8L33.9 28L33 29.4L32.1 28Z\" fill=\"#111111\"/><circle cx=\"31.7\" cy=\"25.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"33\" cy=\"24.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"34.3\" cy=\"25.4\" r=\"0.6\" fill=\"#111111\"/><path d=\"M14 39.8L14.9 43L14 44.4L13.1 43Z\" fill=\"#111111\"/><circle cx=\"12.7\" cy=\"40.4\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"14\" cy=\"39.2\" r=\"0.6\" fill=\"#111111\"/><circle cx=\"15.3\" cy=\"40.4\" r=\"0.6\" fill=\"#111111\"/><g transform=\"rotate(40 20 24)\"><rect x=\"-10\" y=\"9\" width=\"60\" height=\"5.5\" fill=\"#c8102e\"/><rect x=\"-10\" y=\"20\" width=\"60\" height=\"5.5\" fill=\"#c8102e\"/><rect x=\"-10\" y=\"31\" width=\"60\" height=\"5.5\" fill=\"#c8102e\"/><circle cx=\"12\" cy=\"11.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"20\" cy=\"11.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"28\" cy=\"11.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"0\" cy=\"22.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"8\" cy=\"22.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"16\" cy=\"22.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"24\" cy=\"22.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"32\" cy=\"22.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"40\" cy=\"22.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"14\" cy=\"33.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"22\" cy=\"33.75\" r=\"1.15\" fill=\"#e9c46a\"/><circle cx=\"30\" cy=\"33.75\" r=\"1.15\" fill=\"#e9c46a\"/></g></g><path d=\"M3 3H37V24C37 36 29 43 20 46C11 43 3 36 3 24Z\" fill=\"none\" stroke=\"#0b1d3a\" stroke-width=\"2\"/>"};
const BL={};for(const k in BLS)BL[k]='<svg viewBox="0 0 40 48" width="15" height="18" style="vertical-align:-4px;margin-right:6px" aria-hidden="true">'+BLS[k]+'</svg>';
const CINTRO={"annoeullin":"Annœullin, « Ennelin » en flamand : un village déjà cité en 673 dans la charte qui confie ses terres à l'abbaye Saint-Vaast d'Arras. Son blason d'or à la croix ancrée rouge est aussi celui de Bauvin et de Mons-en-Pévèle, et la ville a rejoint la métropole lilloise en 2020.","lille":"Lille, « L'Isle », née sur une île de la Deûle : capitale des Flandres à la fleur de lis d'argent sur fond rouge, ville natale du général de Gaulle et capitale européenne de la culture en 2004.","roubaix":"Roubaix, « Probitas et industria » (probité et industrie) : la ville aux mille cheminées, surnommée au XIXe siècle le « Manchester français », garde dans son blason la navette et les bobines du textile.","tourcoing":"Tourcoing, la cité du Broutteux, du surnom du poète patoisant Jules Watteeuw : sa croix noire aux cinq besants d'or vient de Guillaume de Mortagne, seigneur du lieu en 1294, et la ville a donné son nom à la victoire française de 1794.","vda":"Villeneuve-d'Ascq, « Tres in uno » (trois en un) : née en 1970 de la fusion d'Annappes, Ascq et Flers, dont son blason réunit les armes, la « technopole verte » porte le nom d'Ascq en mémoire des 86 victimes du massacre du 1er avril 1944. Le premier métro automatique du monde, le VAL, y a roulé en 1983.","croix":"Croix porte les armes « parlantes » de la famille de Croix, une croix bleue sur fond d'argent. On y visite la Villa Cavrois, chef-d'œuvre moderniste de Robert Mallet-Stevens achevé en 1932.","marcq":"Marcq-en-Barœul partage avec Croix la croix bleue des seigneurs de Croix. C'est ici qu'est né le Carambar, en 1954, et son hippodrome de 1931 est le seul encore en activité dans le Nord.","wattrelos":"Wattrelos, ville frontière dont les habitants sont surnommés les « copés in deux » : son lion rayé rouge et blanc vient de l'abbaye Saint-Bavon de Gand, et elle reste la capitale de la bourle, un jeu de boules traditionnel.","lambersart":"Lambersart, au bord de la Deûle face à la Citadelle, porte un blason d'hermine à trois bandes rouges semées de coquilles d'or. Le prince de Soubise y ouvrit en 1787 le Colysée, un jardin de plaisirs dont le nom vit encore dans la Maison Folie du Colysée."};
const OFF={annoeullin:[56,405]};
const OP=k=>{const c=C[P[k][1]],o=OFF[P[k][1]];return [o[0]+(P[k][3]-c[2])*2222,o[1]-(P[k][2]-c[1])*3500]};
const cityBtns=()=>[['',T('Toute la métropole')]].concat(Object.keys(C).map(k=>[k,C[k][0]])).map(([k,n])=>`<button type="button" data-c="${k}" aria-pressed="${k===city}">${BL[k]||''}${esc(n)}</button>`).join('');
cb.innerHTML=cityBtns();
const fv=document.getElementById('fv');
fv.innerHTML='<option value="">'+T('Toute la métropole')+'</option>'+Object.keys(C).map(k=>`<option value="${k}">${esc(C[k][0])}</option>`).join('');
const fd=document.getElementById('fd');
const MONTHS=Array.from({length:12},(_,i)=>{const x=new Date(TODAY.getFullYear(),TODAY.getMonth()+1+i,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')});
fd.innerHTML=D.map(d=>`<option value="${d}">${esc(lab(d))}</option>`).join('')+'<optgroup label="'+esc(T('Plus loin dans l\'année'))+'">'+MONTHS.map(m=>`<option value="M:${m}">${esc(mlab(m))}</option>`).join('')+'</optgroup>';
fd.value=D[0];
// temps forts
let TF=window.ITA_G.TF;
function renderTF(){document.getElementById('tf').innerHTML=TF.filter(t=>!city||t[0]===city).map(t=>`<article data-ty="${TYG(t[1]+' '+t[2])}"><div class="cy">${esc(C[t[0]][0])}${t[4]?'<span class="tag">'+T('gratuit')+'</span>':''}</div><h3>${esc(t[1])}</h3><p>${esc(t[2])}</p><div class="wh">${esc(t[3])}</div></article>`).join('')||'<p>'+T('Pas de temps fort retenu pour cette ville dans ce numéro : voyez l\'agenda ci-dessous.')+'</p>'}
function mom(h){if(!h)return '';const x=+h.slice(0,2);return x<12?'m':x<18?'a':'s'}
const hf=h=>!h?'':LANG==='en'?(()=>{let [a,b]=h.split(':').map(Number);const pm=a>=12;a=a%12||12;return a+(b?':'+String(b).padStart(2,'0'):'')+(pm?' pm':' am')})():LANG==='nl'?h.replace(':','.')+' u':h.replace(':00',' h').replace(':',' h ');
const NQ=s=>String(s||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function kwHits(d,q,o){o=o||{};const w=q.split(/\s+/).filter(Boolean);const pn=k=>d.P[k]?d.P[k][0]:(d.C[k]?d.C[k][0]:k);const cy=k=>d.P[k]?d.P[k][1]:(d.C[k]?k:'');const cn=k=>{const c=cy(k);return d.C[c]?d.C[c][0]:''};const ok=s=>{const h=NQ(s);return w.every(x=>h.includes(x))};const td=D[0];
const ev=(d.E||[]).filter(e=>(e[9]||ND(e[0]))>=td&&(!o.v||cy(e[3])===o.v)&&(!o.t||e[7]===o.t)&&(!o.g||e[5])&&(!o.f||e[6])&&ok([e[2],T(e[2]),pn(e[3]),cn(e[3]),e[4]].join(' ')));
const ki=(d.K||[]).filter(k=>(!o.v||cy(k[1])===o.v)&&(!o.t||k[6]===o.t)&&(!o.g||k[4])&&(!o.f||k[5])&&ok([k[0],T(k[0]),pn(k[1]),cn(k[1])].join(' ')));
const xi=(d.X||[]).filter(x=>(!o.v||cy(x[1])===o.v)&&(!o.t||o.t==='expo')&&!o.g&&ok([x[0],T(x[0]),pn(x[1]),cn(x[1])].join(' ')));
return {ev,ki,xi,n:ev.length+ki.length+xi.length}}
function renderKW(q,v,t,g,f){const r=kwHits({E,K,X,P,C},q,{v,t,g,f});const qs=document.getElementById('fq').value.trim();const n=r.n;const cnm=k=>{const c=cityOf(k);return C[c]?C[c][0]:''};
document.getElementById('cnt').textContent=LANG==='en'?n+' result'+(n===1?'':'s')+' for “'+qs+'” in the coming months.':LANG==='nl'?n+' resulta'+(n===1?'at':'ten')+' voor „'+qs+'” in de komende maanden.':n+' résultat'+(n>1?'s':'')+' pour « '+qs+' » dans les mois qui viennent.';
let html=r.ev.sort((a,b)=>ND(a[0]).localeCompare(ND(b[0]))||(a[1]||'').localeCompare(b[1]||'')).slice(0,80).map(e=>`<li><b>${esc(lab(e[0]))}${e[9]?' → '+esc(lab(e[9])):''} · ${e[1]?esc(hf(e[1]))+' · ':''}${esc(e[2])}</b><div class="m">${esc(pname(e[3]))}${GO(e[3])}, ${esc(cnm(e[3]))}${e[4]?' · '+esc(e[4]):''}${dts(e[8])}</div></li>`).join('')
+r.xi.map(x=>`<li><b>${T('Exposition · ')}${esc(x[0])}</b><div class="m">${esc(pname(x[1]))}${GO(x[1])}, ${esc(cnm(x[1]))} · ${esc(x[2])}</div></li>`).join('')
+r.ki.map(k=>`<li><b>${T('En continu · ')}${esc(k[0])}</b><div class="m">${esc(pname(k[1]))}${GO(k[1])}, ${esc(cnm(k[1]))} · ${esc(k[2])}</div></li>`).join('');
if(!n){let oth=[];try{oth=Object.keys(DS).filter(m=>m!==metro&&DS[m]&&MT[m]).map(m=>[m,kwHits(LOC(m),q,{t,g,f}).n]).filter(x=>x[1])}catch(e){}
html+=oth.length?`<li><b>${T('Rien ici, mais ailleurs :')}</b><div class="m">${oth.map(([m,c])=>`<button type="button" class="kwo" data-m="${m}">${esc(T(MT[m][0]))} (${c})</button>`).join('')}</div></li>`:`<li><b>${T("Rien trouvé pour l'instant. Essayez un autre mot, ou écrivez-nous si un rendez-vous manque.")}</b></li>`}
document.getElementById('res').innerHTML=html}
function renderSearch(){const v=fv.value,d=fd.value,m=document.getElementById('fm').value,t=document.getElementById('ft').value,g=document.getElementById('fg').checked,f=document.getElementById('ff').checked,l=!!(document.getElementById('fl')||{}).checked;
const qq=NQ((document.getElementById('fq')||{}).value||'').trim();if(qq.length>=2){renderKW(qq,v,t,g,f);return}
const MM=d.startsWith('M:'),WE=d==='W',WKS=WE?WKD():[];const inM=e=>{const a=ND(e[0]),b=e[9]||a;return b>DEND&&a.slice(0,7)<=d.slice(2)&&b.slice(0,7)>=d.slice(2)};
const ev=E.filter(e=>(MM?inM(e):WE?WKS.includes(ND(e[0])):ND(e[0])===d)&&(!v||cityOf(e[3])===v)&&(!m||!e[1]||mom(e[1])===m)&&(!t||e[7]===t)&&(!g||e[5])&&(!f||e[6])&&(!l||NOL(e)));
const ki=K.filter(k=>(!v||cityOf(k[1])===v)&&(!t||k[6]===t)&&(!g||k[4])&&(!f||k[5])&&(!l||NOLK(k)));
document.getElementById('cnt').textContent=(LANG==='en'?ev.length+' event'+(ev.length===1?'':'s')+(MM?' that month':WE?' this weekend':' that day')+', and '+ki.length+' ongoing.':LANG==='nl'?ev.length+' afspra'+(ev.length===1?'ak':'ken')+(MM?' die maand':WE?' dit weekend':' die dag')+', en '+ki.length+' doorlopend.':ev.length+' rendez-vous '+(MM?'ce mois-là':WE?'ce week-end':'ce jour-là')+', et '+ki.length+' à voir en continu.');
document.getElementById('res').innerHTML=ev.sort((a,b)=>ND(a[0]).localeCompare(ND(b[0]))).map(e=>`<li data-ty="${e[7]}"><b>${MM||WE?esc(lab(e[0]))+(e[9]?' → '+esc(lab(e[9])):'')+' · ':''}${e[1]?esc(hf(e[1]))+' · ':''}${esc(e[2])}</b><div class="m">${esc(pname(e[3]))}${GO(e[3])}, ${esc(C[cityOf(e[3])][0])}${e[4]?' · '+esc(e[4]):''}${dts(e[8])}</div></li>`).join('')+ki.map(k=>`<li data-ty="${k[6]}"><b>${T('En continu · ')}${esc(k[0])}</b><div class="m">${esc(pname(k[1]))}${GO(k[1])}, ${esc(C[cityOf(k[1])][0])} · ${esc(k[2])}${dts(k[7])}</div></li>`).join('')}
function renderAgenda(){document.getElementById('cont').innerHTML='<h3>'+T('En ce moment')+'</h3><ul>'+K.filter(k=>!city||cityOf(k[1])===city).map(k=>`<li data-ty="${k[6]}"><span class="h">✦</span><span>${esc(k[0])} <span class="c">${esc(C[cityOf(k[1])][0])}</span><br><span class="v">${esc(pname(k[1]))}${GO(k[1])} · ${esc(k[2])}${k[3]?' · '+esc(k[3]):''}${dts(k[7])}</span></span></li>`).join('')+'</ul>';
const dayH=D.map(d=>{const ev=E.filter(e=>ND(e[0])===d&&(!city||cityOf(e[3])===city)).sort((a,b)=>(a[1]||'99').localeCompare(b[1]||'99'));let body;if(ev.length)body=ev.map(e=>`<li data-ty="${e[7]}"><span class="h">${esc(hf(e[1])||T('journée'))}</span><span>${esc(e[2])} <span class="c">${esc(C[cityOf(e[3])][0])}</span><br><span class="v">${esc(pname(e[3]))}${GO(e[3])}${e[4]?' · '+esc(e[4]):''}${dts(e[8])}</span></span></li>`).join('');else body=`<li><span class="h">—</span><span class="v">${d.slice(5)==='12-25'?N25:NEMPTY}</span></li>`;return `<h3>${esc(lab(d).replace(/^./,c=>c.toUpperCase()))}</h3><ul>${body}</ul>`});
const later=E.filter(e=>(e[9]||ND(e[0]))>DEND&&ND(e[0])>DEND&&(!city||cityOf(e[3])===city)).sort((a,b)=>ND(a[0]).localeCompare(ND(b[0]))||(a[1]||'99').localeCompare(b[1]||'99'));
const byM={};later.forEach(e=>{const m=ND(e[0]).slice(0,7);(byM[m]=byM[m]||[]).push(e)});
const yH=Object.keys(byM).sort().map(m=>`<details class="ymo"><summary>${esc(mlab(m))} <span class="ycnt">· ${byM[m].length} ${T(byM[m].length>1?'rendez-vous':'rendez-vous')}</span></summary><ul>${byM[m].map(e=>`<li data-ty="${e[7]}"><span class="h">${esc(sl(e[0]))}${e[9]?' → '+esc(sl(e[9])):''}</span><span>${e[1]?esc(hf(e[1]))+' · ':''}${esc(e[2])} <span class="c">${esc(C[cityOf(e[3])][0])}</span><br><span class="v">${esc(pname(e[3]))}${GO(e[3])}${e[4]?' · '+esc(e[4]):''}</span></span></li>`).join('')}</ul></details>`).join('');
document.getElementById('days').innerHTML=dayH.slice(0,7).join('')+(dayH.length>7?`<details class="dmore"><summary>${esc(T('Voir les jours suivants'))} (${esc(sl(D[7]))} → ${esc(sl(DEND))})</summary>${dayH.slice(7).join('')}</details>`:'')+(yH?`<h3 class="yhead">✦ ${esc(T('Plus loin dans l\'année'))}</h3><p class="v">${esc(T('Les grands rendez-vous déjà annoncés, mois par mois. Les autres s\'ajoutent au fil des jours.'))}</p>${yH}`:'')}
function renderEx(){document.getElementById('ex').innerHTML=X.filter(x=>!city||cityOf(x[1])===city).map(x=>`<div data-ty="${cityOf(x[1])}" data-tl="${esc(C[cityOf(x[1])][0])}"><b>${esc(x[0])}</b>${esc(pname(x[1]))}${GO(x[1])}, ${esc(C[cityOf(x[1])][0])}<div class="v">${esc(x[2])}${dts(x[3])}</div></div>`).join('')||'<p>'+T('Pas d\'exposition retenue pour cette ville.')+'</p>'}
function renderEat(){document.getElementById('eat').innerHTML=Object.keys(R).filter(k=>!city||k===city).map(k=>`<div><h3>${esc(C[k][0])}</h3>${R[k].map((r,ri)=>`<p><b>${esc(r[0])}</b> – ${esc(r[1])}. ${esc(r[2])}${GOR(k,ri)}</p>`).join('')}</div>`).join('')||'<p>'+T('Adresses à venir pour cette ville dans les prochains numéros.')+'</p>'}
// plan SVG
const svg=document.getElementById('map');let LA=[50.605,50.748],LO=[3.0,3.24],LBL={croix:[-44,6,'end']};const W=640,H=470;
const px=(la,lo)=>[(lo-LO[0])/(LO[1]-LO[0])*W,(LA[1]-la)/(LA[1]-LA[0])*H];
function renderMap(){let s='<rect x="0" y="0" width="640" height="470" rx="10" fill="none"/>';
s+=Object.keys(C).map(k=>{const [x,y]=OFF[k]||px(C[k][1],C[k][2]);const on=k===city;return `<g class="pt" data-c="${k}"><circle cx="${x}" cy="${y}" r="${on?34:28}" fill="${on?'rgba(233,196,106,.22)':'rgba(154,166,189,.12)'}" stroke="${on?'#e9c46a':'#9aa6bd'}" stroke-width="2"${OFF[k]?' stroke-dasharray="5 4"':''}/>${BL[k]?`<svg x="${x-9}" y="${y-11}" width="18" height="22" viewBox="0 0 40 48">${BLS[k]}</svg>`:''}${OFF[k]?`<text class="cn" x="${x}" y="${y+46}" text-anchor="middle" style="font-size:11px;opacity:.75">≈ 15 km ↙</text>`:''}<text class="cn" x="${LBL[k]?x+LBL[k][0]:x}" y="${LBL[k]?y+LBL[k][1]:y-38}" text-anchor="${LBL[k]?LBL[k][2]:'middle'}">${esc(C[k][0])}</text></g>`}).join('');
const used=new Set(E.filter(e=>ND(e[0])<=DEND&&(e[9]||ND(e[0]))>=D[0]).map(e=>e[3]).concat(K.map(k=>k[1]),X.map(x=>x[1])));
s+=[...used].filter(k=>P[k]&&P[k][2]).map(k=>{const [x,y]=OFF[P[k][1]]?OP(k):px(P[k][2],P[k][3]);return `<circle class="pt" data-p="${k}" cx="${x}" cy="${y}" r="6" fill="#e9c46a" stroke="#0b1d3a" stroke-width="1.5"><title>${esc(P[k][0])}</title></circle>`}).join('');
s+=Object.keys(R).flatMap(k=>R[k].map((r,i)=>{const [x,y]=px(r[3],r[4]);return `<circle class="pt" data-r="${k}|${i}" cx="${x}" cy="${y}" r="5" fill="#2e6fb7" stroke="#fff" stroke-width="1.2"><title>${esc(r[0])}</title></circle>`})).join('');
svg.innerHTML=s}
function pinPlace(k){const e=E.filter(x=>x[3]===k&&(x[9]||ND(x[0]))>=D[0]).sort((a,b)=>ND(a[0]).localeCompare(ND(b[0]))).slice(0,15),c=K.filter(x=>x[1]===k),x2=X.filter(x=>x[1]===k);
document.getElementById('pin').innerHTML=`<h3>${esc(P[k][0])}</h3><div class="v">${esc(C[P[k][1]][0])}</div><ul>${c.map(z=>`<li>${T('En continu : ')}${esc(z[0])} (${esc(z[2])})</li>`).join('')}${x2.map(z=>`<li>${T('Expo : ')}${esc(z[0])} (${esc(z[2])})</li>`).join('')}${e.map(z=>`<li>${esc(lab(z[0]))}${z[1]?T(' à ')+esc(hf(z[1])):''}${LANG==='fr'?' : ':': '}${esc(z[2])}</li>`).join('')}</ul>${PGO(k)}`}
function pinResto(v){const [k,i]=v.split('|'),r=R[k][+i];document.getElementById('pin').innerHTML=`<h3>${esc(r[0])}</h3><div class="v">${esc(r[1])}, ${esc(C[k][0])}</div><p>${esc(r[2])}</p>${PGOR(k,+i)}`}
function setCity(c){city=c;cb.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===c)));fv.value=c;renderAll()}
function renderIntro(){let el=document.getElementById('cintro');if(!el){el=document.createElement('div');el.id='cintro';cb.insertAdjacentElement('afterend',el)}const t=(metro==='lille'&&city&&CINTRO[city])?CINTRO[city]:'';el.style.cssText=t?'display:flex;gap:14px;align-items:center;margin:14px 0 6px;padding:12px 16px;border:1px solid rgba(233,196,106,.55);border-radius:14px;background:rgba(255,255,255,.06);font-size:15px;line-height:1.5':'display:none';el.innerHTML=t?'<svg viewBox="0 0 40 48" width="40" height="48" style="flex:none" aria-hidden="true">'+BLS[city]+'</svg><span>'+esc(T(t))+'</span>':''}
function renderHdr(){if(!DS[metro])return;const a=lab(D[0]),b=lab(DEND);dt.textContent=LANG==='en'?'From '+a+' to '+b+' day by day, then the whole year · updated 3 times a day':LANG==='nl'?'Van '+a+' tot '+b+' dag per dag, daarna het hele jaar · 3 keer per dag bijgewerkt':'Du '+a+' au '+b+' jour par jour, puis toute l\'année · mis à jour 3 fois par jour';agl.textContent=T('Les rendez-vous publics relevés jour par jour sur les 30 prochains jours, puis les grands rendez-vous de l\'année, mois par mois (hors cours réguliers et réunions politiques).')}
function renderAll(){NORM(E);renderHdr();renderIntro();renderTF();renderSearch();renderAgenda();renderEx();renderEat();renderMap()}
cb.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&DS[metro])setCity(b.dataset.c)});
const sub=document.getElementById('sub'),dt=document.getElementById('dt'),q1=document.getElementById('q1'),q2=document.getElementById('q2'),frl=document.getElementById('frl'),soon=document.getElementById('soon');
const ORIG=[sub.textContent,dt.textContent,q1.textContent,q2.textContent,frl.textContent];
const agl=document.getElementById('aglead'),fts=document.getElementById('ftsrc'),ftd=document.getElementById('ftdt'),ftn=document.getElementById('ftnote');
let N25='Noël : la plupart des lieux sont fermés ; le Village de Noël de Lille aussi.',NEMPTY='Pas de rendez-vous daté à ce jour : profitez des marchés, de la grande roue et des expositions.';
const DS={lille:{C,P,E,K,X,R,TF,LA:LA.slice(),LO:LO.slice(),txt:ORIG.slice(),lead:agl.textContent,src:fts.textContent,note:ftn.innerHTML,dt:true,n25:N25,nE:NEMPTY,lbl:LBL}};
const _LC={};const LOC=m=>!DS[m]?null:LANG==='fr'?DS[m]:(_LC[m]||(ADDTR(DS[m].E),_LC[m]=TD(DS[m])));
// ST : station de métro ou de tram la plus proche de chaque lieu (OpenStreetMap, 16/12/2026) : [nom, m=métro/t=tram, minutes à pied]
const ST=window.ITA_G.ST;
const STX=s=>s?` <span class="stn">${s[1]==='m'?'🚇':'🚋'} ${esc(s[0])} · ${s[2]} ${T('min à pied')}</span>`:'';
const STP=s=>s?`<p class="stn" style="margin-top:8px">${s[1]==='m'?'🚇 '+T('Métro'):'🚋 Tram'} ${esc(s[0])} · ${s[2]} ${T('min à pied')}</p>`:'';
const TOWNX={villeurbanne:'Villeurbanne',vaulx:'Vaulx-en-Velin',decines:'Décines-Charpieu',forest:'Forest',saintdenis:'Saint-Denis',defense:'Nanterre',schiltigheim:'Schiltigheim',illkirch:'Illkirch-Graffenstaden',saintherblain:'Saint-Herblain',reze:'Rezé',blagnac:'Blagnac',merignac:'Mérignac'};const CITYN={lyon:'Lyon',paris:'Paris',londres:'London',strasbourg:'Strasbourg',nantes:'Nantes',toulouse:'Toulouse',bordeaux:'Bordeaux'};
const townOf=c=>{const d=DS[metro];return metro==='lille'?d.C[c][0]:(TOWNX[c]||CITYN[metro]||'Bruxelles')};
const CTRY={lille:'France',lyon:'France',bruxelles:'Belgique',paris:'France',londres:'Royaume-Uni',strasbourg:'France',nantes:'France',toulouse:'France',bordeaux:'France'};
const gmap=q=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q)+'&travelmode=transit';
const GO=k=>{const d=DS[metro];if(!d||!d.P[k])return '';return STX(ST[metro]&&ST[metro].p[k])+` <a class="go" href="${gmap(d.P[k][0]+', '+townOf(d.P[k][1])+', '+CTRY[metro])}" target="_blank" rel="noopener">${T('↗ Y aller')}</a>`};
const GOR=(k,i)=>{const d=DS[metro];const r=d&&d.R[k]&&d.R[k][i];if(!r)return '';return STX(ST[metro]&&ST[metro].r[k+'|'+i])+` <a class="go" href="${gmap(r[0]+', '+r[1].replace(/\s*\(.*\)$/,'')+', '+townOf(k)+', '+CTRY[metro])}" target="_blank" rel="noopener">${T('↗ Y aller')}</a>`};
{const st=document.createElement('style');st.textContent='.mita a.go{color:inherit;font-weight:600;white-space:nowrap;text-decoration:underline;text-underline-offset:2px;margin-left:2px}.mita .stn{white-space:nowrap}.mita .gol{margin-top:10px}.mita .gol a{display:inline-block;padding:6px 12px;border-radius:16px;background:#e9c46a;color:#0b1d3a;font-weight:600;text-decoration:none}';document.querySelector('.mita').appendChild(st)}
const PGO=k=>{const d=DS[metro];if(!d||!d.P[k])return '';return STP(ST[metro]&&ST[metro].p[k])+`<p class="gol"><a href="${gmap(d.P[k][0]+', '+townOf(d.P[k][1])+', '+CTRY[metro])}" target="_blank" rel="noopener">${T('🚇 Itinéraire en transports en commun')}</a></p>`};
const PGOR=(k,i)=>{const d=DS[metro];const r=d&&d.R[k]&&d.R[k][i];if(!r)return '';return STP(ST[metro]&&ST[metro].r[k+'|'+i])+`<p class="gol"><a href="${gmap(r[0]+', '+r[1].replace(/\s*\(.*\)$/,'')+', '+townOf(k)+', '+CTRY[metro])}" target="_blank" rel="noopener">${T('🚇 Itinéraire en transports en commun')}</a></p>`};
// ===== Éditions Lyon et Bruxelles (n° 1, relevé du 16/12/2026) =====
Object.assign(DS,window.ITA_G.DS);





function setMetro(m){metro=m;try{localStorage.setItem('ita-metro',m)}catch(e){}mets.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
try{history.replaceState(null,'',location.pathname+(m==='lille'?(LANG!=='fr'?'?lang='+LANG:''):'?m='+m+(LANG!=='fr'?'&lang='+LANG:'')))}catch(e){}
const d=LOC(m);SECS.forEach(id=>document.getElementById(id).hidden=!d);soon.hidden=!!d;[q1,q2].forEach(x=>x.style.display=d?'':'none');
if(d){({C,P,E,K,X,R,TF,LA,LO}=d);LA=LA.slice();LO=LO.slice();[sub.textContent,dt.textContent,q1.textContent,q2.textContent,frl.textContent]=d.txt;agl.textContent=d.lead;fts.textContent=d.src;ftn.innerHTML=m==='lille'?d.note:d.note+' <a href="/mentions-legales">'+T('Mentions légales')+'</a>';ftd.style.display=d.dt?'':'none';N25=d.n25;NEMPTY=d.nE;LBL=d.lbl||{};
city='';cb.innerHTML=cityBtns();fv.innerHTML='<option value="">'+T('Toute la métropole')+'</option>'+Object.keys(C).map(k=>`<option value="${k}">${esc(C[k][0])}</option>`).join('');fv.value='';document.getElementById('pin').innerHTML='<h3>'+T('Choisissez un point')+'</h3><p>'+T('La fiche du lieu et ses rendez-vous s\'affichent ici.')+'</p>';renderAll();return}
const n=MT[m][0],vs=MT[m][1]||[];
sub.textContent=(LANG==='en'?'What\u2019s in the air \u2013 ':LANG==='nl'?'Wat er leeft \u2013 ':'L\u2019air du temps \u2013 ')+T(n);dt.textContent=T('Édition à venir');frl.textContent=m==='kortrijk'?T('Édition prévue en néerlandais et en français'):T('Édition prévue en français');
cb.innerHTML=vs.map(v=>`<button type="button" aria-pressed="false" disabled>${esc(v)}</button>`).join('');
document.getElementById('soonT').textContent=LANG==='en'?'No edition yet for '+T(n):LANG==='nl'?'Nog geen editie voor '+T(n):'Pas encore d\u2019édition pour '+(/^Métropole/.test(n)?'la '+n:m==='kortrijk'?'la région de Courtrai':n);
document.getElementById('soonP').textContent=vs.length?T('Les villes ci-dessus seront couvertes quand l\u2019édition ouvrira. Laissez votre e-mail pour être prévenu.'):T("Inscrivez-vous pour être prévenu de l’ouverture de cette édition.");
document.getElementById('wlok').hidden=true}
mets.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(MT[b.dataset.m]&&MT[b.dataset.m][2]){e.stopImmediatePropagation();PMG(b.dataset.m);return}setMetro(b.dataset.m)});
document.getElementById('wl').addEventListener('submit',e=>{e.preventDefault();PMG(metro)});
svg.addEventListener('click',e=>{const t=e.target.closest('[data-p],[data-r],[data-c]');if(!t)return;if(t.dataset.p)pinPlace(t.dataset.p);else if(t.dataset.r)pinResto(t.dataset.r);else setCity(t.dataset.c)});
// 17/12 : raccourcis « Ce soir / Demain / Ce week-end / Autour de moi » et filtre « Sans barrière de langue »
const QX={fr:{ce:'Ce soir',de:'Demain',we:'Ce week-end',am:'📍 Autour de moi',nol:'🌍 Sans barrière de langue',loc:'Recherche de votre position…',deny:'Position indisponible : autorisez la localisation pour ce site, ou choisissez une ville.',far:'Vous semblez loin de cette édition : choisissez celle de votre ville en haut de page.',near:(n,r)=>n+' rendez-vous à moins de '+r+' km dans les 7 prochains jours.',none:'Rien à moins de 5 km dans les 7 prochains jours.'},
en:{ce:'Tonight',de:'Tomorrow',we:'This weekend',am:'📍 Near me',nol:'🌍 No language needed',loc:'Finding your location…',deny:'Location unavailable: allow location for this site, or choose a town.',far:'You seem far from this edition: pick your city\u2019s edition at the top of the page.',near:(n,r)=>n+' event'+(n===1?'':'s')+' within '+r+' km in the next 7 days.',none:'Nothing within 5 km in the next 7 days.'},
nl:{ce:'Vanavond',de:'Morgen',we:'Dit weekend',am:'📍 In de buurt',nol:'🌍 Geen taalkennis nodig',loc:'Uw locatie wordt gezocht…',deny:'Locatie niet beschikbaar: sta locatie toe voor deze site, of kies een stad.',far:'U lijkt ver van deze editie: kies bovenaan de editie van uw stad.',near:(n,r)=>n+' afspra'+(n===1?'ak':'ken')+' binnen '+r+' km in de komende 7 dagen.',none:'Niets binnen 5 km in de komende 7 dagen.'}};
const QXL=QX[LANG]||QX.fr;
const NLR=/concert|orchestr|r[ée]cital|jazz|op[ée]ra|ballet|danse|dance|cirque|circus|musique|music|\bDJ\b|festival|ch(œ|oe)ur|chorale|philharm|symphon|piano|quatuor|[ée]lectro|rock|gospel|carol|feu d'artifice|firework|illumination|lumi[eè]re|parade|d[ée]fil[ée]|march[ée]|braderie|patin|match|marathon|course|exposition|exhibition|mus[ée]e|museum|salon|foire|fair/i;
const THR=/cont[ée]e|enqu[êe]te|investigation|storytell|\btale\b|sprookje|\bvisite|\btour of|\btour\b(?! de France)|rondleiding|story time|treasure hunt|\btalk\b|\bplay\b|reading|verteltocht|vertel|zoektocht|onderzoek|lezing|toneel|voorlezen|jeu de piste|escape|quiz|th[ée][aâ]tre|theatre|conf[ée]rence|lecture|\bconte|stand-up|seul en sc[èe]ne|humour|comedy|d[ée]bat|ciné-débat|rencontre|atelier d'[ée]criture|club de lecture|visite guid[ée]e|guided tour/i;
const NOL=e=>{const x=(e[2]||'')+' '+(e[10]||'');return !THR.test(x)&&(['expo','sport','fete'].includes(e[7])||NLR.test(x))};
const NOLK=k=>{const x=k[0]||'';return !THR.test(x)&&(['expo','sport','fete'].includes(k[6])||NLR.test(x))};
const WKD=()=>{const x=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()),w=x.getDay();if(w===0)return [ISO(x)];const s=new Date(x);s.setDate(x.getDate()+(6-w));const u=new Date(s);u.setDate(s.getDate()+1);return [ISO(s),ISO(u)]};
{const o=document.createElement('option');o.value='W';o.textContent=QXL.we;fd.insertBefore(o,fd.firstChild);fd.value=D[0];}
{const l=document.getElementById('fll');if(l)l.textContent=QXL.nol;}
function nearMe(){const msg=document.getElementById('qkm');if(!navigator.geolocation){msg.textContent=QXL.deny;return}msg.textContent=QXL.loc;
navigator.geolocation.getCurrentPosition(p=>{const la=p.coords.latitude,lo=p.coords.longitude;
const dist=k=>{const q=P[k];if(!q||typeof q[2]!=='number')return 1e9;const t=Math.PI/180,x=(q[3]-lo)*t*Math.cos((q[2]+la)/2*t),y=(q[2]-la)*t;return Math.sqrt(x*x+y*y)*6371};
const days=D.slice(0,7);const ev=E.filter(e=>days.includes(ND(e[0]))).map(e=>[e,dist(e[3])]);const mn=ev.reduce((a,x)=>Math.min(a,x[1]),1e9);
const cnt=document.getElementById('cnt'),res=document.getElementById('res');
if(mn>30){msg.textContent=QXL.far;cnt.textContent='';res.innerHTML='';return}
let r=2,sel=ev.filter(x=>x[1]<=r);if(sel.length<5){r=5;sel=ev.filter(x=>x[1]<=r)}
msg.textContent='';sel.sort((a,b)=>ND(a[0][0]).localeCompare(ND(b[0][0]))||(a[0][1]||'99').localeCompare(b[0][1]||'99')||a[1]-b[1]);
const fmd=x=>x<1?(Math.max(1,Math.round(x*20))*50)+' m':(Math.round(x*10)/10).toString().replace('.',LANG==='en'?'.':',')+' km';
cnt.textContent=sel.length?QXL.near(sel.length,r):QXL.none;
res.innerHTML=sel.slice(0,40).map(([e,d])=>'<li><b>'+esc(lab(e[0]))+' · '+(e[1]?esc(hf(e[1]))+' · ':'')+esc(e[2])+'</b><div class="m">📍 '+fmd(d)+' · '+esc(pname(e[3]))+GO(e[3])+(e[4]?' · '+esc(e[4]):'')+'</div></li>').join('');
cnt.scrollIntoView({block:'center',behavior:'smooth'})},()=>{msg.textContent=QXL.deny},{enableHighAccuracy:false,timeout:12000,maximumAge:300000})}
{const qk=document.getElementById('qk');if(qk){qk.innerHTML=['ce','de','we','am'].map(k=>'<button type="button" data-q="'+k+'">'+esc(QXL[k])+'</button>').join('');
qk.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset.q;qk.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('qkm').textContent='';const fq=document.getElementById('fq');if(fq)fq.value='';
if(q==='am'){nearMe();return}
fd.value=q==='ce'?D[0]:q==='de'?D[1]:'W';document.getElementById('fm').value=q==='ce'?'s':'';renderSearch();document.getElementById('cnt').scrollIntoView({block:'center',behavior:'smooth'})});
['fd','fm','ft','fg','ff','fl','fv'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('change',()=>qk.querySelectorAll('button').forEach(x=>x.classList.remove('on')))});}}
['fv','fd','fm','ft','fg','ff','fl'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{if(id==='fv'){setCity(fv.value)}else renderSearch()}));
document.getElementById('fq').addEventListener('input',renderSearch);document.getElementById('res').addEventListener('click',e=>{const b=e.target.closest('.kwo');if(b){setMetro(b.dataset.m);document.getElementById('recherche').scrollIntoView()}});
renderAll();
// ===== Accueil personnalisé : questionnaire + notifications =====
const TX={
fr:{skip:'Passer',next:'Suivant',back:'Retour',done:'Voir mon guide',step:'Étape',
w1:'Bienvenue dans Metropole<i>InTheAir</i>',w2:'L’air du temps de votre ville, chaque jour. Quatre questions, vingt secondes, et le guide se règle sur vous.',lang:'Votre langue',start:'C’est parti',
q1:'Vous êtes…',q1o:[['local','🏠','D’ici','J’habite ou je travaille dans la métropole'],['passage','🧳','De passage','Je suis là pour quelques jours'],['sejour','🗓','Je prépare un séjour','Je viens bientôt']],from:'Arrivée',to:'Départ',
q2:'Vous sortez plutôt…',q2o:[['famille','👨‍👩‍👧','En famille'],['amis','🎉','Entre amis'],['couple','💛','En couple'],['seul','🚶','Seul']],
q3:'Qu’est-ce qui vous fait envie ?',q3s:'Plusieurs choix possibles.',q3o:[['expo','🖼','Culture et expos'],['spec','🎵','Concerts et spectacles'],['fete','🎄','Fêtes et marchés'],['atel','✂️','Ateliers et rencontres'],['cine','🎬','Cinéma'],['sport','⚽','Sport'],['eat','🍽','Bonnes tables']],
q4:'Et votre budget ?',q4o:[['free','🎁','Surtout gratuit'],['any','✨','Peu importe']],
p1:'On vous prévient des bons plans qui vous ressemblent ?',p2:'Deux messages par semaine au maximum, jamais la nuit. Vous pouvez arrêter à tout moment dans « Mes envies ».',pex:'Exemple de message que vous recevriez :',pyes:'Oui, prévenez-moi',pno:'Pas maintenant',
demo:'Vos réponses restent sur cet appareil, rien n’est envoyé.',guideNote:'Le guide de ce numéro est en français.'},
en:{skip:'Skip',next:'Next',back:'Back',done:'See my guide',step:'Step',
w1:'Welcome to Metropole<i>InTheAir</i>',w2:'What’s on in your city, every day. Four questions, twenty seconds, and the guide tunes itself to you.',lang:'Your language',start:'Let’s go',
q1:'You are…',q1o:[['local','🏠','Local','I live or work in the area'],['passage','🧳','Visiting','I’m here for a few days'],['sejour','🗓','Planning a trip','I’m coming soon']],from:'Arrival',to:'Departure',
q2:'You usually go out…',q2o:[['famille','👨‍👩‍👧','With family'],['amis','🎉','With friends'],['couple','💛','As a couple'],['seul','🚶','On my own']],
q3:'What are you in the mood for?',q3s:'Pick as many as you like.',q3o:[['expo','🖼','Culture and exhibitions'],['spec','🎵','Concerts and shows'],['fete','🎄','Festivals and markets'],['atel','✂️','Workshops and talks'],['cine','🎬','Cinema'],['sport','⚽','Sport'],['eat','🍽','Good food']],
q4:'And your budget?',q4o:[['free','🎁','Mostly free'],['any','✨','Doesn’t matter']],
p1:'Shall we tell you about tips that suit you?',p2:'Two messages a week at most, never at night. Stop any time in “My interests”.',pex:'A message you might get:',pyes:'Yes, keep me posted',pno:'Not now',
demo:'Your answers stay on this device, nothing is sent.',guideNote:'This issue’s guide is in French; the English edition is planned.'},
nl:{skip:'Overslaan',next:'Volgende',back:'Terug',done:'Naar mijn gids',step:'Stap',
w1:'Welkom bij Metropole<i>InTheAir</i>',w2:'Wat er te doen is in uw stad, elke dag. Vier vragen, twintig seconden, en de gids past zich aan u aan.',lang:'Uw taal',start:'Starten',
q1:'U bent…',q1o:[['local','🏠','Van hier','Ik woon of werk in de regio'],['passage','🧳','Op bezoek','Ik ben hier een paar dagen'],['sejour','🗓','Ik plan een reis','Ik kom binnenkort']],from:'Aankomst',to:'Vertrek',
q2:'U gaat meestal uit…',q2o:[['famille','👨‍👩‍👧','Met het gezin'],['amis','🎉','Met vrienden'],['couple','💛','Met z’n tweeën'],['seul','🚶','Alleen']],
q3:'Waar hebt u zin in?',q3s:'Meerdere keuzes mogelijk.',q3o:[['expo','🖼','Cultuur en tentoonstellingen'],['spec','🎵','Concerten en voorstellingen'],['fete','🎄','Feesten en markten'],['atel','✂️','Workshops en ontmoetingen'],['cine','🎬','Film'],['sport','⚽','Sport'],['eat','🍽','Lekker eten']],
q4:'En uw budget?',q4o:[['free','🎁','Vooral gratis'],['any','✨','Maakt niet uit']],
p1:'Zullen we u tips sturen die bij u passen?',p2:'Hoogstens twee berichten per week, nooit ’s nachts. U kunt altijd stoppen via “Mijn interesses”.',pex:'Een bericht dat u zou kunnen krijgen:',pyes:'Ja, hou me op de hoogte',pno:'Nu niet',
demo:'Uw antwoorden blijven op dit toestel, er wordt niets verstuurd.',guideNote:'De gids van dit nummer is in het Frans; de Nederlandstalige editie (RijselInTheAir) is gepland.'}};
function sl(d){const [y,m,j,x]=PD(d);return LANG==='en'?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][x.getDay()]+' '+j+' '+MOIS.en[m-1].slice(0,3):LANG==='nl'?['zo','ma','di','wo','do','vr','za'][x.getDay()]+' '+j+' '+MOIS.nl[m-1].slice(0,3):['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'][x.getDay()]+' '+j+' '+['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][m-1]};
const LG=[['fr','Français'],['en','English'],['nl','Nederlands']];
const ob=document.getElementById('ob'),obC=document.getElementById('obC'),toast=document.getElementById('toast'),pv=document.getElementById('pour-vous');
let prof=null;try{prof=JSON.parse(localStorage.getItem('mita-profil')||'null')}catch(e){}
let st=0,dr={},lastFocus=null;
const QL=new URLSearchParams(location.search).get('lang');const navLang=(QL||navigator.language||'fr').slice(0,2);
const OPLAB=(k,v)=>{const T=TX[LANG]||TX.fr;const o=T[k].find(x=>x[0]===v);return o?o[2]:''};
function save(){try{localStorage.setItem('mita-profil',JSON.stringify(prof))}catch(e){}}
// --- choix des idées selon le profil
function windowDays(p){const i=Math.max(0,D.indexOf(fd.value));
if(p.who==='passage')return D.slice(i,i+3);
if(p.who==='sejour'){const a=D.indexOf(p.from),b=D.indexOf(p.to);if(a>=0&&b>=a)return D.slice(a,b+1)}
return D.slice(i,i+7)}
function score(t,free,fam,p){let s=0;if(p.likes.includes(t))s+=3;
if(p.with==='famille')s+=fam?2:-3;
if(p.budget==='free')s+=free?2:-2;
if(p.with==='amis'&&(t==='spec'||t==='fete'))s+=1;
if(p.with==='couple'&&(t==='spec'||t==='expo'||t==='cine'))s+=1;
return s}
function why(t,free,fam,p){const r=[];const L=(TX[LANG]||TX.fr).q3o.find(x=>x[0]===t);if(p.likes.includes(t)&&L)r.push(L[2].toLowerCase());if(p.with==='famille'&&fam)r.push(T('en famille'));if(p.budget==='free'&&free)r.push(T('gratuit'));return r.length?T('Pour vous : ')+r.join(', '):''}
function pick(p){const days=windowDays(p);
const ev=E.filter(e=>days.includes(e[0])&&(!city||cityOf(e[3])===city)).map(e=>({e,s:score(e[7],e[5],e[6],p)})).filter(x=>x.s>=3).sort((a,b)=>b.s-a.s||D.indexOf(a.e[0])-D.indexOf(b.e[0])||(a.e[1]||'99').localeCompare(b.e[1]||'99')).slice(0,8)
.sort((a,b)=>D.indexOf(a.e[0])-D.indexOf(b.e[0])||(a.e[1]||'99').localeCompare(b.e[1]||'99'));
const ki=K.filter(k=>!city||cityOf(k[1])===city).map(k=>({k,s:score(k[6],k[4],k[5],p)})).filter(x=>x.s>=3).sort((a,b)=>b.s-a.s).slice(0,3);
return {days,ev,ki}}
const shortT=s=>s.length>70?s.slice(0,68).replace(/\s\S*$/,'')+'…':s;
function pushes(p,r){const out=[];const n=r.ev.length+r.ki.length;const fl=(p.budget==='free'?' gratuites':'')+(p.with==='famille'?' en famille':'');
const top=r.ev[0]?r.ev[0].e:null,topK=r.ki[0]?r.ki[0].k:null;
const where=city?C[city][0]:'la métropole';
if(p.who==='local'){const we=r.ev.filter(x=>x.e[0]==='19'||x.e[0]==='20');const t=we[0]?we[0].e:top;
out.push(['jeudi 17 h 30',`Votre week-end à ${where} : ${Math.max(n,1)} idées${fl}${t?`, dont « ${shortT(t[2])} »`:''}.`]);
if(topK)out.push(['lundi 18 h',`Cette semaine : « ${shortT(topK[0])} », ${pname(topK[1])}.`])}
else if(p.who==='passage'){const ev=r.ev.find(x=>mom(x.e[1])==='s')||r.ev[0];
out.push(['aujourd’hui 16 h',ev?`Ce ${mom(ev.e[1])==='s'?'soir':'jour-là'} près de vous : « ${shortT(ev.e[2])} », ${pname(ev.e[3])}${ev.e[1]?', '+hf(ev.e[1]):''}.`:`Bienvenue à ${where} ! Ouvrez l’appli : vos idées du jour sont prêtes.`]);
if(topK)out.push(['demain 10 h',`À ne pas manquer pendant votre séjour : « ${shortT(topK[0])} ».`])}
else{out.push(['2 jours avant votre arrivée',`Votre séjour du ${+p.from} au ${+p.to} décembre : ${Math.max(n,1)} rendez-vous pour vous${top?`, dont « ${shortT(top[2])} »`:''}.`]);
out.push(['le jour J, 9 h','Bienvenue ! Votre programme du jour est prêt dans l’appli.'])}
return out}
const NT=(t,x)=>`<div class="nt"><div class="ic" aria-hidden="true">Ai</div><div><div class="tt">MetropoleInTheAir · ${esc(t)}</div><div class="tx">${esc(x)}</div></div></div>`;
function renderPV(){if(!prof||!DS[metro]){pv.hidden=true;return}pv.hidden=false;
const r=pick(prof);
const desc=[OPLAB('q1o',prof.who).toLowerCase(),OPLAB('q2o',prof.with).toLowerCase(),prof.likes.map(l=>OPLAB('q3o',l).toLowerCase()).join(', '),prof.budget==='free'?T('surtout gratuit'):''].filter(Boolean).join(', ');
const per=prof.who==='sejour'?(LANG==='en'?`from ${+r.days[0]} to ${+r.days[r.days.length-1]} December`:LANG==='nl'?`van ${+r.days[0]} tot ${+r.days[r.days.length-1]} december`:`du ${+r.days[0]} au ${+r.days[r.days.length-1]} décembre`):prof.who==='passage'?T('pour les trois prochains jours'):T('pour les sept prochains jours');
let h=`<h2><span>✦</span> ${T('Pour vous')}</h2><div class="who">${T('Vos envies : ')}<b>${esc(desc)}</b>. ${T('Voici nos idées ')}${esc(per)}${city?(LANG==='en'?', in ':LANG==='nl'?', in ':', à ')+esc(C[city][0]):T(', dans toute la métropole')}.<br><button type="button" class="prefb" style="margin:8px 0 0 0;min-height:36px;padding:4px 12px;font-size:13px" data-pref>${T('Modifier mes envies')}</button></div>`;
if(r.ev.length||r.ki.length){h+='<ul class="ideas">'+r.ev.map(x=>`<li data-ty="${x.e[7]}"><div class="d">${esc(lab(x.e[0]))}${x.e[1]?' · '+esc(hf(x.e[1])):''}</div><b>${esc(x.e[2])}</b><div class="m">${esc(pname(x.e[3]))}${GO(x.e[3])}, ${esc(C[cityOf(x.e[3])][0])}${x.e[4]?' · '+esc(x.e[4]):''}${dts(x.e[8])}</div><div class="why">${esc(why(x.e[7],x.e[5],x.e[6],prof))}</div></li>`).join('')+r.ki.map(x=>`<li data-ty="${x.k[6]}"><div class="d">${T('En continu')}</div><b>${esc(x.k[0])}</b><div class="m">${esc(pname(x.k[1]))}${GO(x.k[1])}, ${esc(C[cityOf(x.k[1])][0])} · ${esc(x.k[2])}</div><div class="why">${esc(why(x.k[6],x.k[4],x.k[5],prof))}</div></li>`).join('')+'</ul>'}
else h+='<p>'+T('Rien qui corresponde exactement à vos envies sur cette période et dans cette ville. Élargissez à toute la métropole ou ajoutez une envie.')+'</p>';
if(prof.likes.includes('eat')){const ks=Object.keys(R).filter(k=>!city||k===city);const rs=ks.flatMap(k=>R[k].slice(0,2).map(x=>[k,x])).slice(0,3);if(rs.length)h+='<h3>'+T('🍽 Où manger')+'</h3><ul class="ideas">'+rs.map(([k,x])=>`<li><div class="d">${esc(C[k][0])}</div><b>${esc(x[0])}</b><div class="m">${esc(x[1])}</div></li>`).join('')+'</ul>'}
if(metro==='lille'&&city==='roubaix')h+='<p class="off"><a href="/abonnement-roubaixintheair">'+T('📬 Recevoir RoubaixInTheAir chaque lundi par e-mail')+'</a></p>';
if(0)h+=prof.push?'<div class="push">'+pushes(prof,r).map(p=>NT(p[0],p[1])).join('')+'</div><p class="off">Au maximum deux messages par semaine, jamais entre 21 h et 9 h. Désactivables dans « Mes envies ».</p>':'<p class="off">Notifications désactivées. Vous pouvez les activer dans « Mes envies ».</p>';
pv.innerHTML='<div class="pv">'+h+'</div>'}
pv.addEventListener('click',e=>{if(e.target.closest('[data-pref]'))openOB(1)});
// --- le questionnaire
function opt(v,e,t,s,on){return `<button type="button" class="opt" data-v="${v}" aria-pressed="${on}"><span class="e" aria-hidden="true">${e}</span><span>${esc(t)}${s?`<small>${esc(s)}</small>`:''}</span></button>`}
function draw(){const L=TX[dr.lang]||TX.fr;const dots='<div class="dots" aria-hidden="true">'+[1,2,3,4].map(i=>`<i class="${i===st?'on':''}"></i>`).join('')+'</div>';
const bar=st?`<div class="bar">${dots}<span>${L.step} ${st}/4</span><button type="button" class="skip" data-a="skip">${L.skip}</button></div>`:`<div class="bar"><span></span><button type="button" class="skip" data-a="skip">${L.skip}</button></div>`;
let b='',ok=true;
if(st===0){b=`<h2 id="obT">${L.w1}</h2><p>${esc(L.w2)}</p><div style="font-size:14px;opacity:.85">${esc(L.lang)}</div><div class="langs" data-k="lang">${LG.map(([k,n])=>opt(k,'',n,'',dr.lang===k).replace('<span class="e" aria-hidden="true"></span>','')).join('')}</div>`}
else if(st===1){b=`<h2 id="obT">${esc(L.q1)}</h2><div class="opts" data-k="who">${L.q1o.map(o=>opt(o[0],o[1],o[2],o[3],dr.who===o[0])).join('')}</div>`;
if(dr.who==='sejour')b+=`<div class="dates"><label>${esc(L.from)}<select data-d="from">${D.map(d=>`<option value="${d}"${dr.from===d?' selected':''}>${esc(sl(d))}</option>`).join('')}</select></label><label>${esc(L.to)}<select data-d="to">${D.map(d=>`<option value="${d}"${dr.to===d?' selected':''}>${esc(sl(d))}</option>`).join('')}</select></label></div>`;ok=!!dr.who}
else if(st===2){b=`<h2 id="obT">${esc(L.q2)}</h2><div class="opts two" data-k="with">${L.q2o.map(o=>opt(o[0],o[1],o[2],'',dr.with===o[0])).join('')}</div>`;ok=!!dr.with}
else if(st===3){b=`<h2 id="obT">${esc(L.q3)}</h2><p>${esc(L.q3s)}</p><div class="opts two" data-k="likes" data-multi="1">${L.q3o.map(o=>opt(o[0],o[1],o[2],'',dr.likes.includes(o[0]))).join('')}</div>`;ok=dr.likes.length>0}
else if(st===4){b=`<h2 id="obT">${esc(L.q4)}</h2><div class="opts two" data-k="budget">${L.q4o.map(o=>opt(o[0],o[1],o[2],'',dr.budget===o[0])).join('')}</div>`;ok=!!dr.budget}
else if(st===5){const p=Object.assign({},dr,{push:true});const ex=pushes(p,pick(p))[0];
b=`<h2 id="obT">${esc(L.p1)}</h2><p>${esc(L.p2)}</p><div style="font-size:13px;opacity:.8">${esc(L.pex)}</div><div class="phone"><div class="ic" aria-hidden="true">Ai</div><div><div class="tt">MetropoleInTheAir · ${esc(ex[0])}</div><div class="tx">${esc(ex[1])}</div></div></div>
<div class="opts"><button type="button" class="go" style="margin:0" data-a="yes">${esc(L.pyes)}</button><button type="button" class="back" data-a="no">${esc(L.pno)}</button></div>`}
let nav='';if(st<5)nav=`<div class="nav">${st?`<button type="button" class="back" data-a="prev">${L.back}</button>`:''}<button type="button" class="go" data-a="next"${ok?'':' disabled'}>${st===0?L.start:(st===4?L.done:L.next)}</button></div>`;
else nav=`<div class="nav"><button type="button" class="back" data-a="prev">${L.back}</button></div>`;
obC.innerHTML=bar+b+nav+`<div class="demo">${esc(L.demo)}</div>`;
document.documentElement.lang=dr.lang||'fr';
const f=obC.querySelector('h2');f.tabIndex=-1;f.focus({preventScroll:true})}
function openOB(s){toast.classList.remove('on');lastFocus=document.activeElement;dr=prof?JSON.parse(JSON.stringify(prof)):{lang:LANG,likes:[],from:D[1],to:D[3]};if(!dr.likes)dr.likes=[];dr.lang=LANG;st=s||0;ob.hidden=false;document.body.style.overflow='hidden';draw()}
function closeOB(){ob.hidden=true;document.body.style.overflow='';document.documentElement.lang=LANG;(lastFocus&&lastFocus.focus)?lastFocus.focus():0}
function finish(push){prof=Object.assign({},dr,{push});save();if(prof.lang&&prof.lang!==LANG){try{localStorage.setItem('ita-lang',prof.lang)}catch(e){}const u=new URLSearchParams();u.set('lang',prof.lang);if(metro!=='lille')u.set('m',metro);if(city)u.set('c',city);location.href=location.pathname+'?'+u.toString();return}closeOB();renderPV();
document.getElementById('pour-vous').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
if(push){const r=pick(prof);const p=pushes(prof,r)[0];setTimeout(()=>{toast.innerHTML=`<div class="nt"><div class="ic" aria-hidden="true">Ai</div><div><div class="tt">MetropoleInTheAir · ${esc(p[0])}</div><div class="tx">${esc(p[1])}</div></div><button type="button" data-x>${T('Fermer')}</button></div>`;toast.classList.add('on');setTimeout(()=>toast.classList.remove('on'),9000)},1800)}}
toast.addEventListener('click',e=>{if(e.target.closest('[data-x]'))toast.classList.remove('on')});
obC.addEventListener('change',e=>{const s=e.target.closest('[data-d]');if(s){dr[s.dataset.d]=s.value;if(D.indexOf(dr.to)<D.indexOf(dr.from))dr.to=dr.from;draw()}});
obC.addEventListener('click',e=>{const a=e.target.closest('[data-a]');const o=e.target.closest('.opt');
if(o&&!a){const g=o.parentElement,k=g.dataset.k,v=o.dataset.v;
if(g.dataset.multi){const i=dr.likes.indexOf(v);i<0?dr.likes.push(v):dr.likes.splice(i,1);draw();const nb=obC.querySelector(`.opt[data-v="${v}"]`);nb&&nb.focus();return}
dr[k]=v;if(k==='lang'||(k==='who'&&v==='sejour')){draw();const nb=obC.querySelector(`.opt[data-v="${v}"]`);nb&&nb.focus();return}
if(st>=4){finish(false);return}st++;draw();return}
if(!a)return;const x=a.dataset.a;
if(x==='skip'){if(!prof)try{localStorage.setItem('mita-vu','1')}catch(e){};if(dr.lang&&dr.lang!==LANG){try{localStorage.setItem('ita-lang',dr.lang)}catch(e){}const u=new URLSearchParams();u.set('lang',dr.lang);if(metro!=='lille')u.set('m',metro);location.href=location.pathname+'?'+u.toString();return}closeOB()}
else if(x==='next'){if(st>=4){finish(false);return}st++;draw()}else if(x==='prev'){st--;draw()}
else if(x==='yes')finish(true);else if(x==='no')finish(false)});
ob.addEventListener('keydown',e=>{if(e.key==='Escape'){closeOB();return}
if(e.key==='Tab'){const f=[...obC.querySelectorAll('button:not([disabled]),select')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.getElementById('prefb').addEventListener('click',()=>openOB(prof?1:0));
// rafraîchir « Pour vous » quand la ville ou la métropole change
const _ra=renderAll;renderAll=function(){_ra();renderPV()};
mets.addEventListener('click',()=>renderPV());
renderPV();
{const h=location.hostname,qc=new URLSearchParams(location.search).get('c'),qm=(new URLSearchParams(location.search).get('m')||location.hash.slice(1)||((h.match(/strasbourg|nantes|toulouse|bordeaux/)||[])[0]||(h.includes('lyon')?'lyon':h.includes('paris')?'paris':h.includes('london')||h.includes('londres')?'londres':h.includes('bruxelles')||h.includes('brussel')?'bruxelles':''))).toLowerCase();if(qm&&MT[qm]&&MT[qm][2])setTimeout(()=>PMG(qm),700);else if(qm&&qm!=='lille'&&MT[qm])setMetro(qm);else if(LANG!=='fr')setMetro('lille');if(qc&&C[qc])setCity(qc)}
{const FL={fr:['Français','<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#0055a4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ef4135"/></svg>'],en:['English','<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="lgGb"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#lgGb)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>'],nl:['Nederlands','<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#21468b"/><rect width="3" height="1.333" fill="#fff"/><rect width="3" height=".667" fill="#ae1c28"/></svg>']};
const w=document.querySelector('.mita .top .w');if(w){const st=document.createElement('style');st.textContent='.mita .lgsw{float:right;position:relative;z-index:2;display:flex;gap:8px;margin:0 0 8px 12px}.mita .lgsw a{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;min-height:32px;border:1px solid rgba(245,236,214,.45);border-radius:16px;color:#f5ecd6;font-size:13px;text-decoration:none}.mita .lgsw a:hover{border-color:#e9c46a;color:#e9c46a}.mita .lgsw svg{width:20px;height:13px;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.35)}';w.appendChild(st);const d=document.createElement('div');d.className='lgsw';d.innerHTML=Object.keys(FL).filter(k=>k!==LANG).map(k=>`<a href="?lang=${k}" data-lg="${k}" lang="${k}" hreflang="${k}">${FL[k][1]}<span>${FL[k][0]}</span></a>`).join('');w.insertBefore(d,w.firstChild);d.addEventListener('click',e=>{const a=e.target.closest('a[data-lg]');if(!a)return;e.preventDefault();try{localStorage.setItem('ita-lang',a.dataset.lg)}catch(x){}const u=new URLSearchParams();u.set('lang',a.dataset.lg);if(metro!=='lille')u.set('m',metro);if(city)u.set('c',city);location.href=location.pathname+'?'+u})}}
let seen=false;try{seen=!!localStorage.getItem('mita-vu')}catch(e){}
if((!prof&&!seen)||(QL&&!prof))setTimeout(()=>openOB(0),500);
/* TYZ:START — compteurs par type au-dessus des listes (Temps forts, Pour vous, Je cherche une sortie) ; listes repliées sur téléphone */
function TYG(s){const h=NQ(s);return /cin[eé]ma|\bfilm|projection/.test(h)?'cine':/\bsport|match|course|marathon|tournoi|trail|patin/.test(h)?'sport':/march[eé]|f[eê]te|festival|no[eë]l|braderie|carnaval|illumination|village|lumi[eè]re/.test(h)?'fete':/expo|mus[eé]e|visite|patrimoine|galerie/.test(h)?'expo':/atelier|conf[eé]rence|rencontre|lecture|stage/.test(h)?'atel':'spec'}
(function(){
const ICO={spec:'🎭',expo:'🖼',atel:'🎨',cine:'🎬',sport:'⚽',fete:'🎉'};
const FB={spec:'Spectacles et concerts',expo:'Expos et visites',atel:'Ateliers et rencontres',cine:'Cinéma',sport:'Sport',fete:'Fêtes et marchés'};
const ALL={fr:'Tout',en:'All',nl:'Alles'}[LANG]||'Tout';
const HID={fr:'Touchez un bouton pour afficher la liste',en:'Tap a button to show the list',nl:'Tik op een knop om de lijst te zien'}[LANG]||'';
const MOB=()=>window.matchMedia('(max-width:700px)').matches;
const SH={fr:{spec:'Spectacles',expo:'Expos',atel:'Ateliers',cine:'Cinéma',sport:'Sport',fete:'Fêtes et marchés'},en:{spec:'Shows',expo:'Exhibitions',atel:'Workshops',cine:'Cinema',sport:'Sport',fete:'Festive'},nl:{spec:'Voorstellingen',expo:"Expo's",atel:'Workshops',cine:'Film',sport:'Sport',fete:'Feesten'}};
const lab=t=>(SH[LANG]||SH.fr)[t]||T(FB[t]||t);
let busy=false;
function TYZ(list,sel){if(!list)return;let bar=list.previousElementSibling;if(!bar||!bar.classList.contains('tyz'))bar=null;
 const it=[...list.children].filter(x=>x.matches(sel));
 if(it.length<5||it.some(x=>!x.dataset.ty)){if(bar)bar.remove();list.style.display='';it.forEach(x=>x.style.display='');return}
 const n={},tl={};it.forEach(x=>{n[x.dataset.ty]=(n[x.dataset.ty]||0)+1;if(x.dataset.tl)tl[x.dataset.ty]=x.dataset.tl});
 const ty=Object.keys(n).sort((a,b)=>n[b]-n[a]);
 let cur=list.dataset.tysel;if(cur&&cur!=='all'&&cur!=='none'&&!n[cur])cur='';
 if(!cur)cur=MOB()?'none':'all';list.dataset.tysel=cur;
 if(!bar){bar=document.createElement('div');bar.className='tyz';list.parentNode.insertBefore(bar,list)}
 bar.innerHTML=`<button type="button" data-t="all" class="${cur==='all'?'on':''}">${ALL}<b>${it.length}</b></button>`+ty.map(t=>`<button type="button" data-t="${t}" class="${cur===t?'on':''}">${tl[t]?'📍 '+esc(tl[t]):(ICO[t]||'•')+' '+esc(lab(t))}<b>${n[t]}</b></button>`).join('')+(cur==='none'?`<span class="tyh">${HID}</span>`:'');
 list.style.display=cur==='none'?'none':'';it.forEach(x=>x.style.display=(cur==='all'||cur==='none'||x.dataset.ty===cur)?'':'none');
 bar.onclick=e=>{const b=e.target.closest('button[data-t]');if(!b)return;const t=b.dataset.t;list.dataset.tysel=(list.dataset.tysel===t&&MOB())?'none':t;busy=true;TYZ(list,sel);busy=false};}
function run(){if(busy)return;busy=true;try{TYZ(document.getElementById('tf'),'article');TYZ(document.getElementById('res'),'li');document.querySelectorAll('#days ul').forEach(u=>TYZ(u,'li'));TYZ(document.querySelector('#cont ul'),'li');TYZ(document.getElementById('ex'),'div');document.querySelectorAll('.mita ul.ideas').forEach((u,i)=>{if(!i)TYZ(u,'li')})}catch(e){console.warn('tyz',e)}busy=false}
const root=document.querySelector('.mita')||document.body;let tm=0;
new MutationObserver(ms=>{if(busy)return;if(ms.every(m=>[...m.addedNodes].every(a=>a.nodeType!==1||a.classList.contains('tyz'))&&!m.removedNodes.length))return;clearTimeout(tm);tm=setTimeout(run,30)}).observe(root,{childList:true,subtree:true});
const st=document.createElement('style');st.textContent='.tyz{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px;align-items:center}.tyz button{font:inherit;font-size:14px;min-height:36px;padding:0 12px;border-radius:18px;border:1px solid var(--gold,#e9c46a);background:transparent;color:inherit;cursor:pointer;font-weight:600}.tyz button b{margin-left:6px;font-weight:700;opacity:.8}.tyz button.on{background:var(--gold,#e9c46a);color:#0b1d3a}.tyz .tyh{font-size:13px;opacity:.75;width:100%}';document.head.appendChild(st);
run();
})();
try{const a=document.querySelector('.mita a.addev');if(a&&LANG!=='fr')a.href='https://openagenda.com/en/metropoleintheair-evenements/contribute'}catch(e){}
/* TYZ:END */
/* LIVE:START — rendez-vous DATAtourisme chargés à l'ouverture (fichier mis à jour 3 fois par jour) */
(function(){
const LIVE=['lille','lyon','paris','strasbourg','nantes','toulouse','bordeaux'];try{TRAD.en['Source : OpenAgenda']='Source: OpenAgenda';TRAD.nl['Source : OpenAgenda']='Bron: OpenAgenda'}catch(e){}
const BASE=/(^|\.)metropoleintheair\.com$/.test(location.hostname)&&!/^app\./.test(location.hostname)?'https://app.metropoleintheair.com/':(/^app\./.test(location.hostname)?'':'https://app.metropoleintheair.com/');
const W=s=>NQ(s).replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>3);
const SIM=(a,b)=>{const A=NQ(a).replace(/[^a-z0-9]+/g,' ').trim(),B=NQ(b).replace(/[^a-z0-9]+/g,' ').trim();if(!A||!B)return false;if(A.includes(B)||B.includes(A))return true;const x=W(a),y=new Set(W(b));if(!x.length||!y.size)return false;const c=x.filter(w=>y.has(w)).length;return c/Math.min(x.length,y.size)>=0.5};
const DI=(a,b,c,d)=>{const x=(d-b)*Math.cos((a+c)*Math.PI/360),y=c-a;return Math.hypot(x,y)*111195};
function merge(m,j){const d=DS[m];if(!d||!j||!Array.isArray(j.events))return 0;
 const map={};
 for(const k in j.places){const v=j.places[k];let best=null,bd=90;
  for(const q in d.P){const p=d.P[q];if(!p||p[1]!==v[1]||typeof p[2]!=='number')continue;const dd=DI(p[2],p[3],v[2],v[3]);if(dd<bd){bd=dd;best=q}}
  if(best)map[k]=best;else{map[k]=k;if(!d.P[k])d.P[k]=v;if(j.st&&j.st[k]){ST[m]=ST[m]||{p:{}};ST[m].p=ST[m].p||{};if(!ST[m].p[k])ST[m].p[k]=j.st[k]}}}
 const byD={};d.E.forEach(e=>{(byD[e[0]]=byD[e[0]]||[]).push(e[2])});
 const longT=[].concat((d.X||[]).map(x=>x[0]),(d.K||[]).map(k=>k[0]));
 let n=0;
 j.events.forEach(r=>{const k=map[r[3]];if(!k||!d.P[k]||!d.C[d.P[k][1]])return;
  if((byD[r[0]]||[]).some(t=>SIM(t,r[2])))return;
  if(r[9]&&longT.some(t=>SIM(t,r[2])))return;
  const px=/^(?:à partir de|dès) ([\d,]+) ?€$/.exec(r[4]||'');if(px&&typeof TRAD==='object'){if(TRAD.en&&!TRAD.en[r[4]])TRAD.en[r[4]]='from €'+px[1].replace(',','.');if(TRAD.nl&&!TRAD.nl[r[4]])TRAD.nl[r[4]]='vanaf '+px[1]+' €'}d.E.push([r[0],r[1],r[2],k,r[4],r[5],r[6],r[7],r[8]||1,r[9]||'',r[10]||'',r[11]||'']);(byD[r[0]]=byD[r[0]]||[]).push(r[2]);n++});
 d.live=j.generated;d.dt=true;return n}
LIVE.forEach(m=>{fetch(BASE+'data/live/'+m+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{try{const n=merge(m,j);if(!n)return;delete _LC[m];window.itaLive=(window.itaLive||{});window.itaLive[m]=n;if(metro!==m)return;try{ftd.style.display=''}catch(e){}if(LANG==='fr'){renderAll()}else{const c=city,q=location.search;setMetro(m);if(c&&typeof setCity==='function')setCity(c);try{history.replaceState(null,'',location.pathname+q)}catch(e){}}}catch(e){console.warn('live',e)}}).catch(()=>{})});
})();
/* LIVE:END */


}
