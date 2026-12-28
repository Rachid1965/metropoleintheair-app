/* Démo « Weppes rurales » (copie de la démo Ma ville d'Annœullin) : la page en deux pavés.
   Pavé 1 « Annœullin » (toujours la commune seule) : Ma ville, Agenda, Ma ville durable, Associations.
   Pavé 2 « Sortir et découvrir » (suit le choix « Où ? ») : Où ?, Chercher, Pour vous, expos, Pas loin, manger, dormir, sport, proposer.
   Choix habitant / de passage (passage.js) : habitant = Mes villages en tête ; visiteur = Bienvenue, À découvrir, Agenda, et « Vos 10 mairies » en bas. */
(function(){
var P1=['maville','agenda','decouvrir'];
var P2=['zone','ou','chercher','pour-vous','expos','pas-loin','manger','dormir','sport','proposer'];
var TX={fr:['🏛️ Mes villages','Mairies, agenda, à découvrir.','🌍 Sortir et découvrir','Dans les 10 villages et autour : choisissez jusqu\'où.'],
en:['🏛️ My villages','Town halls, agenda, things to discover.','🌍 Go out and explore','In the 10 villages and around: choose how far.'],
nl:['🏛️ Mijn dorpen','Gemeentehuizen, agenda, ontdekken.','🌍 Uitgaan en ontdekken','In de 10 dorpen en omgeving: kies hoe ver.'],
de:['🏛️ Meine Dörfer','Rathäuser, Termine, Entdeckungen.','🌍 Ausgehen und entdecken','In den 10 Dörfern und Umgebung: wählen Sie, wie weit.'],
es:['🏛️ Mis pueblos','Ayuntamientos, agenda, descubrir.','🌍 Salir y descubrir','En los 10 pueblos y alrededores: elija hasta dónde.']};
function lg(){var l=String(document.documentElement.lang||'fr').slice(0,2);return TX[l]?l:'fr'}
var css=document.createElement('style');
css.textContent='.pave{margin:12px 12px 4px;padding:8px 14px;border-radius:14px;background:var(--brand,#1f3a8a);color:#fff}.pave b{display:block;font-size:17px;line-height:1.25}.pave span{display:block;font-size:13px;opacity:.9;margin-top:3px}.pave.p2{background:#0f766e}main>details.sec{margin-top:6px!important;margin-bottom:6px!important}.hero .bef{height:38px!important;margin-bottom:2px!important}.hero .langs{margin-bottom:6px!important}#itaShr{margin-bottom:4px!important}.hero #profTags:empty{display:none!important}.hero{padding-top:20px!important;padding-bottom:14px!important}header .s{white-space:nowrap;font-size:min(11.5px,2.75vw)!important}header>div:has(.s){min-width:0}footer{font-size:10.5px!important}#zone{margin-top:36px!important}';
document.head.appendChild(css);
function band(id,cls){var b=document.getElementById(id);if(!b){b=document.createElement('div');b.id=id;b.className='pave '+cls;b.setAttribute('translate','no');b.innerHTML='<b></b><span></span>'}return b}
var main,mo,B1=band('pave1','p1'),B2=band('pave2','p2');
function textes(){var t=TX[lg()];if(B1.parentNode)B1.remove();B2.firstChild.textContent=t[2];B2.lastChild.textContent=t[3]}
function voulu(){var vis=window.WPR_MODE==='visiteur',p1=vis?['wprMode','bienvenue','decouvrir','agenda']:['wprMode'].concat(P1),fin=vis?['maville']:['bienvenue'];
 var a=p1.map(function(i){return document.getElementById(i)}),b=[B2].concat(P2.map(function(i){return document.getElementById(i)}),fin.map(function(i){return document.getElementById(i)}));
 var l=a.concat(b);return l.filter(function(x){return x&&(x===B2||x.parentNode===main)})}
function ranger(){if(!main)return;var l=voulu(),kids=[].slice.call(main.children),ok=true,i;
 var cur=kids.filter(function(x){return l.indexOf(x)>=0});for(i=0;i<l.length;i++)if(cur[i]!==l[i]){ok=false;break}
 textes();var ch=document.getElementById('chercher'),cache=ch&&getComputedStyle(ch).display==='none';B2.style.display=cache?'none':'';var z=document.getElementById('zone');if(z&&cache)z.style.display='none';if(ok)return;if(mo)mo.disconnect();
 var ref=main.firstChild;for(i=0;i<l.length;i++){if(l[i]===ref)ref=ref.nextSibling;else main.insertBefore(l[i],ref)}
 if(mo)mo.observe(main,{childList:true})}
var tm;function plus_tard(){clearTimeout(tm);tm=setTimeout(ranger,30)}
function pied(){var b=document.getElementById('ftBtn'),a=document.getElementById('itaAaF');if(!b||!a||a.parentNode===b.parentNode)return;b.parentNode.appendChild(document.createTextNode(' · '));b.parentNode.appendChild(a);var sp=document.getElementById('instFoot');if(sp&&sp.lastChild&&sp.lastChild.nodeType===3)sp.lastChild.textContent='';}
function go(){pied();main=document.querySelector('main');if(!main)return;ranger();mo=new MutationObserver(plus_tard);mo.observe(main,{childList:true});
 document.addEventListener('mvmode',plus_tard);
 new MutationObserver(textes).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 addEventListener('load',ranger);setTimeout(ranger,1500);setTimeout(ranger,4000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
