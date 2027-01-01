/* 1/01/2027 (Christophe) : ligne de vœux en haut des applis de ville, 5 langues. Chargé par data/a11y/a11y.js.
   S'arrête seule le lundi 4 janvier 2027 à 0 h. */
(function(){
if(window.itaVX||new Date()>=new Date('2027-01-04T00:00:00+01:00'))return;
if(/algerie|-plus|-porte|\/essai\//.test(location.pathname+location.hostname))return;var LI=/^MetropoleInTheAir-Lille/.test(document.title);if(!LI&&document.querySelector('.mita,header.top'))return; /* ni guide (data/guide/voeux.js), ni Algérie, ni démos */
var h=LI?document.querySelector('header.top .lgsw'):document.querySelector('.hero h1');if(!h)return;window.itaVX=1;
var TX={fr:['Bonne année 2027 !','Et votre première sortie ?'],en:['Happy New Year 2027!','And your first outing?'],nl:['Gelukkig nieuwjaar 2027!','En uw eerste uitje?'],de:['Frohes neues Jahr 2027!','Und Ihr erster Ausflug?'],es:['¡Feliz año 2027!','¿Y su primera salida?']};
var b=document.createElement('p');b.id='itaVx';b.setAttribute('translate','no');b.innerHTML='<span aria-hidden="true">✨</span><strong></strong><em></em>';
function dit(){var l=String(document.documentElement.lang||'fr').slice(0,2);if(!TX[l])l='fr';if(b.lang===l)return;b.lang=l;b.children[1].textContent=TX[l][0];b.children[2].textContent=TX[l][1]}
var s=document.createElement('style');s.textContent='#itaVx{display:flex!important;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:0 5px;width:fit-content;max-width:100%;box-sizing:border-box;margin:10px auto 8px!important;padding:5px 10px!important;border:1px solid #e9c46a;border-radius:999px;background:rgba(8,18,40,.55);color:#fff!important;font:600 13px/1.35 Inter,system-ui,sans-serif!important;position:relative;z-index:2;text-align:center}#itaVx strong{color:#ffe08a;font-weight:700}#itaVx em{font-style:italic;font-weight:500;color:#fff}';
document.head.appendChild(s);dit();h.parentNode.insertBefore(b,h);new MutationObserver(dit).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
