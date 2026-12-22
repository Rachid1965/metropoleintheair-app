/* ESSAI CACHÉ (22/12/2026) : New York en bleu, blanc et orange. Chargé par coeur.js seulement avec le lien d'aperçu ;
   s'applique quand New York est choisie, et rend les couleurs du guide dès qu'on change de ville. */
(function(){
if(window.itaNYC)return;window.itaNYC=1;
var BL='#003884',BF='#00285f',OR='#ff6600',OT='#ff8a3d',on=false,t=0,mc=null;
function ch(s){return s
 .replace(/(background(?:-color)?:\s*)(?:#e9c46a|var\(--gold\))/gi,'$1'+OR)
 .replace(/(^|[;{\s"'])(color:\s*)(?:#0b1d3a|var\(--navy\))/gi,'$1$2#0B1D3B')
 .replace(/#0b1d3a/gi,BL).replace(/#16376b/gi,BF).replace(/#e9c46a/gi,OT).replace(/#f5ecd6/gi,'#ffffff')
 .replace(/233,\s*196,\s*106/g,'255,138,61').replace(/245,\s*236,\s*214/g,'255,255,255').replace(/11,\s*29,\s*58/g,'0,56,132').replace(/#c99a2e/gi,OT).replace(/201,\s*154,\s*46/g,'255,138,61')}
function ap(){t=0;
 var b=document.querySelector('#mets [data-m][aria-pressed=true]'),n=!!b&&b.dataset.m==='newyork';
 if(!n&&!on)return;on=n;
 document.querySelectorAll('style').forEach(function(s){
  if(n){if(s.itaO==null||s.textContent!==s.itaN){var o=s.textContent,c=ch(o);if(c!==o){s.itaO=o;s.itaN=c;s.textContent=c}}}
  else if(s.itaO!=null){if(s.textContent===s.itaN)s.textContent=s.itaO;s.itaO=null}});
 ['style','stroke','fill'].forEach(function(a){document.querySelectorAll('['+a+']').forEach(function(e){
  var k='itaA'+a,v=e.getAttribute(a);
  if(n){if(v!==e[k+'n']){var c=ch(v);if(c!==v){e[k]=v;e.setAttribute(a,c);e[k+'n']=e.getAttribute(a)}}}
  else if(e[k]!=null){if(v===e[k+'n'])e.setAttribute(a,e[k]);e[k]=e[k+'n']=null}})});
 var m=document.querySelector('meta[name=theme-color]');if(m){if(!mc)mc=m.content;m.content=n?BL:mc}
 var f=document.getElementById('itaNYf');
 if(n&&!f){f=document.createElement('style');f.id='itaNYf';f.textContent='.app-bar{border-bottom:4px solid;border-image:linear-gradient(90deg,#1f6fe0 33.3%,#fff 33.3% 66.6%,'+OR+' 66.6%) 1}';document.head.appendChild(f)}
 else if(!n&&f)f.remove()}
new MutationObserver(function(){if(!t)t=setTimeout(ap,40)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
ap();
})();
