/* Agenda jour par jour : chaque jour devient un menu déroulant (demande de Christophe, 21/12/2026).
   Le titre du jour garde sa date et affiche le nombre de rendez-vous ; aujourd'hui est ouvert, les autres fermés.
   Les jours ouverts ou fermés à la main le restent quand l'agenda se redessine (langue, ville, filtres).
   Chargé par compteur.js (guide du site et de l'appli). */
(function(){
if(window.itaJOURS)return;window.itaJOURS=1;
var U={fr:['rendez-vous','rendez-vous'],en:['event','events'],nl:['activiteit','activiteiten'],de:['Termin','Termine'],es:['cita','citas']};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||''}catch(e){}q=String(q||'fr').slice(0,2);return U[q]?q:'fr'}
var OUV={},first=true,busy=false,tm=null;
try{OUV=JSON.parse(sessionStorage.getItem('ita-jours')||'{}')}catch(e){}
function save(){try{sessionStorage.setItem('ita-jours',JSON.stringify(OUV))}catch(e){}}
function wrap(){var z=document.getElementById('days');if(!z||busy)return;busy=true;try{
 var hs=[].filter.call(z.querySelectorAll('h3'),function(h){return !h.classList.contains('yhead')&&!h.closest('details.jour')&&!h.closest('details.ymo')});
 hs.forEach(function(h,i){var p=h.parentNode,els=[],s=h.nextElementSibling;
  while(s&&s.tagName!=='H3'&&!(s.tagName==='DETAILS'&&(s.classList.contains('dmore')||s.classList.contains('ymo')))&&!s.classList.contains('v')){els.push(s);s=s.nextElementSibling}
  var ul=els.filter(function(e){return e.tagName==='UL'})[0],n=ul?[].filter.call(ul.children,function(li){return li.tagName==='LI'&&!/^—$/.test((li.querySelector('.h')||{}).textContent||'')}).length:0;
  var lab=h.textContent.trim(),d=document.createElement('details');d.className='jour';
  var key=lab.toLowerCase(),top=!h.closest('details.dmore')&&hs.indexOf(h)===0;
  d.open=key in OUV?OUV[key]:top;
  var sm=document.createElement('summary');var u=U[lg()];sm.innerHTML='<span class="jl"></span> <span class="jn"></span>';sm.querySelector('.jl').textContent=lab;sm.querySelector('.jn').textContent='· '+n+' '+(n>1?u[1]:u[0]);
  d.appendChild(sm);p.insertBefore(d,h);h.style.display='none';d.appendChild(h);els.forEach(function(e){d.appendChild(e)});
  d.addEventListener('toggle',function(){OUV[key]=d.open;save()})});
mois()}catch(e){console.warn('jours',e)}finally{setTimeout(function(){busy=false},0)}}

// « Plus loin dans l'année » : dans chaque mois, un menu pour choisir un jour précis (Christophe, 21/12/2026).
// Les boutons par type (avec leurs totaux) se recalculent pour le jour choisi ; les rendez-vous sur plusieurs jours comptent pour chaque jour couvert.
var JT={fr:['Un jour précis :','Tout le mois'],en:['A specific day:','Whole month'],nl:['Een bepaalde dag:','Hele maand'],de:['Ein bestimmter Tag:','Ganzer Monat'],es:['Un día concreto:','Todo el mes']};
function info(li){var h=((li.querySelector('.h')||{}).textContent||''),p=h.split('→'),a=(p[0].match(/\d+/)||[])[0];if(!a)return null;a=+a;var b=a,far=false;
 if(p[1]){var e=(p[1].match(/\d+/)||[])[0];var mt=function(x){return (x.replace(/\d+|[.\s]/g,' ').trim().split(/\s+/).pop()||'').toLowerCase()};if(e){if(mt(p[0])===mt(p[1]))b=+e;else{b=31;far=true}}}
 return {a:a,b:b,lab:p[0].trim()}}
function mois(){[].forEach.call(document.querySelectorAll('#days details.ymo'),function(d){var ul=d.querySelector('ul');if(!ul||d.querySelector('.jsel'))return;
 var all=[].filter.call(ul.children,function(li){return li.tagName==='LI'}),inf=all.map(info),days={},labs={};
 inf.forEach(function(x){if(!x)return;for(var k=x.a;k<=x.b&&k<=31;k++){days[k]=(days[k]||0)+1}if(!labs[x.a]&&x.a===x.b)labs[x.a]=x.lab});
 var ks=Object.keys(days).map(Number).sort(function(a,b){return a-b});if(ks.length<2)return;var t=JT[lg()];
 var w=document.createElement('div');w.className='jsel';var sel=document.createElement('select');
 sel.innerHTML='<option value="">'+t[1]+' · '+all.length+'</option>'+ks.map(function(k){return '<option value="'+k+'">'+String(labs[k]||k).replace(/[<>&]/g,'')+' · '+days[k]+'</option>'}).join('');
 var lb=document.createElement('label');lb.textContent=t[0]+' ';lb.appendChild(sel);w.appendChild(lb);
 var bar=ul.previousElementSibling&&ul.previousElementSibling.classList.contains('tyz')?ul.previousElementSibling:ul;ul.parentNode.insertBefore(w,bar);
 sel.onchange=function(){var v=+sel.value;ul.innerHTML='';all.forEach(function(li,i){var x=inf[i];if(!v||(x&&x.a<=v&&v<=x.b))ul.appendChild(li)});ul.dataset.tysel='';}})}
function soon(){clearTimeout(tm);tm=setTimeout(wrap,60)}
function hook(){var z=document.getElementById('days');if(!z)return false;
 var st=document.createElement('style');st.textContent='#days details.jour{margin:8px 0;border:1px solid rgba(201,154,46,.45);border-radius:12px;padding:4px 12px;background:rgba(255,255,255,.03)}#days details.jour>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:6px;font-family:Gelasio,serif;font-size:17px;font-weight:600;list-style:none;flex-wrap:wrap}#days details.jour>summary::-webkit-details-marker{display:none}#days details.jour>summary::before{content:"▸";color:#c99a2e;width:16px;transition:transform .15s}#days details.jour[open]>summary::before{transform:rotate(90deg)}#days .jn{font-family:system-ui,sans-serif;font-size:13px;font-weight:400;opacity:.7;white-space:nowrap}#days details.jour>ul{margin-top:4px}#days .jsel{margin:8px 0 6px;font-size:14px}#days .jsel select{font:inherit;font-size:15px;min-height:40px;padding:4px 8px;border-radius:10px;border:1px solid rgba(201,154,46,.6);background:#fff;color:#14223b;max-width:100%}';document.head.appendChild(st);
 new MutationObserver(function(){if(!busy)soon()}).observe(z,{childList:true,subtree:true});soon();return true}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>60)clearInterval(iv)},250)}
})();
