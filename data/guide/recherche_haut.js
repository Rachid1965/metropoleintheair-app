/* Recherche en haut du guide (demandes de Christophe, 20/12/2026) : le titre MetropoleInTheAir et les lignes de présentation
   (sous-titre, ligne du numéro) sont masqués, et la rubrique « Je cherche une sortie » (#recherche) est placée juste après
   les tuiles des métropoles ; le menu « Toute la métropole » (doublon du champ « Où ? ») est masqué et sa phrase passe sous « Où ? ».
   Chargé par compteur.js : site ET appli. */
(function(){
if(window.itaHQ)return;window.itaHQ=1;
(function(){if(document.getElementById('itaEarly'))return;var s=document.createElement('style');s.id='itaEarly';s.textContent='header.top .mk,header.top h1,header.top #sub,header.top #dt,header.top .algs,#temps-forts,#q1,#q2,#frl,#cities{display:none!important}html:not(.ita-ok) #recherche,html:not(.ita-ok) #pour-vous,html:not(.ita-ok) #prefb,html:not(.ita-ok) header.top .geo,html:not(.ita-ok) section.sec,html:not(.ita-ok) footer{display:none!important}html:not(.ita-ok),html:not(.ita-ok) body,html:not(.ita-ok) .mita{background:#0b1d3a!important}html:not(.ita-ok) header.top .w{visibility:hidden}';(document.head||document.documentElement).appendChild(s);var G=(/^app\./.test(location.hostname)&&/^\/(index\.html)?$/.test(location.pathname))||/^\/metropoleintheair/.test(location.pathname);if(!G)document.documentElement.classList.add('ita-ok');setTimeout(function(){document.documentElement.classList.add('ita-ok')},5000)})();
function go(){var h=document.querySelector('header.top h1'),mets=document.getElementById('mets'),r=document.getElementById('recherche');
 if(!h||!mets||!r)return false;
 h.style.display='none';['sub','dt'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none'});
 var old=document.getElementById('hq');if(old&&old.form)old.form.remove();
  var pb=document.getElementById('prefb'),pv=document.getElementById('pour-vous');
 if(!document.getElementById('itaHQo')){var s3=document.createElement('style');s3.id='itaHQo';s3.textContent='header.top #prefb{margin:6px 0 0}header.top #pour-vous{margin:14px 0 0;padding:0;max-width:none}header.top #pour-vous>*{margin-left:0;margin-right:0}header.top #pour-vous .who{color:#d9d2bf!important}header.top #pour-vous .who b{color:#fff!important}header.top #pour-vous li>b{color:#14223b!important}';document.head.appendChild(s3)}
 // ordre (Christophe, 20/12/2026 vers 11 h 15) : tuiles, « Je cherche une sortie », « Mes envies », « Pour vous »
 var at=mets;[r,pb,pv].forEach(function(e){if(e){if(at.nextSibling!==e)at.parentNode.insertBefore(e,at.nextSibling);at=e}});
 if(!document.getElementById('itaHQr')){var st=document.createElement('style');st.id='itaHQr';st.textContent='header.top #recherche{margin:16px 0 8px;padding:0;max-width:none}header.top #recherche>.sr{margin:0}header.top #recherche h2{font-size:clamp(20px,6vw,28px)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:10px}';document.head.appendChild(st)}
 // menu « Toute la métropole » (créé par allege.js) : doublon du champ « Où ? » de la recherche -> masqué ;
 // la phrase sur le choix de la ville passe sous le champ « Où ? »
 if(!document.getElementById('itaHQs')){var s2=document.createElement('style');s2.id='itaHQs';s2.textContent='header.top .algs{display:none!important}#recherche .geo{margin:6px 0 2px;font-size:13px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';document.head.appendChild(s2)}
 var g=document.querySelector('header.top .geo')||r.querySelector('.geo'),f=r.querySelector('.f');if(g&&f&&g.previousElementSibling!==f)f.parentNode.insertBefore(g,f.nextSibling);
 if(g&&!g.itaShort){g.itaShort=1;var SH={fr:"Dans l'appli, la ville se choisit toute seule.",en:'In the app, your town is picked automatically.',nl:'In de app wordt uw stad automatisch gekozen.',de:'In der App wird Ihre Stadt automatisch gewählt.',es:'En la app, su ciudad se elige sola.'};
  var fix=function(){var l='fr';try{l=String((typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||'fr').slice(0,2)}catch(e){}var t=SH[l]||SH.fr;if(g.textContent!==t)g.textContent=t};
  fix();new MutationObserver(fix).observe(g,{childList:true,characterData:true,subtree:true})}
 // « Où ? » : première option « Toute la métropole » raccourcie en « Métropole » (Christophe, 20/12/2026)
 var fv=document.getElementById('fv');if(fv&&!fv.itaMet){fv.itaMet=1;var MT={fr:'Métropole',en:'Metro area',nl:'Metropool',de:'Metropole',es:'Metrópoli'};
  var setm=function(){var o=fv.options[0];if(!o||o.value!=='')return;var l='fr';try{l=String((typeof LANG!=='undefined'&&LANG)||new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')||document.documentElement.lang||'fr').slice(0,2)}catch(e){}var t=MT[l]||MT.fr;if(o.text!==t)o.text=t};
  setm();new MutationObserver(setm).observe(fv,{childList:true,subtree:true,characterData:true})}
 // tout s'affiche d'un coup quand le compteur du haut est en place (sinon il fait remonter/descendre la recherche), au plus tard après 1,5 s
 var t0=Date.now(),rd=function(){if(document.querySelector('.cptT')||Date.now()-t0>1500)document.documentElement.classList.add('ita-ok');else setTimeout(rd,80)};rd();
 return true}
if(!go()){var n=0,iv=setInterval(function(){if(go()||++n>60)clearInterval(iv)},250)}
})();
