#!/usr/bin/env python3
"""Ajoute le compteur de rendez-vous à une appli de commune (index.html + version du cache dans sw.js).
Usage : python3 tools/ajouter_compteur.py <dossier du dépôt de l'appli>. Sans effet si le compteur est déjà là."""
import pathlib, re, sys
D = pathlib.Path(sys.argv[1]); p = D / 'index.html'; s = p.read_text(encoding='utf-8')
if 'function cpt(' in s:
    sys.exit('Compteur déjà présent, rien à faire.')
CSS = r""".cpt{text-align:center;font-size:14px;line-height:1.35;margin:12px 0 4px}.cpt b{font-family:Gelasio,Georgia,serif;font-size:27px;color:var(--gold)}.cpt span{opacity:.85;font-size:13px}.sheet .cpt b{color:var(--gold2)}
"""
FN = r"""// Compteur de rendez-vous (60 prochains jours), en haut de l'accueil et avant le choix des envies
function cpt(l){const s=new Set(),h=new Set();l.forEach(e=>{const k=e.d+'|'+String(e.t).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g,' ').trim();s.add(k);if(e.key===CFG.key)h.add(k)});
 const F=n=>n.toLocaleString({fr:'fr-FR',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES'}[L],{useGrouping:'always'}),c=esc(CFG.commune);
 const t={fr:['rendez-vous dans les 60 prochains jours','dont {n} '+esc(CFG.a)],en:['events in the next 60 days','including {n} in '+c],nl:['activiteiten in de komende 60 dagen','waarvan {n} in '+c],de:['Termine in den nächsten 60 Tagen','davon {n} in '+c],es:['eventos en los próximos 60 días','{n} de ellos en '+c]}[L];
 document.querySelectorAll('.cpt').forEach(x=>{x.innerHTML=s.size?'<b>'+F(s.size)+'</b> '+t[0]+(h.size?'<br><span>'+t[1].replace('{n}',F(h.size))+'</span>':''):''})}
"""
DIV = ' <div class="cpt" translate="no"></div>\n'
UP = ' const up=EVS.filter(e=>active(e,today,to60));\n'
for a, b in [(' <div class="prof" id="profTags"></div>', DIV + ' <div class="prof" id="profTags"></div>'),
             (' <div class="chips" id="chT"></div>', DIV + ' <div class="chips" id="chT"></div>'),
             ('function render(){\n', FN + 'function render(){\n'),
             (UP, UP + ' cpt(up.filter(e=>e.key===CFG.key||e.dist<=NEAR_KM));\n'),
             ('.hero p{', CSS + '.hero p{')]:
    if s.count(a) != 1:
        sys.exit('ERREUR : repère introuvable ou multiple, rien écrit : ' + a.strip())
    s = s.replace(a, b)
w = D / 'sw.js'; t = w.read_text(encoding='utf-8')
t2 = re.sub(r"const V='([a-z]+-v)(\d+)'", lambda m: "const V='%s%d'" % (m[1], int(m[2]) + 1), t, count=1)
if t2 == t:
    sys.exit('ERREUR : version du cache introuvable dans sw.js, rien écrit.')
p.write_text(s, encoding='utf-8'); w.write_text(t2, encoding='utf-8'); print('Compteur ajouté.')
