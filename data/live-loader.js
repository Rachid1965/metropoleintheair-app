/* LIVE:START — rendez-vous DATAtourisme chargés à l'ouverture (fichier mis à jour 3 fois par jour) */
(function(){
const LIVE=['lille','lyon','paris'];try{TRAD.en['Source : OpenAgenda']='Source: OpenAgenda';TRAD.nl['Source : OpenAgenda']='Bron: OpenAgenda'}catch(e){}
const BASE=/(^|\.)metropoleintheair\.com$/.test(location.hostname)&&!/^app\./.test(location.hostname)?'https://app.metropoleintheair.com/':(/^app\./.test(location.hostname)?'':'https://app.metropoleintheair.com/');
const W=s=>NQ(s).replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>3);
const SIM=(a,b)=>{const A=NQ(a).replace(/[^a-z0-9]+/g,' ').trim(),B=NQ(b).replace(/[^a-z0-9]+/g,' ').trim();if(!A||!B)return false;if(A.includes(B)||B.includes(A))return true;const x=W(a),y=new Set(W(b));if(!x.length||!y.size)return false;const c=x.filter(w=>y.has(w)).length;return c/Math.min(x.length,y.size)>=0.5};
const DI=(a,b,c,d)=>{const x=(d-b)*Math.cos((a+c)*Math.PI/360),y=c-a;return Math.hypot(x,y)*111195};
const NT=s=>NQ(s).replace(/[^a-z0-9]+/g,' ').trim(),GEN=/^(l |la |le |les )?(marche|heure|concert|atelier|conte|don du sang|collecte|loto|bingo|brocante|vide|braderie|cine|visite|stage|spectacle|club|raconte|portes ouvertes|fete|noel|village|ceremonie|voeux|audition|repas|carnaval|lecture)/;
/* doublon : titre semblable le même jour dans la même commune ou à moins de 1,5 km ; plus loin, seulement même titre à la même heure (salle mal placée par une source), hors titres passe-partout */
const MT2=(t,r)=>{if(!r[1]||t[2]!==r[1])return false;const a=NT(t[0]),b=NT(r[2]),s=a.length<b.length?a:b,l=s===a?b:a;return s.length>=8&&l.includes(s)&&!GEN.test(s)};
function merge(m,j){const d=DS[m];if(!d||!j||!Array.isArray(j.events))return 0;
 const map={};
 for(const k in j.places){const v=j.places[k];let best=null,bd=90;
  for(const q in d.P){const p=d.P[q];if(!p||p[1]!==v[1]||typeof p[2]!=='number')continue;const dd=DI(p[2],p[3],v[2],v[3]);if(dd<bd){bd=dd;best=q}}
  if(best)map[k]=best;else{map[k]=k;if(!d.P[k])d.P[k]=v;if(j.st&&j.st[k]){ST[m]=ST[m]||{p:{}};ST[m].p=ST[m].p||{};if(!ST[m].p[k])ST[m].p[k]=j.st[k]}}}
 const byD={};d.E.forEach(e=>{(byD[e[0]]=byD[e[0]]||[]).push([e[2],e[3],e[1],1])});
 const longT=[].concat((d.X||[]).map(x=>x[0]),(d.K||[]).map(k=>k[0]));
 let n=0;
 j.events.forEach(r=>{const k=map[r[3]];if(!k||!d.P[k]||!d.C[d.P[k][1]])return;
  const pr=t=>{const a=d.P[t[1]],b=d.P[k];return !a||a[1]===b[1]||DI(a[2],a[3],b[2],b[3])<1500};if((byD[r[0]]||[]).some(t=>SIM(t[0],r[2])&&(pr(t)||r[7]!=='cine'&&MT2(t,r))))return;
  if(r[9]&&longT.some(t=>SIM(t,r[2])))return;
  const px=/^(?:à partir de|dès) ([\d,]+) ?€$/.exec(r[4]||'');if(px&&typeof TRAD==='object'){if(TRAD.en&&!TRAD.en[r[4]])TRAD.en[r[4]]='from €'+px[1].replace(',','.');if(TRAD.nl&&!TRAD.nl[r[4]])TRAD.nl[r[4]]='vanaf '+px[1]+' €'}d.E.push([r[0],r[1],r[2],k,r[4],r[5],r[6],r[7],r[8]||1,r[9]||'',r[10]||'',r[11]||'']);(byD[r[0]]=byD[r[0]]||[]).push([r[2],k,r[1],r[8]]);n++});
 d.live=j.generated;d.dt=true;return n}
LIVE.forEach(m=>{fetch(BASE+'data/live/'+m+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{try{const n=merge(m,j);if(!n)return;delete _LC[m];window.itaLive=(window.itaLive||{});window.itaLive[m]=n;if(metro!==m)return;try{ftd.style.display=''}catch(e){}if(LANG==='fr'){renderAll()}else{const c=city,q=location.search;setMetro(m);if(c&&typeof setCity==='function')setCity(c);try{history.replaceState(null,'',location.pathname+q)}catch(e){}}}catch(e){console.warn('live',e)}}).catch(()=>{})});
})();
/* LIVE:END */
