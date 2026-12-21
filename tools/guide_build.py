#!/usr/bin/env python3
"""Assemble data/guide/*.json en data/guide/guide-data.js (window.ITA_G), lu par le guide du site
www.metropoleintheair.com/metropoleintheair et par l'appli principale.
Contrôles : JSON valide, clés attendues, nombre minimal de rendez-vous. En cas d'erreur, rien n'est écrit."""
import json, pathlib, sys
D = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'guide'
def load(n):
    try:
        return json.loads((D / (n + '.json')).read_text(encoding='utf-8'))
    except Exception as e:
        sys.exit('ERREUR %s.json : %s' % (n, e))
g = {}
g['TRAD'] = load('trad')['TRAD']
g['ST'] = load('st')['ST']
lille = load('lille')
for k in ('C', 'P', 'E', 'K', 'X', 'R', 'TF'):
    if k not in lille:
        sys.exit('ERREUR lille.json : clé %s absente' % k)
    g[k] = lille[k]
g['DS'] = {}
ORDRE = ['lyon', 'bruxelles', 'paris', 'londres', 'strasbourg', 'nantes', 'toulouse', 'bordeaux']
AUTRES = sorted(f.stem for f in D.glob('*.json') if f.stem not in ORDRE + ['lille', 'trad', 'st'] and not f.stem.startswith('_'))
MINI = {'lyon': 20, 'bruxelles': 20, 'paris': 20, 'londres': 20}  # éditions établies ; les nouvelles peuvent démarrer vides
for ed in [e for e in ORDRE if (D / (e + '.json')).exists()] + AUTRES:
    d = load(ed)
    for k in ('C', 'P', 'E'):
        if k not in d:
            sys.exit('ERREUR %s.json : clé %s absente' % (ed, k))
    g['DS'][ed] = d
# dates de fin de « En ce moment », « Expositions » et temps forts : complétées ici, appliquées à l'ouverture de la page (tools/fins.py)
import fins
for ed, d in [('lille', g)] + list(g['DS'].items()):
    for k, t in fins.completer(D / (ed + '.json'), d):
        if k != 'TF': print('Sans date de fin, restera affiché : %s %s %s' % (ed, k, t[:70]))
# sélection de restaurants de la semaine (_restos_semaine.json) : remplace R (carte, liste, traductions) jusqu'à la date « au »
try:
    import datetime as _dt
    SEM = json.loads((D / '_restos_semaine.json').read_text(encoding='utf-8')) if (D / '_restos_semaine.json').exists() else {}
    for ed, w in SEM.items():
        cible = g if ed == 'lille' else g['DS'].get(ed)
        if w.get('suivante') and _dt.date.today().isoformat() >= w['suivante']['du']: w = w['suivante']  # semaine préparée à l'avance
        if not cible or w.get('apercu') or _dt.date.today().isoformat() > w['au']: continue  # apercu : visible seulement avec ?restos=1
        cible['R'] = {**cible['R'], **{q: [[r[0], r[1], r[2], r[7], r[8]] for r in v] for q, v in w['C'].items() if q in cible['C']}}  # un quartier sans sélection garde sa liste habituelle
        g['ST'].setdefault(ed, {'p': {}})['r'] = {}  # les stations étaient rangées par numéro de ligne de l'ancienne liste
        for v in w['C'].values():
            for r in v:
                for i, l in enumerate(('en', 'nl', 'de', 'es')): g['TRAD'][l].setdefault(r[2], r[3 + i])
except Exception as e:
    print('ATTENTION : sélection de restaurants ignorée :', e)
# contrôles de cohérence
if len(g['E']) < 50 or any(len(g['DS'][e]['E']) < MINI.get(e, 0) for e in g['DS']):
    sys.exit('ERREUR : trop peu de rendez-vous, fichier non écrit')
for name, P, E in [('lille', g['P'], g['E'])] + [(e, g['DS'][e]['P'], g['DS'][e]['E']) for e in g['DS']]:
    for r in E:
        if not isinstance(r, list) or len(r) < 8:
            sys.exit('ERREUR %s : ligne E mal formée %r' % (name, r))
        if r[3] not in P:
            print('ATTENTION %s : lieu inconnu %r (%s)' % (name, r[3], r[2]))
out = 'window.ITA_G=' + json.dumps(g, ensure_ascii=False, separators=(',', ':')) + ';\n' + fins.FILTRE
# compteur de rendez-vous au-dessus du choix de la métropole (data/guide/compteur.js)
out += "(function(){var s=document.createElement('script');s.src='https://app.metropoleintheair.com/data/guide/compteur.js';s.async=true;document.head.appendChild(s)})();\n"
# guide allégé (adopté par Christophe le 20/12/2026) : style posé tout de suite pour éviter un clignotement, puis data/guide/allege.js
out += "(function(){var c=document.createElement('style');c.textContent='#q1,#q2,#frl,#temps-forts{display:none!important}';document.head.appendChild(c);var s=document.createElement('script');s.src='https://app.metropoleintheair.com/data/guide/allege.js';s.async=true;document.head.appendChild(s)})();\n"
(D / 'guide-data.js').write_text(out, encoding='utf-8')
# 21/12/2026 (Christophe) : l'appli ne charge que les traductions de sa langue (guide-data-fr.js… guide-data-es.js) ;
# le site garde guide-data.js complet. Même contenu, seules les traductions des autres langues sont vides.
_tr = g['TRAD']
for _l in ('fr', 'en', 'nl', 'de', 'es'):
    g['TRAD'] = {l: (_tr.get(l, {}) if l == _l else {}) for l in ('en', 'nl', 'de', 'es')}
    (D / ('guide-data-%s.js' % _l)).write_text('window.ITA_G=' + json.dumps(g, ensure_ascii=False, separators=(',', ':')) + out[out.index(';\n'):], encoding='utf-8')
g['TRAD'] = _tr
import datetime
(D / '_dernier_assemblage.txt').write_text(datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC') + ' : %d rendez-vous Lille, %s\n' % (len(g['E']), ', '.join('%s %d' % (e, len(g['DS'][e]['E'])) for e in g['DS'])), encoding='utf-8')
print('guide-data.js écrit : %d caractères, Lille %d, %s' % (len(out), len(g['E']), ', '.join('%s %d' % (e, len(g['DS'][e]['E'])) for e in g['DS'])))
import compteurs
try:
    compteurs.main()
except Exception as e:
    print('Compteurs non mis à jour :', e)  # le guide reste publié
