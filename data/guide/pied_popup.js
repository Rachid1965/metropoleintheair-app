/* Bas de page allégé (27/12/2026, demande de Christophe : « Le bas de page est trop grand. Fais un lien cliquable avec pop up »).
   Garde la ligne MetropoleInTheAir et le © ; sources, DATAtourisme / OpenAgenda et mentions passent dans une fenêtre,
   ouverte par « ⓘ Sources, données et mentions légales › ». Le texte reste celui que le guide écrit dans #ftsrc, #ftdt, #ftqf
   et #ftnote (mis à jour à chaque changement de ville ou de langue). Pour annuler : retirer la ligne pied_popup.js de coeur.js. */
(function(){
if(window.itaPied)return;window.itaPied=1;
var TX={fr:['Sources, données et mentions légales','Fermer'],en:['Sources, data and legal notice','Close'],nl:['Bronnen, gegevens en juridische vermeldingen','Sluiten'],de:['Quellen, Daten und Impressum','Schließen'],es:['Fuentes, datos y aviso legal','Cerrar']};
var IDS=['ftsrc','ftdt','ftqf','ftnote'];
function lang(){var l=(document.documentElement.lang||'fr').slice(0,2).toLowerCase();return TX[l]?l:'fr'}
var CSS='#ftsrc,#ftdt,#ftqf,#ftnote{display:none!important}'+
 '#ftPlus{background:none;border:0;padding:0;margin:2px 0 4px;color:#e3c171;font:inherit;font-size:11px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.95;text-align:left}#ftPlus:hover,#ftPlus:focus-visible{opacity:1}'+
 '#ftPop{position:fixed;inset:0;z-index:99999;background:rgba(5,12,30,.72);display:flex;align-items:center;justify-content:center;padding:16px}'+
 '#ftPop .bx{background:#0f1d3a;color:#f3ead6;border:1px solid #c9a24a;border-radius:14px;max-width:640px;width:100%;max-height:80vh;overflow:auto;padding:20px 22px;font-size:14px;line-height:1.5;box-shadow:0 10px 40px rgba(0,0,0,.5);text-align:left}'+
 '#ftPop h3{margin:0 0 10px;color:#e3c171;font:600 18px Gelasio,Georgia,serif}#ftPop p{margin:0 0 10px}#ftPop a{color:#e3c171}'+
 '#ftPop .x{float:right;margin:0 0 8px 10px;background:#c9a24a;color:#0f1d3a;border:0;border-radius:20px;padding:5px 14px;font-weight:600;cursor:pointer}';
function open(){var t=TX[lang()],o=document.createElement('div');o.id='ftPop';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',t[0]);
 var h='<div class="bx"><button class="x" type="button">'+t[1]+' ✕</button><h3>'+t[0]+'</h3>';
 IDS.forEach(function(id){var p=document.getElementById(id);if(p&&p.innerHTML.trim())h+='<p>'+p.innerHTML+'</p>'});
 o.innerHTML=h+'</div>';document.body.appendChild(o);
 var close=function(){o.remove();document.removeEventListener('keydown',k);var b=document.getElementById('ftPlus');if(b)b.focus()};
 var k=function(e){if(e.key==='Escape')close()};
 o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))close()});document.addEventListener('keydown',k);
 o.querySelector('.x').focus()}
function go(){var w=document.querySelector('footer.ft .w');if(!w)return;
 if(!document.getElementById('ftPiedCss')){var s=document.createElement('style');s.id='ftPiedCss';s.textContent=CSS;document.head.appendChild(s)}
 var b=document.getElementById('ftPlus'),t=TX[lang()];
 if(!b){var first=w.querySelector('p');if(!first)return;b=document.createElement('button');b.type='button';b.id='ftPlus';b.addEventListener('click',open);first.after(b)}
 var txt='ⓘ '+t[0]+' ›';if(b.textContent!==txt)b.textContent=txt}
go();var n=0,iv=setInterval(function(){go();if(++n>40)clearInterval(iv)},500);
new MutationObserver(function(){go()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
