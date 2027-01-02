/* Recherche dans toute la base (demande de Christophe, 20/12/2026) : en plus des rendez-vous, expositions et « en continu »
   déjà cherchés par le guide (renderKW), ajoute aux résultats les temps forts, les restaurants (bonnes tables et sélection de la
   semaine), les hôtels et chambres d'hôtes (Où dormir) et les lieux. Chargé par compteur.js (guide du site et de l'appli). */
(function(){
if(window.itaTOUT)return;var IN=function(k,c){return k===c||!!(window.itaTER[c]&&window.itaTER[c].k.indexOf(k)>=0)};window.itaTOUT=1;
var B=/^app\./.test(location.hostname)?'/':'https://app.metropoleintheair.com/';
var HOT=null,RS=null,MOT='restaurants restos manger eat eten essen comer restaurantes';
function J(u,f){fetch(B+u,{cache:'no-cache'}).then(function(r){return r.json()}).then(f).catch(function(){})}
J('data/guide/_hotels.json',function(j){HOT=j});J('data/guide/_restos_semaine.json',function(j){RS=j});
var LB={fr:['Temps fort · ','Restaurant · ','Hôtel · ','Lieu · ','rendez-vous à venir','Site'],en:['Highlight · ','Restaurant · ','Hotel · ','Venue · ','upcoming events','Website'],
 nl:['Hoogtepunt · ','Restaurant · ','Hotel · ','Locatie · ','komende activiteiten','Website'],de:['Höhepunkt · ','Restaurant · ','Hotel · ','Ort · ','kommende Termine','Website'],
 es:['Destacado · ','Restaurante · ','Hotel · ','Lugar · ','próximos eventos','Web']};
function lg(){var q='';try{q=(typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||''}catch(e){}q=String(q||'fr').slice(0,2);return LB[q]?q:'fr'}
function N(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function X(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cur(){var b=document.querySelector('#mets [data-m][aria-pressed=true]');return b?b.dataset.m:'lille'}
function maps(q){return 'https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(q)}
function extra(q,v){
 var m=cur(),G=window.ITA_G||{},d=m==='lille'?G:(G.DS&&G.DS[m])||null;if(!d)return {h:'',n:0};
 var L=lg(),t=LB[L],k={fr:0,en:1,nl:2,de:3,es:4}[L],w=N(q).split(/\s+/).filter(Boolean),ok=function(s){var h=N(s);return w.every(function(x){return h.indexOf(x)>=0})};
 var C=d.C||{},cn=function(c){return C[c]?C[c][0]:''},TT=function(s){var D=(G.TRAD||{})[L];return (L!=='fr'&&D&&D[s])||s},seen={},out=[];
 var town=function(c){return cn(c)||c};
 // temps forts
 (d.TF||[]).forEach(function(f){if(v&&!IN(f[0],v))return;if(ok([f[1],TT(f[1]),f[2],TT(f[2]),f[3],cn(f[0])].join(' ')))out.push('<li class="itx"><b>'+X(t[0])+X(TT(f[1]))+'</b><div class="m">'+X(cn(f[0]))+' · '+X(TT(f[3]))+'</div></li>')});
 // restaurants : bonnes tables (R) + sélection de la semaine
 var rest=function(c,r,desc){var key=N(r[0]);if(seen['r'+key])return;seen['r'+key]=1;
  out.push('<li class="itx"><b>'+X(t[1])+X(r[0])+'</b><div class="m">'+X(r[1])+', '+X(town(c))+(desc?' · '+X(desc):'')+' <a class="go" target="_blank" rel="noopener" href="'+maps(typeof r[3]==='number'&&typeof r[4]==='number'?r[3].toFixed(6)+','+r[4].toFixed(6):r[0]+', '+String(r[1]).replace(/\s*\(.*\)$/,'')+', '+town(c))+'">'+X(TT('↗ Y aller'))+'</a></div></li>')};
 Object.keys(d.R||{}).forEach(function(c){if(v&&!IN(c,v))return;(d.R[c]||[]).forEach(function(r){if(ok([r[0],r[1],r[2],TT(r[2]),town(c),MOT].join(' ')))rest(c,r,TT(r[2]))})});
 var s=RS&&RS[m];if(s&&s.C)Object.keys(s.C).forEach(function(c){if(v&&!IN(c,v))return;s.C[c].forEach(function(r){if(ok([r[0],r[1],r[2],r[3],r[4],r[5],r[6],town(c),MOT].join(' ')))rest(c,r,r[2+k]||r[2])})});
 // hôtels
 var h=HOT&&HOT[m];if(h&&h.C)Object.keys(h.C).forEach(function(c){if(v&&!IN(c,v))return;h.C[c].forEach(function(r){if(!ok([r[0],r[1],r[2],r[3],r[4],r[5],r[6],town(c),'hotel hôtel chambre dormir'].join(' ')))return;
  out.push('<li class="itx"><b>'+X(t[2])+X(r[0])+'</b><div class="m">'+X(r[1])+', '+X(r[10]||town(c))+' · '+X(r[2+k]||r[2])+(r[9]?' <a class="go" target="_blank" rel="noopener" href="'+X(r[9])+'">'+X(t[5])+'</a>':'')+' <a class="go" target="_blank" rel="noopener" href="'+maps(r[0]+', '+r[1]+', '+(r[10]||town(c)))+'">'+X(TT('↗ Y aller'))+'</a></div></li>')})});
 // lieux (salles, musées…) avec le nombre de rendez-vous à venir
 var P=d.P||{},td=new Date().toISOString().slice(0,10),nb={};(d.E||[]).forEach(function(e){var a=String(e[0]);if((e[9]||a)>=td)nb[e[3]]=(nb[e[3]]||0)+1});
 Object.keys(P).filter(function(p){return (!v||IN(P[p][1],v))&&ok([P[p][0],town(P[p][1])].join(' '))}).slice(0,12).forEach(function(p){
  out.push('<li class="itx"><b>'+X(t[3])+X(P[p][0])+'</b><div class="m">'+X(town(P[p][1]))+(nb[p]?' · '+nb[p]+' '+X(t[4]):'')+' <a class="go" target="_blank" rel="noopener" href="'+maps(P[p][0]+', '+town(P[p][1]))+'">'+X(TT('↗ Y aller'))+'</a></div></li>')});
 return {h:out.join(''),n:out.length}}
function upd(){var fq=document.getElementById('fq'),res=document.getElementById('res');if(!fq||!res)return;var q=fq.value.trim();if(N(q).length<2||res.querySelector('.itx,.itx0'))return;
 var fv=document.getElementById('fv'),x;try{x=extra(q,fv?fv.value:'')}catch(e){console.warn('recherche_tout',e);return}
 if(!x.n){res.insertAdjacentHTML('beforeend','<li class="itx0" hidden></li>');return}
 var li=res.querySelectorAll('li'),only=li.length&&![].some.call(li,function(z){return z.querySelector('.m')&&!z.querySelector('.kwo')})&&/Rien|Nothing|Niets|Nichts|Nada/i.test(res.textContent);if(only)res.innerHTML='';
 res.insertAdjacentHTML('beforeend',x.h);var cnt=document.getElementById('cnt');
 if(cnt){var m0=cnt.textContent.match(/^(\d[\d\s\u202f]*)/),n=(m0?parseInt(m0[1].replace(/\D/g,''),10):0)+x.n;cnt.textContent=cnt.textContent.replace(/^\d[\d\s\u202f]*/,n+' ');if(n>1)cnt.textContent=cnt.textContent.replace(' résultat ',' résultats ').replace(' result ',' results ').replace(' resultaat ',' resultaten ').replace(' Ergebnis ',' Ergebnisse ').replace(' resultado ',' resultados ')}}
function hook(){var res=document.getElementById('res');if(!res)return false;new MutationObserver(function(){setTimeout(upd,0)}).observe(res,{childList:true});upd();return true}
if(!hook()){var n=0,iv=setInterval(function(){if(hook()||++n>60)clearInterval(iv)},250)}
})();
