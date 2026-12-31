/* Bas de page allégé (27/12/2026, demande de Christophe : « Le bas de page est trop grand. Fais un lien cliquable avec pop up »).
   Garde la ligne MetropoleInTheAir et le © ; sources, DATAtourisme / OpenAgenda et mentions passent dans une fenêtre,
   ouverte par « ⓘ Sources, données et mentions légales › ». Le texte reste celui que le guide écrit dans #ftsrc, #ftdt, #ftqf
   et #ftnote (mis à jour à chaque changement de ville ou de langue). Pour annuler : retirer la ligne pied_popup.js de coeur.js. */
(function(){
if(window.itaPied)return;window.itaPied=1;
var TX={fr:['Sources, données et mentions légales','Fermer'],en:['Sources, data and legal notice','Close'],nl:['Bronnen, gegevens en juridische vermeldingen','Sluiten'],de:['Quellen, Daten und Impressum','Schließen'],es:['Fuentes, datos y aviso legal','Cerrar']};
var IDS=['ftsrc','ftdt','ftqf','ftnote'];
/* 31/12/2026 (Christophe) : texte réduit au strict minimum, sans détailler nos sources ni notre méthode ; attributions exigées par les licences conservées */
var MIN={fr:["Informations relevées auprès des organisateurs et de sources publiques ouvertes : DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda, données ouvertes des villes (ODbL), carte © contributeurs OpenStreetMap. Vérifiez auprès de l'organisateur avant de vous déplacer.","Mentions légales"],
en:["Information gathered from organisers and open public sources: DATAtourisme (Etalab Open Licence 2.0), OpenAgenda, cities' open data (ODbL), map © OpenStreetMap contributors. Please check with the organiser before you go.","Legal notice"],
nl:["Informatie verzameld bij organisatoren en open publieke bronnen: DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda, open data van steden (ODbL), kaart © OpenStreetMap-bijdragers. Controleer bij de organisator voordat je gaat.","Wettelijke vermeldingen"],
de:["Angaben von Veranstaltern und offenen öffentlichen Quellen: DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda, offene Daten der Städte (ODbL), Karte © OpenStreetMap-Mitwirkende. Bitte prüfen Sie vor dem Besuch beim Veranstalter.","Impressum"],
es:["Información recogida de los organizadores y de fuentes públicas abiertas: DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda, datos abiertos de las ciudades (ODbL), mapa © colaboradores de OpenStreetMap. Compruébelo con el organizador antes de ir.","Aviso legal"]};

function lang(){var l=(document.documentElement.lang||'fr').slice(0,2).toLowerCase();return TX[l]?l:'fr'}
var CSS='#ftsrc,#ftdt,#ftqf,#ftnote{display:none!important}footer.ft{padding:6px 0!important}footer.ft .w p{margin:1px 0!important}'+
 '#itaAaF.ftIn{display:inline!important;margin:0!important;min-height:0!important;font-size:inherit!important;line-height:inherit!important}'+
 '#ftPlus{background:none;border:0;padding:0;margin:1px 0;color:#e3c171;font:inherit;font-size:10px;line-height:1.3;text-decoration:underline;text-underline-offset:3px;cursor:pointer;opacity:.95;text-align:left}#ftPlus:hover,#ftPlus:focus-visible{opacity:1}'+
 '#ftPop{position:fixed;inset:0;z-index:99999;background:rgba(5,12,30,.72);display:flex;align-items:center;justify-content:center;padding:16px}'+
 '#ftPop .bx{background:#0f1d3a;color:#f3ead6;border:1px solid #c9a24a;border-radius:14px;max-width:640px;width:100%;max-height:80vh;overflow:auto;padding:20px 22px;font-size:14px;line-height:1.5;box-shadow:0 10px 40px rgba(0,0,0,.5);text-align:left}'+
 '#ftPop h3{margin:0 0 10px;color:#e3c171;font:600 18px Gelasio,Georgia,serif}#ftPop p{margin:0 0 10px}#ftPop a{color:#e3c171}'+
 '#ftPop .x{float:right;margin:0 0 8px 10px;background:#c9a24a;color:#0f1d3a;border:0;border-radius:20px;padding:5px 14px;font-weight:600;cursor:pointer}';
function open(){var t=TX[lang()],o=document.createElement('div');o.id='ftPop';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',t[0]);
 var h='<div class="bx"><button class="x" type="button">'+t[1]+' ✕</button><h3>'+t[0]+'</h3>';
 h+='<p>'+(MIN[lang()]||MIN.fr)[0]+' <a href="/mentions-legales">'+(MIN[lang()]||MIN.fr)[1]+'</a></p>';
 o.innerHTML=h+'</div>';document.body.appendChild(o);
 var close=function(){o.remove();document.removeEventListener('keydown',k);var b=document.getElementById('ftPlus');if(b)b.focus()};
 var k=function(e){if(e.key==='Escape')close()};
 o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.x'))close()});document.addEventListener('keydown',k);
 o.querySelector('.x').focus()}
function go(){var w=document.querySelector('footer.ft .w');if(!w)return;
 if(!document.getElementById('ftPiedCss')){var s=document.createElement('style');s.id='ftPiedCss';s.textContent=CSS;document.head.appendChild(s)}
 var b=document.getElementById('ftPlus'),t=TX[lang()];
 if(!b){var first=w.querySelector('p');if(!first)return;b=document.createElement('button');b.type='button';b.id='ftPlus';b.addEventListener('click',open);first.after(b)}
 var txt='ⓘ '+t[0]+' ›';if(b.textContent!==txt)b.textContent=txt;
 /* 27/12/2026, 17 h 10 (Christophe) : « Accessibilité » au même format, à la suite de l'adresse e-mail */
 var a=document.getElementById('itaAaF'),fp=w.querySelector('p');
 if(a&&fp&&a.parentNode!==fp){fp.appendChild(document.createTextNode(' · '));a.classList.add('ftIn');fp.appendChild(a)}}
go();var n=0,iv=setInterval(function(){go();if(++n>40)clearInterval(iv)},500);
new MutationObserver(function(){go()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

/* 27/12/2026 : le lien « par notre formulaire » (Proposer un événement) ouvre le formulaire dans la langue du guide */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="https://www.metropoleintheair.com/proposer-un-evenement"]');if(!a)return;var l='fr';try{l=(typeof LANG!=='undefined'&&LANG)||document.documentElement.lang||'fr'}catch(x){}l=String(l).slice(0,2).toLowerCase();a.href='https://www.metropoleintheair.com/proposer-un-evenement'+(/^(en|nl|de|es)$/.test(l)?'?lang='+l:'')},true);
