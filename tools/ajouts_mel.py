"""Regroupe en un seul fichier les rendez-vous vérifiés à la main de la Métropole européenne de Lille (28/12/2026, demande de Christophe).

Lit data/ajouts/mel.json (appli InTheAirLille) et data/ajouts/<cle>.json de chaque commune de tools/communes_mel.json
(Annœullin, Roubaix… et toute future appli de commune de la MEL), écrit data/ajouts/_mel.json.
Les applis de commune de la MEL et l'appli InTheAirLille lisent ce seul fichier : un rendez-vous saisi une fois
apparaît dans sa commune, dans le « pas loin » des communes voisines et dans l'appli de la métropole."""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
com = json.load(open(os.path.join(R, 'tools', 'communes_mel.json'), encoding='utf-8'))
noms = ['mel'] + [c['cle'] for c in com]
out, vus, lus = [], set(), []
for n in noms:
    p = os.path.join(R, 'data', 'ajouts', n + '.json')
    if not os.path.exists(p):
        continue
    L = json.load(open(p, encoding='utf-8'))
    if not isinstance(L, list):
        continue
    lus.append('%s (%d)' % (n, len(L)))
    for e in L:
        if not isinstance(e, dict) or not e.get('d') or not e.get('t'):
            continue
        k = (e['d'], e['t'].strip().lower(), str(e.get('lieu', '')).strip().lower())
        if k in vus:
            continue
        vus.add(k)
        x = dict(e)
        x['liste'] = n
        out.append(x)
out.sort(key=lambda e: (e['d'], e.get('h') or ''))
dst = os.path.join(R, 'data', 'ajouts', '_mel.json')
txt = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
if not os.path.exists(dst) or open(dst, encoding='utf-8').read() != txt:
    open(dst, 'w', encoding='utf-8').write(txt)
print('_mel.json :', len(out), 'rendez-vous —', ', '.join(lus))
