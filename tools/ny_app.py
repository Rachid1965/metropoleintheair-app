#!/usr/bin/env python3
"""Agenda de l'appli NewYorkInTheAir (data/live/nyc.json), tiré de l'édition New York du guide (data/guide/newyork.json).
Même format que les autres applis de ville, avec en plus : [15] « quand » et [16] prix, chacun en [fr,en,nl,de,es].
Lancé par guide.yml après chaque changement des données ; à la main : python3 tools/ny_app.py"""
import datetime as dt, json, re
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data'
g = json.loads((D / 'guide' / 'newyork.json').read_text('utf-8')); T = json.loads((D / 'guide' / 'trad.json').read_text('utf-8'))['TRAD']
S = json.loads((D / 'guide' / 'st.json').read_text('utf-8'))['ST']['newyork']['p']
auj = dt.datetime.now(ZoneInfo('America/New_York')).date().isoformat(); debut = '2026-12-22'
M = 'January February March April May June July August September October November December'.split(); RM = '|'.join(M)
US = {'theatre': 'theater', 'theatres': 'theaters', 'centre': 'center', 'colour': 'color', 'colours': 'colors', 'programme': 'program', 'programmes': 'programs', 'neighbourhood': 'neighborhood', 'neighbourhoods': 'neighborhoods', 'organiser': 'organizer', 'organisers': 'organizers', 'jewellery': 'jewelry', 'favourite': 'favorite', 'favourites': 'favorites', 'travelling': 'traveling'}
def us(s):  # anglais d'Amérique : dates (mois d'abord) et orthographe ; les noms propres (majuscule) ne changent pas
    J = r'(\d{1,2}(?:st|nd|rd|th)?(?:(?: to | and |, | – |–|-)\d{1,2})*)'
    s = re.sub(r'\b' + J + r'/(0[1-9]|1[0-2])(?:/(20\d\d))?\b', lambda m: M[int(m[2]) - 1] + ' ' + m[1] + (', ' + m[3] if m[3] else ''), s)
    s = re.sub(r'\b' + J + ' (' + RM + r')(?: (20\d\d))?\b', lambda m: m[2] + ' ' + m[1] + (', ' + m[3] if m[3] else ''), s)
    return re.sub(r'\b[a-z]+\b', lambda m: US.get(m[0], m[0]), s)
def tr(s, l):
    if not s: return ''
    v = T[l].get(s, s); return us(v) if l == 'en' else v
def cinq(s): return [s] + [tr(s, l) for l in ('en', 'nl', 'de', 'es')] if s else 0
ev = []
def pose(d, h, t, p, prix, libre, fam, typ, fin, quand=''):
    if (fin or d) < auj or p not in g['P']: return
    ev.append([d, h, t, p, prix, libre, fam, typ, 0, fin, tr(t, 'en'), tr(t, 'nl'), '', tr(t, 'de'), tr(t, 'es'), cinq(quand), cinq(prix)])
for e in g['E']: pose(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[9])
for k in g['K']: pose(debut, '', k[0], k[1], k[3], k[4], k[5], k[6], k[8] or '2027-12-31', k[2])  # en continu
for x in g['X']: pose(debut, '', x[0], x[1], '', 1 if 'gratuit' in x[0].lower() else 0, 0, 'expo', x[4] or '2027-12-31', '' if x[4] else x[2])
ev.sort(key=lambda e: (e[0], e[1] or '99', e[2]))
f = D / 'live' / 'nyc.json'; old = json.loads(f.read_text('utf-8')) if f.exists() else {}
j = {'metro': 'nyc', 'source': 'MetropoleInTheAir, édition New York', 'tf': [[t[0], cinq(t[1]), cinq(t[2]), cinq(t[3]), t[4], t[5]] for t in g['TF'] if not t[5] or t[5] >= auj], 'events': ev, 'places': {k: v for k, v in g['P'].items()}, 'st': {k: v for k, v in S.items() if k in g['P']}}
if {k: old.get(k) for k in j} != j:
    f.write_text(json.dumps({'generated': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M+00:00'), **j}, ensure_ascii=False, separators=(',', ':')) + '\n', 'utf-8')
print('NewYorkInTheAir :', len(ev), 'événements,', len(j['places']), 'lieux')
