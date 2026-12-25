/* Haut de l'accueil remonté (demande de Christophe, 25/12/2026) : les 5 drapeaux sur une seule ligne en haut, en-tête resserré,
   « Choisissez votre ville » juste au-dessus des métropoles, visible dès l'ouverture. Accueil du site et de l'appli seulement. Chargé par coeur.js.
   Pour annuler : retirer la ligne accueil_haut.js de coeur.js. */
(function(){
if(window.itaAH)return;window.itaAH=1;
var TX={fr:['Choisissez votre ville','Votre langue'],en:['Choose your city','Your language'],nl:['Kies uw stad','Uw taal'],de:['Wählen Sie Ihre Stadt','Ihre Sprache'],es:['Elija su ciudad','Su idioma']};
var CSS='.mita .hero.itaH{padding:clamp(14px,2.2vw,26px) clamp(14px,4vw,44px) clamp(18px,3vw,36px)}'+
'.mita .hero.itaH .itaLg{margin:0 0 14px;padding:0;border:0;background:none;max-width:none}'+
'.mita .hero.itaH .itaLg .pf{flex-wrap:nowrap;justify-content:flex-end;margin:0;gap:8px}'+
'.mita .hero.itaH .itaLg .pf a span{white-space:nowrap;min-height:34px;box-sizing:border-box}.mita .hero.itaH .itaLg .pf a i{display:none;font-style:normal}'+
'.mita .hero.itaH .brand{flex-wrap:nowrap;gap:clamp(10px,2vw,20px)}.mita .hero.itaH .brand>div{min-width:0}.mita .hero.itaH .brand svg{width:clamp(46px,6vw,76px)}'+
'html .mita .hero.itaH h1.mt{font-size:clamp(20px,6.9vw,44px)!important}'+
'.mita .hero.itaH .tag{margin-top:6px;padding-top:6px;font-size:clamp(9px,1.3vw,13px);letter-spacing:clamp(.06em,.8vw,.24em)}'+
'.mita .hero.itaH .lead{font-size:clamp(16px,1.9vw,21px);margin:12px 0 0;max-width:none}'+
'.mita .hero.itaH .edx{margin-top:12px;display:flex;flex-direction:column}.mita .hero.itaH .edx .et{order:-2;font:600 clamp(21px,2.6vw,28px)/1.2 Gelasio,Georgia,serif;letter-spacing:0;text-transform:none;margin:0 0 4px}'+
'.mita .hero.itaH .edx .cptT{order:-1;margin-bottom:10px}.mita .hero.itaH .edx .cptT b{font-size:clamp(17px,2vw,22px)}'+
'@media(max-width:700px){.mita .hero.itaH .itaLg .pf{gap:6px}.mita .hero.itaH .itaLg .pf a{flex:1 1 0;min-width:0}.mita .hero.itaH .itaLg .pf a span{display:flex;justify-content:center;gap:5px;padding:6px 2px;font-size:clamp(11.5px,3.4vw,13px)}.mita .hero.itaH .itaLg .pf a b{display:none}.mita .hero.itaH .itaLg .pf a i{display:inline}}';
function go(){
 var e=document.querySelector('.mita .hero .edx');if(!e)return;var h=e.closest('.hero');if(h.classList.contains('itaH'))return;
 var f=h.querySelector('form.pick'),p=f&&f.querySelector('.pf'),on=p&&p.querySelector('a.on'),L=(on&&on.getAttribute('lang'))||'fr',t=TX[L]||TX.fr;
 var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);h.classList.add('itaH');
 var et=e.querySelector('.et');if(et)et.textContent='✦ '+t[0];
 if(!p)return;
 var lb=p.previousElementSibling;if(lb&&lb.classList.contains('pl'))lb.remove();
 [].forEach.call(p.querySelectorAll('a[lang]'),function(a){var sp=a.querySelector('span'),n=sp.textContent.trim(),g=sp.querySelector('svg');sp.textContent='';if(g)sp.appendChild(g);
  var b=document.createElement('b'),i=document.createElement('i');b.style.fontWeight='inherit';b.textContent=n;i.textContent=a.getAttribute('lang').toUpperCase();i.setAttribute('aria-hidden','true');sp.appendChild(b);sp.appendChild(i);
  a.setAttribute('aria-label',n);if(a===on)a.setAttribute('aria-current','true')});
 var w=document.createElement('div');w.className='pick itaLg notranslate';w.setAttribute('translate','no');w.setAttribute('role','group');w.setAttribute('aria-label',t[1]);w.appendChild(p);h.insertBefore(w,h.firstChild)}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();
