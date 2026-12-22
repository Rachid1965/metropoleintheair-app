/* Lien « Mentions légales » : ouvre toujours la page dans la langue affichée, français compris (remarque de Christophe, 22/12/2026).
   Sans ?lang=, la page du site prenait la dernière langue enregistrée sur www, ou celle du téléphone.
   Chargé par coeur.js (guide, accueil) et par data/sport/sport.js (applis de ville, appli lilloise). */
(function(){
if(window.itaLL)return;window.itaLL=1;
function lg(){var l=String(document.documentElement.lang||'fr').slice(0,2).toLowerCase();return ['fr','en','nl','de','es'].indexOf(l)<0?'fr':l}
function regle(a){var h=a.getAttribute('href')||'';if(!/\/mentions-legales(?=$|[?#])/.test(h))return;var n=h.replace(/[?#].*$/,'')+'?lang='+lg();if(n!==h)a.setAttribute('href',n)}
function ev(e){var a=e.target&&e.target.closest&&e.target.closest('a[href*="/mentions-legales"]');if(a)regle(a)}
['pointerdown','touchstart','mouseover','focusin','click'].forEach(function(t){window.addEventListener(t,ev,{capture:true,passive:true})});
function tous(){[].forEach.call(document.querySelectorAll('a[href*="/mentions-legales"]'),regle)}
if(document.readyState!=='loading')tous();else document.addEventListener('DOMContentLoaded',tous);setTimeout(tous,3000);
new MutationObserver(tous).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
