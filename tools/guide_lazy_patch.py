"""Chargement à la demande des éditions du guide (22/12/2026, demande de Christophe : « Go » pour alléger le guide).
Applique deux modifications au script du guide (bloc Squarespace / index.html / _guide_script.js) :
 1. LAZY : setMetro charge d'abord data/guide/ed/<ville>.<langue>.json si l'édition n'est qu'un résumé (lazy) ;
 2. LIVE : les rendez-vous automatiques (data/live) ne sont chargés que pour la métropole affichée.
Compatible avec l'ancien guide-data.js complet (aucune édition « lazy » : comportement inchangé).
Usage : python3 patch.py FICHIER  (modifie le fichier sur place ; ne fait rien s'il est déjà modifié)"""
import sys

p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if 'LAZY:START' in s:
    print('déjà modifié', p)
    sys.exit(0)

A = "Object.assign(DS,window.ITA_G.DS);"
assert s.count(A) == 1, 'ancre DS absente'
LAZY = A + r"""
/* LAZY:START — 22/12/2026 : éditions chargées à la demande (data/guide/ed/<ville>.<langue>.json), pour que le guide reste léger quelle que soit le nombre de villes */
const _LZB=/^app\./.test(location.hostname)?'':'https://app.metropoleintheair.com/';let _lzW='',_lzC=0;
const _setMetro0=setMetro;
function _lzLoad(m){const d=DS[m];if(!d||!d.lazy)return Promise.resolve();if(d._p)return d._p;
 d._p=fetch(_LZB+'data/guide/ed/'+m+'.'+LANG+'.json'+(d.v?'?v='+d.v:'')).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{d.E=j.E||[];if(j.P)Object.assign(d.P,j.P);if(j.T)for(const l in j.T){if(TRAD[l])Object.assign(TRAD[l],j.T[l])}delete d.lazy;delete _LC[m]}).catch(e=>{d._p=null;console.warn('édition',m,e)});return d._p}
setMetro=function(m){const d=DS[m];
 if(d&&d.lazy){_lzW=m;document.documentElement.classList.add('itaLz');mets.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
  _lzLoad(m).then(()=>{if(_lzW!==m)return;document.documentElement.classList.remove('itaLz');_setMetro0(m);
   if(!_lzC){_lzC=1;try{const qc=new URLSearchParams(location.search).get('c');if(qc&&C[qc]&&typeof setCity==='function')setCity(qc)}catch(e){}}
   try{window.__itaLive&&window.__itaLive(m)}catch(e){}});return}
 _lzW=m;document.documentElement.classList.remove('itaLz');_setMetro0(m);try{window.__itaLive&&window.__itaLive(m)}catch(e){}};
{const st=document.createElement('style');st.textContent='html.itaLz .mita section.sec,html.itaLz #temps-forts,html.itaLz #pv{opacity:.35;transition:opacity .2s}';document.head.appendChild(st)}
/* LAZY:END */"""
s = s.replace(A, LAZY)

B = "LIVE.forEach(m=>{fetch(BASE+'data/live/'+m+'.json'"
assert s.count(B) == 1, 'ancre LIVE absente'
i = s.index(B)
j = s.index('\n', i)
old = s[i:j]
assert old.endswith('.catch(()=>{})});'), old[-60:]
body = old[len('LIVE.forEach(m=>{'):-len('});')]
assert body.count('if(metro!==m)return;') == 1
body = body.replace('if(metro!==m)return;', 'if(metro!==m||(_lzW&&_lzW!==m))return;')
new = ("/* 22/12/2026 : rendez-vous automatiques chargés pour la métropole affichée seulement (puis à chaque changement) */\n"
       "const _lvD={};window.__itaLive=m=>{if(!LIVE.includes(m)||_lvD[m]||(DS[m]&&DS[m].lazy))return;_lvD[m]=1;" + body + "};\n"
       "window.__itaLive(_lzW||metro);")
s = s[:i] + new + s[j:]
open(p, 'w', encoding='utf-8').write(s)
print('modifié', p)
