/* Recherche par mot en haut du guide, à la place du titre MetropoleInTheAir et des lignes de présentation (demande de Christophe, 20/12/2026). Chargé par compteur.js : site ET appli. Le champ du haut remplit la recherche « Je cherche une sortie » du guide. */
(function(){if(window.itaHQ)return;window.itaHQ=1;})();
(function(){function go(){if(document.getElementById('hq'))return true;var h=document.querySelector('header.top h1'),fq=document.getElementById('fq');if(!h||!fq)return false;
var L=(typeof LANG!=='undefined'&&LANG)||document.documentElement.lang||'fr';L=String(L).slice(0,2);
var TX={fr:['Un mot : jazz, expo, enfants, un lieu…','Chercher'],en:['A word: jazz, exhibition, kids, a venue…','Search'],nl:['Een woord: jazz, expo, kinderen, een zaal…','Zoeken'],de:['Ein Wort: Jazz, Ausstellung, Kinder, ein Ort…','Suchen'],es:['Una palabra: jazz, expo, niños, un lugar…','Buscar']}[L]||null;TX=TX||['Un mot : jazz, expo, enfants, un lieu…','Chercher'];
['sub','dt'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none'});h.style.display='none';
var st=document.createElement('style');st.textContent='.hqbox{display:flex;gap:8px;margin:14px 0 10px;max-width:620px}.hqbox input{flex:1;min-width:0;font:16px Inter,sans-serif;padding:13px 16px;border-radius:26px;border:2px solid #e9c46a;background:#fff;color:#14223b}.hqbox button{border:0;border-radius:26px;padding:0 18px;background:#e9c46a;color:#0b1d3a;font:600 15px Inter,sans-serif;cursor:pointer}';document.head.appendChild(st);
var b=document.createElement('form');b.className='hqbox';b.setAttribute('role','search');b.innerHTML='<input id="hq" type="search" autocomplete="off" enterkeyhint="search"><button type="submit">🔎 '+TX[1]+'</button>';h.parentNode.insertBefore(b,h);
var q=document.getElementById('hq');q.placeholder=TX[0];q.setAttribute('aria-label',TX[0]);
var tm;function push(){fq.value=q.value;fq.dispatchEvent(new Event('input',{bubbles:true}))}
q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(push,250)});
b.addEventListener('submit',function(e){e.preventDefault();push();q.blur();var r=document.getElementById('recherche');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})});
fq.addEventListener('input',function(){if(document.activeElement===fq)q.value=fq.value});
return true}
if(!go()){var n=0,iv=setInterval(function(){if(go()||++n>40)clearInterval(iv)},250)}})();
