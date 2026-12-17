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
/* TYZ:END */
