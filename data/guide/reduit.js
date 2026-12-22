/* Listes réduites (demande de Christophe, 22/12/2026) : au-delà de 12 résultats, « Je cherche une sortie » range les événements
   dans des cartes déroulantes (par quartier, par type, par moment ou par jour) avec le nombre et un aperçu de 3 événements sur
   ordinateur ; les longues listes (agenda, recherche par mot, autour de moi) montrent 12 lignes puis « Voir plus ».
   #res reste la source : les autres scripts (TYZ, duree.js, autour.js, recherche_tout.js) ne changent pas. Chargé par compteur.js. */
(function(){
if(window.itaRED)return;window.itaRED=1;
var MAX=12,PAS=24;
var TX={fr:['Ranger par','Lieu','Type','Moment','Jour','Voir tout','Voir {n} de plus','Réduire','Toute la ville','Matin','Après-midi','Soir','Toute la journée ou horaire à vérifier','Autres','reste {n}','Sur plusieurs jours'],
en:['Group by','Area','Kind','Time','Day','See all','Show {n} more','Show less','All over the city','Morning','Afternoon','Evening','All day or time to be checked','Other','{n} left','Over several days'],
nl:['Groeperen op','Plaats','Soort','Moment','Dag','Alles bekijken','Nog {n} tonen','Minder tonen','In de hele stad','Ochtend','Middag','Avond','Hele dag of uur na te kijken','Andere','nog {n}','Over meerdere dagen'],
de:['Ordnen nach','Ort','Art','Uhrzeit','Tag','Alle ansehen','{n} weitere anzeigen','Weniger anzeigen','In der ganzen Stadt','Vormittag','Nachmittag','Abend','Ganztägig oder Uhrzeit prüfen','Andere','noch {n}','Über mehrere Tage'],
es:['Agrupar por','Lugar','Tipo','Momento','Día','Ver todo','Ver {n} más','Ver menos','En toda la ciudad','Mañana','Tarde','Noche','Todo el día u horario por comprobar','Otros','quedan {n}','Durante varios días']};
var IC={spec:'🎭',expo:'🖼',atel:'🎨',cine:'🎬',sport:'⚽',fete:'🎉'};
var $=function(i){return document.getElementById(i)};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||''}catch(e){}q=String(q||'fr').slice(0,2);return TX[q]?q:'fr'}
function X(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function T(i,n){return TX[lg()][i].replace('{n}',n)}
function large(){return matchMedia('(min-width:701px)').matches}
/* « 7:30 pm », « 19 h 30 », « 19.30 u », « 19 Uhr », « 19:30 » → minutes */
function heure(s){var m=/^(\d{1,2})(?:\s*[:.h]\s*(\d{2}))?\s*(h|am|pm|u|uhr)?$/i.exec(s.replace(/[\u00a0\u202f]/g,' ').trim());if(!m||(!m[2]&&!m[3]))return null;
 var h=+m[1],p=(m[3]||'').toLowerCase();if(p==='pm'&&h<12)h+=12;if(p==='am'&&h===12)h=0;return h<25?h*60+(+m[2]||0):null}
function lire(li,plus,zones,mois){var b=li.querySelector('b'),m=li.querySelector('.m'),t=b?b.textContent.trim():'',s=t.split(' · '),o={li:li,ty:li.dataset.ty||'',jour:'',h:null,ht:'',zone:'',main:!li.querySelector('.dts')};
 if(plus&&s.length>1&&/\d/.test(s[0])&&heure(s[0])===null){var j=s.shift().split(' → ');o.jour=mois&&j[1]?'+':j[0].trim()}
 if(s.length>1){var h=heure(s[0]);if(h!==null){o.h=h;o.ht=s.shift().trim()}}
 o.t=s.join(' · ');
 if(m){var lieu=m.firstChild&&m.firstChild.nodeType===3?m.firstChild.textContent.trim():'';
  if(/^(tout |all over |partout|heel |ganz )/i.test(lieu))o.zone='*';
  else{var x=m.textContent,best='';zones.forEach(function(z){if(z.length>best.length&&x.indexOf(', '+z)>=0)best=z});o.zone=best}}
 return o}
var dim='',OUV={},cle='';
/* appli lilloise : cartes par territoire de la MEL, puis par commune quand un territoire est choisi */
function nomO(o){return o.textContent.replace(/\s*\([\d\s\u00a0\u202f.,]+\)\s*$/,'').trim()}
function terr(v){var t=window.itaTER&&window.itaTER[v];return t&&t.k.length>1?t:null}
function dims(plus){var fv=$('fv'),d=[];if(!fv||!fv.value||terr(fv.value))d.push('zone');d.push('ty');d.push(plus?'jour':'h');return d}
function groupes(l,d,zones){var g={},ord=[],t=TX[lg()];
 var put=function(k,n,o){if(!g[k]){g[k]={k:k,n:n,l:[]};ord.push(k)}g[k].l.push(o)};
 var tn={};[].forEach.call(document.querySelectorAll('#ft option'),function(o){tn[o.value]=o.textContent});
 l.forEach(function(o){
  if(d==='zone')put(o.zone||'~',o.zone==='*'?t[8]:o.zone||t[13],o);
  else if(d==='ty')put(o.ty||'~',o.ty?(IC[o.ty]||'•')+' '+(tn[o.ty]||o.ty):t[13],o);
  else if(d==='jour')put(o.jour||'~',o.jour==='+'?t[15]:o.jour||t[13],o);
  else{var k=o.h===null?'z':o.h<720?'a':o.h<1080?'b':'c';put(k,t[{a:9,b:10,c:11,z:12}[k]],o)}});
 if(d==='zone')ord.sort(function(a,b){var i=function(k){return k==='*'?998:k==='~'?999:zones.indexOf(k)};return i(a)-i(b)});
 else if(d==='ty')ord.sort(function(a,b){return g[b].l.length-g[a].l.length});
 else if(d==='h')ord.sort();else ord.sort(function(a,b){return (a==='+'||a==='~')-(b==='+'||b==='~')});
 return ord.map(function(k){return g[k]})}
function carte(g,d,auj){var big=large(),now=new Date(),mn=now.getHours()*60+now.getMinutes(),passe=function(o){return auj&&o.h!==null&&o.h<mn?1:0};
 var a=document.createElement('div'),bt=document.createElement('button'),n={};a.className='rdc';bt.type='button';
 g.l.forEach(function(o){n[o.ty]=(n[o.ty]||0)+1});
 var ic=d==='ty'?'':Object.keys(n).filter(function(k){return IC[k]}).sort(function(x,y){return n[y]-n[x]}).map(function(k){return '<i>'+IC[k]+' '+n[k]+'</i>'}).join('');
 var ap='';if(big)ap=g.l.slice().sort(function(x,y){return passe(x)-passe(y)||y.main-x.main||(x.h===null)-(y.h===null)||x.h-y.h}).slice(0,3).map(function(o){return '<span class="rda">'+(o.ht?'<em>'+X(o.ht)+'</em> ':'')+X(o.t)+'</span>'}).join('');
 bt.innerHTML='<span class="rdt"><span class="rdn">'+X(g.n)+'</span><b>'+g.l.length+'</b></span>'+(ic?'<span class="rdi">'+ic+'</span>':'')+(ap?'<span class="rdp">'+ap+'</span>':'');
 a.appendChild(bt);
 var ul=null;function ouvre(o){a.classList.toggle('ouv',o);bt.setAttribute('aria-expanded',o);if(o)OUV[g.k]=1;else delete OUV[g.k];
  if(o&&!ul){ul=document.createElement('ul');ul.className='res rdl';
   g.l.slice().sort(function(x,y){return passe(x)-passe(y)||(d==='jour'?0:(x.h===null)-(y.h===null)||x.h-y.h)}).forEach(function(z){var c=z.li.cloneNode(true);c.removeAttribute('style');c.classList.remove('rdH');ul.appendChild(c)});
   a.appendChild(ul);limite(ul,big?PAS:MAX)}}
 bt.setAttribute('aria-expanded','false');bt.addEventListener('click',function(){var o=!a.classList.contains('ouv');ouvre(o);if(!o){var y=a.getBoundingClientRect().top;if(y<60)window.scrollBy(0,y-70)}});
 if(OUV[g.k])ouvre(true);return a}
/* longue liste : n lignes visibles, puis « Voir plus » ; ne compte que les lignes laissées visibles par les boutons de type */
function limite(ul,n){if(!ul)return;if(!ul.itaN||ul.itaT!==(ul.dataset.tysel||'')){ul.itaN=n;ul.itaT=ul.dataset.tysel||''}
 var v=[].filter.call(ul.children,function(x){return x.tagName==='LI'&&x.style.display!=='none'&&!x.hidden}),tot=v.length,vu=tot<=ul.itaN+3?tot:ul.itaN;
 [].forEach.call(ul.children,function(x){if(x.tagName==='LI')x.classList.remove('rdH')});v.slice(vu).forEach(function(x){x.classList.add('rdH')});
 var b=ul.nextElementSibling;if(!b||!b.classList.contains('rdb'))b=null;var cache=ul.style.display==='none'||ul.classList.contains('rdOff');
 if(cache||tot<=n+3){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.className='rdb';ul.parentNode.insertBefore(b,ul.nextSibling);
  b.addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;var moins=x.dataset.a==='-';ul.itaN=moins?n:ul.itaN+PAS;limite(ul,n);if(moins){var y=ul.getBoundingClientRect().top;if(y<0)window.scrollBy(0,y-120)}})}
 var r=tot-vu,h=(r?'<button type="button" data-a="+">'+T(6,Math.min(PAS,r))+(r>PAS?' <small>('+T(14,r)+')</small>':'')+' ▾</button>':'')+(vu>n?'<button type="button" data-a="-">'+T(7)+' ▴</button>':'');
 if(b.itaH!==h){b.itaH=h;b.innerHTML=h}}
function rendu(){var res=$('res');if(!res)return;var G=$('resG');
 if(!G){G=document.createElement('div');G.id='resG';res.parentNode.insertBefore(G,res.nextSibling)}
 var tous=[].filter.call(res.children,function(x){return x.tagName==='LI'}),l=tous.filter(function(x){return x.style.display!=='none'&&!x.hidden}),fd=($('fd')||{}).value||'',
  libre=String(($('fq')||{}).value||'').trim().length>1||!!document.querySelector('#qk button.on[data-q=am]'),fin=res.style.display==='none',plus=fd==='W'||/^M:/.test(fd);
 var grp=!libre&&!fin&&l.length>MAX&&!res.querySelector('.kwo');
 if(!grp){cle='';res.classList.remove('rdOff');if(G.firstChild)G.innerHTML='';limite(res,large()?PAS:MAX);return}
 var ds=dims(plus),d=ds.indexOf(dim)>=0?dim:ds[0];
 var k=[lg(),d,ds.join(),fd,res.dataset.tysel,l.length,large(),l[0].textContent,l[l.length-1].textContent].join('|');
 res.classList.add('rdOff');limite(res,MAX);if(k===cle&&G.firstChild)return;cle=k;
 var TE=window.itaTER,vt={},zones=[].map.call(document.querySelectorAll('#fv option'),function(o){if(!o.value||terr(o.value))return '';var n=nomO(o);if(TE)for(var q in TE)if(TE[q].k.indexOf(o.value)>=0)vt[n]=TE[q].n;return n}).filter(Boolean),noms=zones;
 var it=l.map(function(x){return lire(x,plus,noms,/^M:/.test(fd))});if(TE&&!$('fv').value){it.forEach(function(o){if(vt[o.zone])o.zone=vt[o.zone]});zones=Object.keys(TE).map(function(q){return TE[q].n})}var n=new Date(),auj=fd===n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2);
 var f=document.createDocumentFragment(),h=document.createElement('div');h.className='rdh';h.setAttribute('role','group');h.setAttribute('aria-label',T(0));
 h.innerHTML='<span>'+T(0)+'</span>'+ds.map(function(z){return '<button type="button" data-d="'+z+'" aria-pressed="'+(z===d)+'">'+T({zone:1,ty:2,h:3,jour:4}[z])+'</button>'}).join('');
 f.appendChild(h);var w=document.createElement('div');w.className='rdg';var gs=groupes(it,d,zones);if(gs.length===1)OUV[gs[0].k]=1;
 gs.forEach(function(g){w.appendChild(carte(g,d,auj))});f.appendChild(w);G.innerHTML='';G.appendChild(f)}
function agenda(){[].forEach.call(document.querySelectorAll('#days details[open] ul'),function(u){if(!u.closest('.dur'))limite(u,MAX)})}
var t1=0,t2=0;function tot(){clearTimeout(t1);t1=setTimeout(function(){try{rendu()}catch(e){console.warn('reduit',e);var r=$('res');if(r)r.classList.remove('rdOff')}},90)}
function tag(){clearTimeout(t2);t2=setTimeout(agenda,120)}
function go(){var r=$('res'),z=$('days');if(!r||!$('fv'))return false;
 var s=document.createElement('style');s.textContent='.rdOff,.rdH{display:none!important}#recherche #fq{box-sizing:border-box;max-width:100%}'+
 '.rdh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:2px 0 10px;font-size:14px}.rdh span{opacity:.8}.rdh button{font:inherit;font-weight:600;min-height:36px;padding:0 2px;border:0;border-bottom:2px solid transparent;border-radius:0;background:none;color:inherit;cursor:pointer}.rdh button[aria-pressed=true]{color:#e9c46a;border-color:#e9c46a}'+
 '.rdg{display:grid;gap:8px}.rdc{display:flex;flex-direction:column;min-width:0;border:1px solid rgba(233,196,106,.35);border-radius:12px;background:rgba(245,236,214,.07);color:#f5ecd6}.rdc>button{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;width:100%;flex:1 1 auto;font:inherit;color:inherit;text-align:left;background:none;border:0;border-radius:12px;padding:10px 14px;cursor:pointer}.rdc>button:hover{background:rgba(233,196,106,.1)}.rdc.ouv>button{flex:none}.rdc:not(.ouv)>.rdl,.rdc:not(.ouv)>.rdb{display:none!important}'+
 '.rdc>button:focus-visible,.rdb button:focus-visible,.rdh button:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}'+
 '.rdt{display:flex;align-items:center;gap:8px}.rdn{flex:1;min-width:0;font:600 17px/1.25 Gelasio,Georgia,serif}.rdt b{font:700 14px/1 system-ui,sans-serif;color:#0b1d3a;background:#e9c46a;border-radius:11px;padding:4px 9px}.rdt::after{content:"";width:8px;height:8px;margin:0 4px 4px 2px;border:solid #e9c46a;border-width:0 2px 2px 0;transform:rotate(45deg);flex:none}.rdc.ouv .rdt::after{transform:rotate(225deg);margin:4px 4px 0 2px}'+
 '.rdi{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:5px;font-size:13px;opacity:.85}.rdi i{font-style:normal;white-space:nowrap}.rdp{display:block;margin-top:7px;padding-top:6px;border-top:1px solid rgba(233,196,106,.22)}.rda{display:block;font-size:14px;line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rda em{font-style:normal;color:#e9c46a;font-weight:600}.rdc.ouv .rdp{display:none}'+
 '.res.rdl{padding:2px 12px 12px}.rdc .rdb{padding:0 12px 12px}.rdb{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.rdc .rdb{margin:0}.rdb button{font:inherit;font-size:15px;font-weight:600;min-height:42px;padding:0 16px;border-radius:21px;border:1px solid #c99a2e;background:transparent;color:inherit;cursor:pointer}.rdb small{font-weight:400;opacity:.8}'+
 '@media(min-width:701px){.rdg{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:row dense}.rdc.ouv{grid-column:1/-1}.res{grid-template-columns:repeat(2,minmax(0,1fr))}.res li{padding:8px 12px}.res b{font-size:16px}#days details[open]>ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px;align-items:start}}'+
 '@media(min-width:1000px){#days,#days details.dmore[open]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:start;grid-auto-flow:row dense}#days>*,#days details.dmore>*{grid-column:1/-1;margin-top:0;margin-bottom:0}#days details.jour:not([open]),#days details.ymo:not([open]){grid-column:auto}.rdg,.res{grid-template-columns:repeat(3,minmax(0,1fr))}}';document.head.appendChild(s);
 new MutationObserver(tot).observe(r,{childList:true,attributes:true,attributeFilter:['style','data-tysel']});
 $('recherche').addEventListener('click',function(e){var b=e.target.closest('.rdh button');if(b){dim=b.dataset.d;OUV={};cle='';rendu();var n=document.querySelector('.rdh button[data-d='+dim+']');if(n)n.focus({preventScroll:true});return}if(e.target.closest('.tyz'))tot()});
 matchMedia('(min-width:701px)').addEventListener('change',tot);
 if(z){new MutationObserver(tag).observe(z,{childList:true,subtree:true});z.addEventListener('toggle',tag,true);z.addEventListener('click',function(e){if(e.target.closest('.tyz'))tag()});tag()}
 tot();return true}
var n=0;(function essai(){if(!go()&&++n<60)setTimeout(essai,250)})();
})();
