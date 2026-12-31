/* 31/12/2026 (Christophe : « une édition Algérie, plus de France, plus d'International ») : quand l'édition Algérie est affichée,
   l'accueil ne montre que l'Algérie : pas de bouton France / International, pas d'« Autres métropoles », pas du compteur
   « dans nos 17 métropoles », pas de la carte « La nuit » (aucune soirée en Algérie). familles.js range l'Algérie à part (famille « dz »).
   Chargé par coeur.js. Pour annuler : retirer la ligne algerie_seule.js de coeur.js. */
(function(){
if(window.itaDZ)return;window.itaDZ=1;
var st=document.createElement('style');
st.textContent='html.itaDZ #itaFam,html.itaDZ #metH,html.itaDZ #mets .cptT,html.itaDZ #acc2N,html.itaDZ .acc2band,html.itaDZ #odr-app,html.itaDZ #recherche #cnt,html.itaDZ #recherche .itaDZno{display:none!important}html.itaDZ #prefb.dzHid{display:none!important}#recherche .tyz #dzEnv{color:#e9c46a;border-style:dashed}html.itaDZ #manger.sec.alg>h2 button[data-dzs]::before{content:attr(data-dzs)!important}#dzSel{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 4px}#dzSel button{flex:1 1 45%;padding:10px 12px;border-radius:999px;border:1.5px solid #e8c36a;background:transparent;color:#f4ead2;font:600 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}#dzSel button b{margin-left:6px;opacity:.8;font-weight:700}#dzSel button[aria-pressed=true]{background:#e8c36a;color:#10204a}html.dzN #res li:not([data-dzn]),html.dzN #cont li:not([data-dzn]),html.dzN #days li:not([data-dzn]),html.dzN #temps-forts li,html.dzA #res li[data-dzn],html.dzA #cont li[data-dzn],html.dzA #days li[data-dzn]{display:none!important}';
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
 if(!on||!t){if(t&&t.dataset.dzPh){t.style.backgroundImage='';t.style.minHeight='';t.style.alignItems='';delete t.dataset.dzPh}if(cr)cr.style.display='none';return}
 var f=document.getElementById('fv'),k=f&&PH[f.value]?f.value:'',p=PH[k];
 if(t.dataset.dzPh!==k){t.dataset.dzPh=k;t.style.backgroundImage='linear-gradient(90deg,rgba(12,24,52,.85) 0%,rgba(12,24,52,.45) 55%,rgba(12,24,52,.15) 100%),url("'+p[0]+'")';t.style.backgroundSize='cover';t.style.backgroundPosition='center 40%';t.style.minHeight='170px';t.style.alignItems='flex-end'}
 var x=document.getElementById('dzSel');if(!x)return;
 if(!cr){cr=document.createElement('div');cr.id='dzCr';cr.style.cssText='font:11px/1.3 Inter,system-ui,sans-serif;color:#b9b6ae;margin:-2px 2px 6px;text-align:right'}
 if(cr.previousElementSibling!==x)x.insertAdjacentElement('afterend',cr);cr.style.display='';
 var h=PHL[lg()]+' : <a href="'+p[1]+'" target="_blank" rel="noopener" style="color:inherit">'+p[2]+'</a>, '+p[3]+' (Wikimedia Commons)';if(cr.innerHTML!==h)cr.innerHTML=h;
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
function run(){var m=cur(),on=m==='algerie';try{envies(on)}catch(e){}try{dz(on)}catch(e){}try{sel(on)}catch(e){}try{photo(on)}catch(e){}if(document.documentElement.classList.contains('itaDZ')!==on)document.documentElement.classList.toggle('itaDZ',on);/* nom du haut : AlgérieInTheAir (Christophe, 31/12, 9 h) */var b=document.querySelector('#logo-app b');if(b){var t=m==='algerie'?'Algérie':'Metropole';if(b.textContent!==t)b.textContent=t}var dt=m==='algerie'?"AlgérieInTheAir – l'air du temps en Algérie":null;if(dt&&document.title!==dt){window.itaT0=window.itaT0||document.title;document.title=dt}else if(!dt&&window.itaT0&&document.title!==window.itaT0)document.title=window.itaT0}
run();new MutationObserver(run).observe(document.body,{childList:true,subtree:true});new MutationObserver(run).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
setInterval(run,1500);document.addEventListener('change',function(e){if(e.target&&e.target.id==='fv')run()});
})();
