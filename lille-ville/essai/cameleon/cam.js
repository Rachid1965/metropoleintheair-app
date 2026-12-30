/* Essai « appli caméléon » – Lille – 3 maquettes qui marchent, petite base (donnees.js). Pages non référencées. */
(function(){
const C=window.CAM||{};
const $=s=>document.querySelector(s);
const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const J=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'],M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const fd=d=>{if(!d)return'';const x=new Date(d+'T12:00');return J[x.getDay()]+' '+x.getDate()+' '+M[x.getMonth()]};
const go=(la,lo,q)=>la?`https://www.google.com/maps/dir/?api=1&destination=${la},${lo}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q||'')}`;
const ICO={fete:'🎉',atel:'🎨',spec:'🎭',conc:'🎵',sport:'⚽',vie:'🏛️',expo:'🖼️'};
const W={};
W.ev=x=>({ic:ICO[x.k]||'📅',t:x.t,s:fd(x.d)+(x.h?' · '+x.h:'')+(x.a?' · '+x.a:''),p:x.p,go:go(x.la,x.lo,x.a+' Lille'),txt:''});
W.ex=x=>({ic:'🖼️',t:x.t,s:(x.fin?'Jusqu’au '+fd(x.fin):'En cours')+(x.a?' · '+x.a:''),p:x.p,go:go(x.la,x.lo,x.a+' Lille')});
W.nu=x=>({ic:'🌙',t:x.t,s:fd(x.d)+(x.h?' · '+x.h:'')+(x.l?' · '+x.l:''),p:x.p,go:go(x.la,x.lo,x.l+' Lille')});
W.pl=ic=>x=>({ic,t:x.n,s:x.a,txt:x.d,go:go(x.la,x.lo,x.n+' '+x.a)});
window.CAMR={
 BLOCS:{
  agenda:{h:'📅 L’agenda de Lille',l:()=>(C.agenda||[]).map(W.ev)},
  mairie:{h:'🏛️ Ma ville',l:()=>[
    {ic:'🏛️',t:'Mairie de Lille',s:'Place Augustin-Laurent · lun.-ven. 8 h 30 – 17 h',go:go(50.6315,3.0696),txt:'Démarches, état civil, cartes d’identité sur rendez-vous.'},
    {ic:'🚇',t:'Métro, tram, bus (ilévia)',s:'Info trafic et horaires',go:'https://www.ilevia.fr/'},
    {ic:'♻️',t:'Déchets et encombrants',s:'Jours de collecte de votre rue',go:'https://www.lillemetropole.fr/'}]},
  expos:{h:'🖼️ Expositions en cours',l:()=>(C.expos||[]).map(W.ex)},
  manger:{h:'🍽️ Où manger',l:()=>(C.manger||[]).map(W.pl('🍽️'))},
  dormir:{h:'🛏️ Où dormir',l:()=>(C.dormir||[]).map(W.pl('🛏️'))},
  nuit:{h:'🌙 La nuit',l:()=>(C.nuit||[]).map(W.nu)},
  bars:{h:'🍸 Où sortir ? Boire un verre',l:()=>(C.bars||[]).map(W.pl('🍸'))}
 },
 PROFILS:{
  habitant:{ic:'🏠',n:'Habitant',d:'La vie de ma ville',o:['agenda','mairie','expos','nuit','manger','bars','dormir']},
  touriste:{ic:'🧳',n:'Touriste',d:'Visiter, manger, dormir',o:['expos','agenda','manger','dormir','nuit','bars','mairie']},
  noctambule:{ic:'🌙',n:'Noctambule',d:'Sortir ce soir',o:['nuit','bars','manger','agenda','expos','dormir','mairie']}
 },
 bloc(k,n,open){const b=this.BLOCS[k];const l=b.l();const v=l.slice(0,n||4);
  return `<details class="bl" ${open?'open':''}><summary><span>${b.h}</span><b>${l.length}</b></summary>${v.map(this.card).join('')}${l.length>v.length?`<button class="plus" onclick="CAMR.tout('${k}')">Voir les ${l.length}</button>`:''}</details>`},
 card(x){return `<div class="cd" onclick='CAMR.fiche(${JSON.stringify(x).replace(/'/g,"&#39;")})'><div class="ic">${x.ic}</div><div class="tx"><div class="t">${e(x.t)}</div><div class="s">${e(x.s)}</div>${x.p?`<div class="p">${e(x.p)}</div>`:''}</div></div>`},
 tout(k){const b=this.BLOCS[k];this.feuille(`<h2>${b.h}</h2>`+b.l().map(this.card).join(''))},
 fiche(x){this.feuille(`<div class="fi"><div class="big">${x.ic}</div><h2>${e(x.t)}</h2><p class="s">${e(x.s)}</p>${x.p?`<p class="p">${e(x.p)}</p>`:''}${x.txt?`<p>${e(x.txt)}</p>`:''}<a class="btn" href="${e(x.go)}" target="_blank" rel="noopener">🧭 Y aller</a></div>`)},
 feuille(h){let f=$('#feuille');if(!f){f=document.createElement('div');f.id='feuille';document.body.appendChild(f);f.onclick=ev=>{if(ev.target===f)f.classList.remove('on')}}
  f.innerHTML=`<div class="fe"><button class="x" onclick="document.getElementById('feuille').classList.remove('on')">✕</button>${h}</div>`;f.classList.add('on')},
 get(k,d){try{return localStorage.getItem(k)||d}catch(x){return d}},
 set(k,v){try{localStorage.setItem(k,v)}catch(x){}},
 soir(){const h=new Date().getHours();return h>=18||h<4}
};
})();
