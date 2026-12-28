/* © 2026 MetropoleInTheAir. Tous droits réservés, sauf données ouvertes et éléments de tiers (voir LICENSE.md). */
/* Mention de droits en bas du guide, de l'accueil de l'appli, de l'appli lilloise et des pages du site (22/12/2026, accord de Christophe). 5 langues. */
(function(){
if(window.itaDR)return;window.itaDR=1;
var T={"fr":["Reproduction interdite, sauf données ouvertes.","Mentions légales"],"en":["Reproduction prohibited, except open data.","Legal notice"],"nl":["Overname verboden, behalve open data.","Juridische informatie"],"de":["Vervielfältigung untersagt, ausgenommen offene Daten.","Rechtliche Hinweise"],"es":["Prohibida la reproducción, salvo los datos abiertos.","Aviso legal"]},U='https://www.metropoleintheair.com/mentions-legales';
function lg(){var q=null;try{q=new URLSearchParams(location.search).get('lang')||localStorage.getItem('ita-lang')}catch(e){}q=String(q||document.documentElement.lang||'fr').slice(0,2);return T[q]?q:'fr'}
function go(n){
 /* site Squarespace : le bandeau .ita-foot peut arriver après nous */
 if(document.getElementById('siteWrapper')&&!document.querySelector('.ita-foot')&&(n|0)<20)return void setTimeout(function(){go((n|0)+1)},250);
 /* 28/12/2026, Christophe : le lien « Recevoir le guide » du bas du site n'a plus lieu d'être */
 document.querySelectorAll('.ita-foot nav a[href^="/abonnement"]').forEach(function(x){x.remove()});
 if(window.top!==window.self||document.getElementById('droits'))return;
 var l=lg(),t=T[l],g=document.querySelector('.ita-foot .w')||document.querySelector('footer.ft .w'),p=document.createElement(g?'p':'div');
 p.id='droits';
 var a=document.createElement('span'),b=document.createElement('span'),c=document.createElement('a');
 a.setAttribute('translate','no');a.className='notranslate';a.textContent='© 2026 MetropoleInTheAir.';b.textContent=t[0];c.textContent=t[1];c.href=U+(l==='fr'?'':'?lang='+l);
 p.append(a,' ',b);
 if(g){g.appendChild(p);return} /* le guide et le bandeau du site (.ita-foot) ont déjà leur lien « Mentions légales » */
 p.append(' ',c);
 p.style.cssText='box-sizing:border-box;padding:16px 20px;text-align:center;font:13px/1.5 system-ui,-apple-system,sans-serif;background:#0b1d3a;color:#f5ecd6;position:relative';c.style.cssText='color:#e9c46a;text-decoration:underline';
 var s=document.getElementById('siteWrapper');(s||document.body).appendChild(p)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){go(0)});else go(0);
})();
