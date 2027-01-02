/* « Où manger » et « Où dormir » par sélection (Christophe, 22/12/2026) : « 📍 Autour de moi » ou un quartier, liste courte,
   puis bouton « ÉLARGIR » par paliers (plus loin, puis toute la métropole) et « Réduire ».
   Suit aussi « Où ? » de la recherche et le bouton « Autour de moi » du haut. Rien n'est choisi : pas de longue liste, une invitation.
   Remplace l'affichage des listes d'allege.js (gardées, masquées) et le bouton d'élargissement de filtre_lieux.js.
   Chargé par compteur.js (guide de l'appli et du site) et par lille/. */
(function(){
if(window.itaVAD)return;window.itaVAD=1;
var B=/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/',RS=null,HOT=null,nq=2;
function J(u,f){fetch(B+u,{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){f(j)}).catch(function(){}).then(function(){nq--;tout()})}
J('data/guide/_restos_semaine.json',function(j){RS=j});J('data/guide/_hotels.json',function(j){HOT=j});
var TX={
fr:{am:'📍 Autour de moi',q:'Choisir un quartier',qc:'Choisir une ville',all:'Toute la métropole',inv:'Touchez « Autour de moi » ou choisissez un quartier.',invc:'Touchez « Autour de moi » ou choisissez une ville.',el:'ÉLARGIR',km:function(n){return 'à moins de '+n+' km'},tm:'à toute la métropole',red:'Réduire',n:function(n){return n+(n>1?' adresses':' adresse')},a:' – ',et:' et alentours',vide:'Pas d’adresse ici dans notre sélection : voici les plus proches.',loc:'Recherche de votre position…',deny:'Position indisponible : autorisez la localisation, ou choisissez dans la liste.',far:'Vous semblez loin de cette métropole : choisissez dans la liste.',go:'↗ Y aller',site:'Site de l’hôtel'},
en:{am:'📍 Near me',q:'Choose a district',qc:'Choose a town',all:'Whole metro area',inv:'Tap “Near me” or choose a district.',invc:'Tap “Near me” or choose a town.',el:'WIDEN',km:function(n){return 'to '+n+' km'},tm:'to the whole metro area',red:'Narrow',n:function(n){return n+(n>1?' places':' place')},a:' – ',et:' and nearby',vide:'No address here in our selection: these are the nearest.',loc:'Finding your location…',deny:'Location unavailable: allow location, or choose from the list.',far:'You seem far from this city: choose from the list.',go:'↗ Get there',site:'Hotel website'},
nl:{am:'📍 In de buurt',q:'Kies een wijk',qc:'Kies een stad',all:'Hele metropool',inv:'Tik op “In de buurt” of kies een wijk.',invc:'Tik op “In de buurt” of kies een stad.',el:'UITBREIDEN',km:function(n){return 'tot '+n+' km'},tm:'naar de hele metropool',red:'Beperken',n:function(n){return n+(n>1?' adressen':' adres')},a:' – ',et:' en omgeving',vide:'Hier geen adres in onze selectie: dit zijn de dichtstbijzijnde.',loc:'Uw locatie wordt gezocht…',deny:'Locatie niet beschikbaar: sta locatie toe, of kies uit de lijst.',far:'U lijkt ver van deze stad: kies uit de lijst.',go:'↗ Erheen',site:'Website van het hotel'},
de:{am:'📍 In meiner Nähe',q:'Viertel wählen',qc:'Ort wählen',all:'Ganze Metropole',inv:'Tippen Sie auf „In meiner Nähe“ oder wählen Sie ein Viertel.',invc:'Tippen Sie auf „In meiner Nähe“ oder wählen Sie einen Ort.',el:'ERWEITERN',km:function(n){return 'auf '+n+' km'},tm:'auf die ganze Metropole',red:'Eingrenzen',n:function(n){return n+(n>1?' Adressen':' Adresse')},a:' – ',et:' und Umgebung',vide:'Hier keine Adresse in unserer Auswahl: das sind die nächsten.',loc:'Ihr Standort wird gesucht…',deny:'Standort nicht verfügbar: erlauben Sie die Ortung oder wählen Sie aus der Liste.',far:'Sie scheinen weit von dieser Stadt entfernt: wählen Sie aus der Liste.',go:'↗ Hinkommen',site:'Website des Hotels'},
es:{am:'📍 Cerca de mí',q:'Elegir un barrio',qc:'Elegir una ciudad',all:'Toda la metrópoli',inv:'Toque «Cerca de mí» o elija un barrio.',invc:'Toque «Cerca de mí» o elija una ciudad.',el:'AMPLIAR',km:function(n){return 'a '+n+' km'},tm:'a toda la metrópoli',red:'Reducir',n:function(n){return n+(n>1?' direcciones':' dirección')},a:' – ',et:' y alrededores',vide:'Ninguna dirección aquí en nuestra selección: estas son las más cercanas.',loc:'Buscando su ubicación…',deny:'Ubicación no disponible: autorice la localización o elija en la lista.',far:'Parece estar lejos de esta ciudad: elija en la lista.',go:'↗ Cómo llegar',site:'Web del hotel'}};
var PAL=[1,2,3,5,8,12,20],LI=['fr','en','nl','de','es'],$=function(i){return document.getElementById(i)},L='fr',
 S={m:'',mode:'',q:'',pos:null},niv={eat:0,dodo:0},msg='';
function lg(){var q='';try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||''}catch(e){}q=String(q||navigator.language||'fr').slice(0,2).toLowerCase();return TX[q]?q:'fr'}
function X(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function metro(){var b=document.querySelector('#mets [data-m][aria-pressed=true]');return b?b.dataset.m:'lille'}
function data(m){var G=window.ITA_G||{};return m==='lille'?G:G.DS&&G.DS[m]}
function TT(s){var D=((window.ITA_G||{}).TRAD||{})[L];return L!=='fr'&&D&&D[s]||s}
/* 2/01/2027 : « Y aller » vise les coordonnées exactes quand on les a (un nom d'enseigne peut mener à une autre adresse du même nom) */
function km(a,b,c,d){if([a,b,c,d].some(function(v){return typeof v!=='number'}))return 1e9;var t=Math.PI/180,x=(d-b)*t*Math.cos((a+c)/2*t),y=(c-a)*t;return Math.sqrt(x*x+y*y)*6371}
function fk(x){return x<.975?Math.max(1,Math.round(x*20))*50+' m':(Math.round(x*10)/10).toString().replace('.',L==='en'?'.':',')+' km'}
function ISO(){var n=new Date();return n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2)}
function ter(q){var t=window.itaTER&&window.itaTER[q];return t?t.k:[q]}
function nomq(q){var t=window.itaTER&&window.itaTER[q],C=(data(S.m)||{}).C||{};return t?t.n:C[q]?TT(C[q][0]):q}
function comm(){var d=data(S.m)||{};return S.m==='lille'||!!(d.meta&&d.meta.comm)}
/* adresses de la rubrique : {n,a,t,la,lo,ap (position du quartier seulement),q,s} */
function liste(id){var d=data(S.m),C=d&&d.C||{},k=2+LI.indexOf(L),out=[],src=null;
 function add(q,r,txt,la,lo,site,co){if(!C[q])return;var ok=typeof la==='number'&&typeof lo==='number';out.push({n:r[0],a:r[1],t:txt,la:ok?la:C[q][1],lo:ok?lo:C[q][2],ap:!ok,q:q,s:site,co:co})}
 if(id==='dodo')src=HOT&&HOT[S.m];else{src=RS&&RS[S.m];var i=ISO();if(src&&src.suivante&&i>=src.suivante.du)src=src.suivante;if(src&&(src.au<i||src.apercu))src=null;if(window.itaVAD_R)src=null}
 if(src)Object.keys(C).forEach(function(q){(src.C[q]||[]).forEach(function(r){add(q,r,r[k]||r[2],r[7],r[8],r[9],r[10])})});
 else if(id==='eat')Object.keys(d&&d.R||{}).forEach(function(q){d.R[q].forEach(function(r){add(q,r,TT(r[2]),r[3],r[4])})});
 return out}
/* paliers utiles : chacun ajoute au moins une adresse ; le dernier est toute la métropole */
function paliers(l){var p=[],n=0;if(S.mode==='q'){n=l.filter(function(x){return x.z}).length;if(n)p.push({r:0,n:n})}
 PAL.forEach(function(r){var c=l.filter(function(x){return x.z||x.d<=r}).length;if(c>n&&c<l.length&&(p.length||c>=3)){p.push({r:r,n:c});n=c}});
 if(S.mode==='q'&&p.length&&p[0].n>6&&p[0].r>0)p.unshift({r:l[3].d+1e-6,n:4});p.push({r:-1,n:l.length});if(p.length>1&&p[p.length-2].n===l.length)p.splice(p.length-2,1);return p}
function ligne(x,near,seul){var ville=window.itaVILLE?window.itaVILLE(x.q,S.m,data(S.m)):nomq(x.q);
 return '<p><b>'+X(x.n)+'</b> – '+(near?'<span class="vadk">'+(x.ap?'≈ ':'')+fk(x.d)+'</span> · ':'')+X(x.a)+(x.co?', '+X(x.co):seul&&x.z?'':', '+X(nomq(x.q)))+'. '+X(x.t)+(x.s?' <a class="go" target="_blank" rel="noopener" href="'+X(x.s)+'">'+TX[L].site+'</a>':'')+' <a class="go" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+(!x.ap&&typeof x.la==='number'?x.la.toFixed(6)+','+x.lo.toFixed(6):encodeURIComponent(x.n+', '+String(x.a).replace(/\s*\(.*\)$/,'')+', '+(x.co?x.co+', France':ville)))+'">'+TX[L].go+'</a></p>'}
function vue(id){var box=$(id);if(!box)return;var v=$('vad-'+id),l=liste(id);
 if(!l.length){if(v)v.remove();box.classList.remove('vadOn');return}
 if(!v){v=document.createElement('div');v.id='vad-'+id;v.className='vad';box.parentNode.insertBefore(v,box.nextSibling);
  v.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.a==='am')ici();else{niv[id]=b.dataset.a==='el'?niv[id]+1:0;vue(id);if(b.dataset.a==='re')v.scrollIntoView({behavior:'smooth',block:'center'})}});
  v.addEventListener('change',function(e){var q=e.target.value;msg='';niv={eat:0,dodo:0};S.mode=q==='*'?'t':q?'q':'';S.q=S.mode==='q'?q:'';deux()})}
 box.classList.add('vadOn');
 var t=TX[L],C=data(S.m).C,cm=comm(),nb={},h,sig;l.forEach(function(x){nb[x.q]=(nb[x.q]||0)+1});
 var ops=Object.keys(C).filter(function(q){return nb[q]});if(S.mode==='q'&&ops.indexOf(S.q)<0)ops.unshift(S.q);
 h='<div class="vadb"><button type="button" data-a="am" class="'+(S.mode==='am'?'on':'')+'" aria-pressed="'+(S.mode==='am')+'">'+t.am+'</button><select aria-label="'+X(cm?t.qc:t.q)+'"><option value="">'+X(cm?t.qc:t.q)+'</option>'+ops.map(function(q){return '<option value="'+X(q)+'"'+(S.mode==='q'&&S.q===q?' selected':'')+'>'+X(nomq(q))+(nb[q]?' ('+nb[q]+')':'')+'</option>'}).join('')+'<option value="*"'+(S.mode==='t'?' selected':'')+'>'+X(t.all)+' ('+l.length+')</option></select></div>';
 if(!S.mode||S.mode==='am'&&!S.pos)h+='<p class="vadi" aria-live="polite">'+X(msg||(cm?t.invc:t.inv))+'</p>';
 else if(S.mode==='t'){ops.forEach(function(q){h+='<h3>'+X(nomq(q))+'</h3>'+l.filter(function(x){return x.q===q}).map(function(x){x.z=1;return ligne(x,0,1)}).join('')})}
 else{var am=S.mode==='am',zs=am?[]:ter(S.q),c=am?S.pos:null;if(!am){var cs=zs.filter(function(q){return C[q]});c=[cs.reduce(function(a,q){return a+C[q][1]},0)/cs.length,cs.reduce(function(a,q){return a+C[q][2]},0)/cs.length]}
  l.forEach(function(x){x.z=!am&&zs.indexOf(x.q)>=0;x.d=km(c[0],c[1],x.la,x.lo)});l.sort(function(a,b){return (b.z?1:0)-(a.z?1:0)||a.d-b.d});
  var p=paliers(l),i=Math.min(niv[id],p.length-1),o=p[i],s=p[i+1];niv[id]=i;var vu=o.r<0?l:l.filter(function(x){return x.z||x.d<=o.r});
  h+='<p class="vadi" aria-live="polite"><b>'+X(t.n(vu.length)+(am?(o.r<0?t.a+t.all:' '+{fr:'à moins de ',en:'within ',nl:'binnen ',de:'im Umkreis von ',es:'a menos de '}[L]+o.r+' km'):t.a+(o.r<0?t.all:nomq(S.q)+(o.r?t.et:''))))+'</b>'+(!am&&o.r>=0&&!vu.some(function(x){return x.z})?'<br>'+X(t.vide):'')+'</p>'+vu.map(function(x){return ligne(x,am,zs.length===1)}).join('')+
   '<div class="vade">'+(s?'<button type="button" data-a="el" class="el">🔍 '+t.el+' <span>'+X(s.r<0?t.tm:am?t.km(s.r):t.n(s.n-o.n).replace(/^/,'+ '))+'</span></button>':'')+(i?'<button type="button" data-a="re">'+t.red+'</button>':'')+'</div>'}
 if(id==='dodo'){var ml=box.querySelector('.rst a[href^=mailto]');if(ml)h+='<p class="rst">'+ml.parentNode.innerHTML+'</p>'}
 sig=h;if(v.sig===sig)return;v.sig=sig;v.innerHTML=h}
/* ville ou quartier choisi : raccourcis vers les deux rubriques, juste sous le nombre de résultats */
var RC={fr:['Où manger','Où dormir'],en:['Where to eat','Where to stay'],nl:['Waar eten','Overnachten'],de:['Essen gehen','Übernachten'],es:['Dónde comer','Dónde dormir']};
function racc(){var c=$('cnt'),b=$('vadR');if(!c)return;if(S.mode!=='q'){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='vadR';c.parentNode.insertBefore(b,c.nextSibling);b.addEventListener('click',function(e){var z=e.target.closest('button');if(!z)return;var s=$(z.dataset.s);if(!s)return;var h=s.querySelector('h2 button');if(h&&!s.classList.contains('ouv'))h.click();setTimeout(function(){s.scrollIntoView({behavior:'smooth',block:'start'})},60)})}
 var k=ter(S.q),h=['eat','dodo'].map(function(id,i){var l=liste(id);if(!l.length)return '';var n=l.filter(function(x){return k.indexOf(x.q)>=0}).length;return '<button type="button" data-s="'+(i?'dormir':'manger')+'">'+(i?'🛏 ':'🍽 ')+X(RC[L][i])+(n?'<b>'+n+'</b>':'')+' ›</button>'}).join('');if(b.sig!==h){b.sig=h;b.innerHTML=h}}
function deux(){vue('eat');vue('dodo');racc()}
function ici(){var t=TX[L];S.q='';S.mode='am';niv={eat:0,dodo:0};S.pos=null;if(!navigator.geolocation){msg=t.deny;deux();return}msg=t.loc;deux();
 navigator.geolocation.getCurrentPosition(function(p){pos([p.coords.latitude,p.coords.longitude])},function(){if(S.mode==='am'){msg=t.deny;S.mode='';deux()}},{enableHighAccuracy:false,timeout:12000,maximumAge:300000})}
function pos(p){var C=(data(S.m)||{}).C||{},mn=Math.min.apply(null,Object.keys(C).map(function(q){return km(p[0],p[1],C[q][1],C[q][2])}));
 niv={eat:0,dodo:0};if(mn>40){msg=TX[L].far;S.mode='';S.pos=null}else{msg='';S.mode='am';S.q='';S.pos=p}deux()}
/* appelé par autour.js : le bouton du haut règle aussi ces deux rubriques */
window.itaPOS=function(p){L=lg();S.m=metro();pos(p)};
function tout(){if(nq>0)return;L=lg();var m=metro(),fv=$('fv'),q=fv?fv.value:'';if(m!==S.m){S={m:m,mode:'',q:'',pos:null};niv={eat:0,dodo:0};msg='';tout.q=''}
 if(q!==tout.q){tout.q=q;msg='';niv={eat:0,dodo:0};if(q){S.mode='q';S.q=q}else if(S.mode==='q'){S.mode='';S.q=''}}deux()}
tout.q='';
var tm=0;function soon(){clearTimeout(tm);tm=setTimeout(tout,90)}
function hook(){if(!$('eat')||!$('mets'))return false;
 var s=document.createElement('style');s.textContent='#manger:has(.vadOn) .lead,.vadOn .rsem>h3,.vadOn .rsem>p:not(.rst),.vadOn .rsem>h3~.rst,.vadOn>div:not(.rsem),.vadOn>p{display:none!important}.vadOn .rsem{columns:auto!important}'+
 '#vadR{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px}#vadR button{font:600 14px/1.2 Inter,system-ui,sans-serif;min-height:40px;padding:0 14px;border-radius:20px;border:1px solid #e9c46a;background:rgba(233,196,106,.16);color:inherit;cursor:pointer}#vadR b{margin-left:6px;opacity:.85}#vadR button:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}#manger,#dormir{scroll-margin-top:52px}.vadb{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.vadb button,.vadb select{font:600 15px/1.2 Inter,system-ui,sans-serif;min-height:44px;border-radius:22px;border:1px solid #c9a227;background:transparent;color:inherit;padding:0 14px;cursor:pointer}.vadb select{flex:1 1 170px;min-width:0;max-width:340px;background:#fff;color:#0b1d3a}.vadb button.on{background:#e9c46a;color:#0b1d3a}'+
 '.vad>p{margin:10px 0}.vad .vadi{font-size:15px}.vad h3{margin:24px 0 6px;padding-bottom:5px;border-bottom:2px solid #e9c46a}.vadk{font-weight:600;white-space:nowrap}.vade{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 18px}.vade button{font:600 15px/1.2 Inter,system-ui,sans-serif;min-height:48px;padding:0 20px;border-radius:24px;border:1px solid #c9a227;background:transparent;color:inherit;cursor:pointer}.vade .el{background:#0b1d3a;border-color:#0b1d3a;color:#f5ecd6;letter-spacing:.3px}.vade .el span{font-weight:400}.vad button:focus-visible,.vad select:focus-visible{outline:3px solid #e9c46a;outline-offset:2px}';document.head.appendChild(s);
 var fv=$('fv');if(fv)fv.addEventListener('change',soon);
 new MutationObserver(soon).observe($('mets'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});var c=$('cities');if(c)new MutationObserver(soon).observe(c,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
 new MutationObserver(soon).observe($('eat'),{childList:true});var n=0,iv=setInterval(function(){var d=$('dodo');if(d){clearInterval(iv);new MutationObserver(soon).observe(d,{childList:true});soon()}else if(++n>60)clearInterval(iv)},200);soon();return true}
var k=0;(function e(){if(!hook()&&++k<80)setTimeout(e,200)})();
})();
