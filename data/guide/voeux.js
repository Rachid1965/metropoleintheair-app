/* 1/01/2027 (Christophe : « il faut aussi qu'on donne nos vœux sur le site ») : ligne de vœux en haut de l'accueil, 5 langues.
   S'arrête seule le lundi 4 janvier 2027 à 0 h. Chargé par coeur.js. */
(function(){
if(/^\/algerie/.test(location.pathname)||/algerie/.test(location.hostname)||window.itaVX||new Date()>=new Date('2027-01-04T00:00:00+01:00'))return;window.itaVX=1;
var TX={fr:['Bonne année 2027 !','Votre première sortie, ce sera où ?'],en:['Happy New Year 2027!','Where will your first outing be?'],nl:['Gelukkig nieuwjaar 2027!','Waar gaat uw eerste uitje naartoe?'],de:['Frohes neues Jahr 2027!','Wohin geht Ihr erster Ausflug?'],es:['¡Feliz año 2027!','¿Adónde irá en su primera salida?']};
function lg(){var q=null;try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')}catch(e){}q=String(q||navigator.language||'fr').slice(0,2);return TX[q]?q:'fr'}
function pose(){var c=document.querySelector('.mita .hero .edx')||document.querySelector('header.top #mets');if(!c||!c.parentNode)return;var b=document.getElementById('itaVx'),l=lg();
 if(!b){b=document.createElement('p');b.id='itaVx';b.setAttribute('translate','no');b.innerHTML='<span aria-hidden="true">✨</span><strong></strong><em></em>'}
 if(b.nextElementSibling!==c)c.parentNode.insertBefore(b,c);if(b.dataset.l!==l){b.dataset.l=l;b.lang=l;b.children[1].textContent=TX[l][0];b.children[2].textContent=TX[l][1]}}
var s=document.createElement('style');s.textContent='#itaVx{display:flex!important;flex-wrap:wrap;align-items:baseline;gap:2px 10px;width:100%;box-sizing:border-box;margin:10px 0 12px!important;padding:10px 14px!important;border:1px solid #e9c46a;border-radius:14px;background:rgba(233,196,106,.14);color:#fff!important;font:600 16px/1.3 system-ui,-apple-system,sans-serif!important}#itaVx strong{color:#f6d382;font:700 20px/1.25 Gelasio,Georgia,serif}#itaVx em{font-style:italic;font-weight:500}';
document.head.appendChild(s);var n=0,iv=setInterval(function(){pose();if(++n>40)clearInterval(iv)},500);pose();
})();
