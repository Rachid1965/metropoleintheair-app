/* 26/12/2026 : mention « Appli indépendante » dans les 5 langues, pour toutes les applis de ville (bloc #indep ou .indep du pied de page).
   Le texte français de la page fait foi ; il est lu une fois, puis traduit phrase par phrase selon la langue affichée. */
(function(){if(window.itaIndep)return;window.itaIndep=1;
var R=[
[/^Appli indépendante, non éditée par la Ville de Lille ni par la Métropole européenne de Lille\.$/,"Independent app, not published by the City of Lille or the Lille European Metropolis.","Onafhankelijke app, niet uitgegeven door de stad Lille of de metropool Lille (MEL).","Unabhängige App, weder von der Stadt Lille noch von der Métropole européenne de Lille herausgegeben.","App independiente, no editada por la ciudad de Lille ni por la Metrópoli europea de Lille."],
[/^Appli indépendante, non éditée par les communes de Cornouaille\.$/,"Independent app, not published by the towns of Cornouaille.","Onafhankelijke app, niet uitgegeven door de gemeenten van Cornouaille.","Unabhängige App, nicht von den Gemeinden der Cornouaille herausgegeben.","App independiente, no editada por los municipios de Cornouaille."],
[/^Appli indépendante, non éditée par la Ville de (.+)\.$/,"Independent app, not published by the municipality of $1.","Onafhankelijke app, niet uitgegeven door de gemeente $1.","Unabhängige App, nicht von der Stadt $1 herausgegeben.","App independiente, no editada por el Ayuntamiento de $1."],
[/^Emblème dessiné pour l['’]appli \(ce n['’]est pas le blason de la ville\)\.$/,"Emblem drawn for the app (it is not the town's coat of arms).","Embleem getekend voor de app (niet het wapen van de stad).","Emblem eigens für die App gezeichnet (nicht das Stadtwappen).","Emblema dibujado para la app (no es el escudo de la ciudad)."],
[/^Blason dessiné d['’]après les armes de la ville\.$/,"Coat of arms drawn after the town's arms.","Wapen getekend naar het stadswapen.","Wappen nach dem Stadtwappen gezeichnet.","Escudo dibujado a partir de las armas de la ciudad."]];
var I={en:1,nl:2,de:3,es:4},el=null,src='',p=null;
function phr(s,k){for(var i=0;i<R.length;i++)if(R[i][0].test(s))return s.replace(R[i][0],R[i][k]);return null}
function go(){if(!el){el=document.querySelector('footer #indep,footer .indep,#indep');if(!el)return;src=el.textContent.trim().replace(/\s+/g,' ');p=src.match(/[^.]+\./g);if(!p||!/^Appli indépendante/.test(src)){p=null;return}
p=p.map(function(x){return x.trim()})}
if(!p)return;var k=I[(document.documentElement.lang||'fr').slice(0,2)],t=src;
if(k){var a=p.map(function(x){return phr(x,k)});if(a.indexOf(null)>=0)return;t=a.join(' ')}
if(el.textContent!==t)el.textContent=t}
function d(){go();new MutationObserver(function(){setTimeout(go,60)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});setTimeout(go,1500)}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',d):d()})();
