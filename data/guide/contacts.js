/* Bouton « 📞 Appeler » dans « Où manger » et « Où dormir » du guide (demande de Christophe du 21/12/2026).
   Numéros : data/guide/_contacts.json, tirés d'OpenStreetMap par tools/contacts.py (rapprochement nom + position).
   Chargé par compteur.js (pages du guide) et par l'appli lilloise (window.ITA_METRO = 'lille'). */
(function(){
if(window.__itaTel)return;window.__itaTel=1;
var BASE='https://app.metropoleintheair.com/data/guide/_contacts.json',D=null;
var LB={fr:'📞 Appeler',en:'📞 Call',nl:'📞 Bellen',de:'📞 Anrufen',es:'📞 Llamar'};
function n(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function metro(){if(window.ITA_METRO)return window.ITA_METRO;var b=document.querySelector('#mets button[aria-pressed="true"]'),m=b&&b.dataset.m;if(!m)try{m=localStorage.getItem('ita-metro')}catch(e){}return m||''}
function pose(){
 if(!D)return;var M=D[metro()]||{},l=(document.documentElement.lang||'fr').slice(0,2),lab=LB[l]||LB.fr;
 ['manger','dormir'].forEach(function(id){var s=document.getElementById(id);if(!s)return;
  s.querySelectorAll('p').forEach(function(p){var b=p.querySelector('b');if(!b)return;var k=n(b.textContent),v=M[k];
   var old=p.querySelector('a.itaTel');
   if(old&&(old.dataset.k!==k||!v||!v[0])){old.remove();old=null}
   if(old){if(old.textContent!==lab)old.textContent=lab;return}
   if(!v||!v[0])return;
   var a=document.createElement('a');a.className='go itaTel';a.dataset.k=k;a.href='tel:'+v[0].replace(/[^+\d]/g,'');a.textContent=lab;
   var go=p.querySelectorAll('a.go');var last=go[go.length-1];
   if(last){last.after(document.createTextNode(' '),a)}else{p.appendChild(document.createTextNode(' '));p.appendChild(a)}
  })})}
fetch(BASE,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){D=j;pose();setInterval(pose,1500)}).catch(function(){});
})();
