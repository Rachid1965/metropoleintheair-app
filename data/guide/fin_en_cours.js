/* Recherche par jour : un événement « en continu » déjà terminé à la date choisie n'est plus affiché (accord de Christophe, 22/12/2026).
   Le guide liste tous les « en continu » (K) quelle que soit la date ; ici on retire de #res ceux dont la date de fin (k[8]) est passée
   ce jour-là, ce week-end-là ou ce mois-là, et on corrige le nombre. Chargé par coeur.js (site et appli) et par lille/. */
(function(){
if(window.itaFIN)return;window.itaFIN=1;
var $=function(i){return document.getElementById(i)};
function iso(x){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)}
function fini(f,d){if(!f)return false;if(d.slice(0,2)==='M:')return f.slice(0,7)<d.slice(2);
 if(d==='W'){var x=new Date(),w=x.getDay();x.setDate(x.getDate()+(w===0?0:6-w));d=iso(x)}return /^\d{4}-/.test(d)&&f<d}
function passe(){var fd=$('fd'),res=$('res'),cnt=$('cnt'),fq=$('fq');if(!fd||!res||!fd.value||fq&&fq.value.trim().length>=2||res.querySelector('li.aut'))return;
 var G=window.ITA_G||{},b=document.querySelector('#mets [data-m][aria-pressed=true]'),m=b?b.dataset.m:'lille',d=m==='lille'?G:G.DS&&G.DS[m],F={},n=0;if(!d||!d.K)return;
 d.K.forEach(function(k){if(!fini(k[8],fd.value))return;F[k[0]]=1;Object.keys(G.TRAD||{}).forEach(function(l){var t=G.TRAD[l][k[0]];if(t)F[t]=1})});
 [].slice.call(res.children).forEach(function(li){var t=li.querySelector('b');if(!t)return;t=t.textContent;var i=t.indexOf(' · ');if(i>0&&F[t.slice(i+3)]){li.remove();n++}});
 if(n&&cnt)cnt.textContent=cnt.textContent.replace(/\d+(?=\D*$)/,function(x){return Math.max(0,x-n)})}
var k=0;(function h(){var r=$('res');if(!r){if(++k<80)setTimeout(h,150);return}new MutationObserver(passe).observe(r,{childList:true});passe()})();
})();
