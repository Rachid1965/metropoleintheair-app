// 17/12 : raccourcis « Ce soir / Demain / Ce week-end / Autour de moi » et filtre « Sans barrière de langue »
const QX={fr:{ce:'Ce soir',de:'Demain',we:'Ce week-end',am:'📍 Autour de moi',nol:'🌍 Sans barrière de langue',loc:'Recherche de votre position…',deny:'Position indisponible : autorisez la localisation pour ce site, ou choisissez une ville.',far:'Vous semblez loin de cette édition : choisissez celle de votre ville en haut de page.',near:(n,r)=>n+' rendez-vous à moins de '+r+' km dans les 7 prochains jours, du plus proche au plus lointain.',none:'Rien à moins de 5 km dans les 7 prochains jours.'},
en:{ce:'Tonight',de:'Tomorrow',we:'This weekend',am:'📍 Near me',nol:'🌍 No language needed',loc:'Finding your location…',deny:'Location unavailable: allow location for this site, or choose a town.',far:'You seem far from this edition: pick your city\u2019s edition at the top of the page.',near:(n,r)=>n+' event'+(n===1?'':'s')+' within '+r+' km in the next 7 days, nearest first.',none:'Nothing within 5 km in the next 7 days.'},
nl:{ce:'Vanavond',de:'Morgen',we:'Dit weekend',am:'📍 In de buurt',nol:'🌍 Geen taalkennis nodig',loc:'Uw locatie wordt gezocht…',deny:'Locatie niet beschikbaar: sta locatie toe voor deze site, of kies een stad.',far:'U lijkt ver van deze editie: kies bovenaan de editie van uw stad.',near:(n,r)=>n+' afspra'+(n===1?'ak':'ken')+' binnen '+r+' km in de komende 7 dagen, dichtstbijzijnde eerst.',none:'Niets binnen 5 km in de komende 7 dagen.'}};
const QL=QX[LANG]||QX.fr;
const NLR=/concert|orchestr|r[ée]cital|jazz|op[ée]ra|ballet|danse|dance|cirque|circus|musique|music|\bDJ\b|festival|ch(œ|oe)ur|chorale|philharm|symphon|piano|quatuor|[ée]lectro|rock|gospel|carol|feu d'artifice|firework|illumination|lumi[eè]re|parade|d[ée]fil[ée]|march[ée]|braderie|patin|match|marathon|course|exposition|exhibition|mus[ée]e|museum|salon|foire|fair/i;
const THR=/th[ée][aâ]tre|theatre|conf[ée]rence|lecture|\bconte|stand-up|seul en sc[èe]ne|humour|comedy|d[ée]bat|ciné-débat|rencontre|atelier d'[ée]criture|club de lecture|visite guid[ée]e|guided tour/i;
const NOL=e=>{const x=(e[2]||'')+' '+(e[10]||'');return !THR.test(x)&&(['expo','sport','fete'].includes(e[7])||NLR.test(x))};
const NOLK=k=>{const x=k[0]||'';return !THR.test(x)&&(['expo','sport','fete'].includes(k[6])||NLR.test(x))};
const WKD=()=>{const x=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()),w=x.getDay();if(w===0)return [ISO(x)];const s=new Date(x);s.setDate(x.getDate()+(6-w));const u=new Date(s);u.setDate(s.getDate()+1);return [ISO(s),ISO(u)]};
{const o=document.createElement('option');o.value='W';o.textContent=QL.we;fd.insertBefore(o,fd.firstChild);fd.value=D[0];}
{const l=document.getElementById('fll');if(l)l.textContent=QL.nol;}
function nearMe(){const msg=document.getElementById('qkm');if(!navigator.geolocation){msg.textContent=QL.deny;return}msg.textContent=QL.loc;
navigator.geolocation.getCurrentPosition(p=>{const la=p.coords.latitude,lo=p.coords.longitude;
const dist=k=>{const q=P[k];if(!q||typeof q[2]!=='number')return 1e9;const t=Math.PI/180,x=(q[3]-lo)*t*Math.cos((q[2]+la)/2*t),y=(q[2]-la)*t;return Math.sqrt(x*x+y*y)*6371};
const days=D.slice(0,7);const ev=E.filter(e=>days.includes(ND(e[0]))).map(e=>[e,dist(e[3])]);const mn=ev.reduce((a,x)=>Math.min(a,x[1]),1e9);
const cnt=document.getElementById('cnt'),res=document.getElementById('res');
if(mn>30){msg.textContent=QL.far;cnt.textContent='';res.innerHTML='';return}
let r=2,sel=ev.filter(x=>x[1]<=r);if(sel.length<5){r=5;sel=ev.filter(x=>x[1]<=r)}
msg.textContent='';sel.sort((a,b)=>a[1]-b[1]||ND(a[0][0]).localeCompare(ND(b[0][0]))||(a[0][1]||'99').localeCompare(b[0][1]||'99'));
const fmd=x=>x<1?(Math.max(1,Math.round(x*20))*50)+' m':(Math.round(x*10)/10).toString().replace('.',LANG==='en'?'.':',')+' km';
cnt.textContent=sel.length?QL.near(sel.length,r):QL.none;
res.innerHTML=sel.slice(0,40).map(([e,d])=>'<li><b>'+esc(lab(e[0]))+' · '+(e[1]?esc(hf(e[1]))+' · ':'')+esc(e[2])+'</b><div class="m">📍 '+fmd(d)+' · '+esc(pname(e[3]))+GO(e[3])+(e[4]?' · '+esc(e[4]):'')+'</div></li>').join('');
cnt.scrollIntoView({block:'center',behavior:'smooth'})},()=>{msg.textContent=QL.deny},{enableHighAccuracy:false,timeout:12000,maximumAge:300000})}
{const qk=document.getElementById('qk');if(qk){qk.innerHTML=['ce','de','we','am'].map(k=>'<button type="button" data-q="'+k+'">'+esc(QL[k])+'</button>').join('');
qk.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset.q;qk.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('qkm').textContent='';const fq=document.getElementById('fq');if(fq)fq.value='';
if(q==='am'){nearMe();return}
fd.value=q==='ce'?D[0]:q==='de'?D[1]:'W';document.getElementById('fm').value=q==='ce'?'s':'';renderSearch();document.getElementById('cnt').scrollIntoView({block:'center',behavior:'smooth'})});
['fd','fm','ft','fg','ff','fl','fv'].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener('change',()=>qk.querySelectorAll('button').forEach(x=>x.classList.remove('on')))});}}
