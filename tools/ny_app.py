#!/usr/bin/env python3
"""Agendas des applis NewYorkInTheAir (data/live/nyc.json), LondonInTheAir (london.json) et BruxellesInTheAir (bruxelles.json), tirés des éditions newyork, londres et bruxelles du guide.
Même format que les autres applis de ville, avec en plus : [15] « quand » et [16] prix, chacun en [fr,en,nl,de,es].
Lancé par guide.yml après chaque changement des données ; à la main : python3 tools/ny_app.py"""
import datetime as dt, json, re
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data'
TOUT = json.loads((D / 'guide' / 'trad.json').read_text('utf-8'))['TRAD']; STN = json.loads((D / 'guide' / 'st.json').read_text('utf-8'))['ST']
# clé de l'appli : (édition du guide, fuseau, anglais d'Amérique, nom)
APPS = {'nyc': ('newyork', 'America/New_York', True, 'NewYorkInTheAir'), 'london': ('londres', 'Europe/London', False, 'LondonInTheAir'), 'bruxelles': ('bruxelles', 'Europe/Brussels', False, 'BruxellesInTheAir'), 'baltimore': ('baltimore', 'America/New_York', True, 'BaltimoreInTheAir')}
M = 'January February March April May June July August September October November December'.split(); RM = '|'.join(M)
US = {'theatre': 'theater', 'theatres': 'theaters', 'centre': 'center', 'colour': 'color', 'colours': 'colors', 'programme': 'program', 'programmes': 'programs', 'neighbourhood': 'neighborhood', 'neighbourhoods': 'neighborhoods', 'organiser': 'organizer', 'organisers': 'organizers', 'jewellery': 'jewelry', 'favourite': 'favorite', 'favourites': 'favorites', 'travelling': 'traveling'}
def us(s):  # anglais d'Amérique : dates (mois d'abord) et orthographe ; les noms propres (majuscule) ne changent pas
    J = r'(\d{1,2}(?:st|nd|rd|th)?(?:(?: to | and |, | – |–|-)\d{1,2})*)'
    s = re.sub(r'\b' + J + r'/(0[1-9]|1[0-2])(?:/(20\d\d))?\b', lambda m: M[int(m[2]) - 1] + ' ' + m[1] + (', ' + m[3] if m[3] else ''), s)
    s = re.sub(r'\b' + J + ' (' + RM + r')(?: (20\d\d))?\b', lambda m: m[2] + ' ' + m[1] + (', ' + m[3] if m[3] else ''), s)
    return re.sub(r'\b[a-z]+\b', lambda m: US.get(m[0], m[0]), s)
def fabrique(cle, ed, fuseau, usa, nom):
    g = json.loads((D / 'guide' / (ed + '.json')).read_text('utf-8')); S = STN.get(ed, {}).get('p', {})
    q = Path(__file__).resolve().parent / ('quartiers_' + cle + '.json')
    if q.exists():  # quartiers propres à l'appli
        for k, z in json.loads(q.read_text('utf-8')).items():
            if k in g['P']: g['P'][k][1] = z
    auj = dt.datetime.now(ZoneInfo(fuseau)).date().isoformat(); debut = '2026-12-22'; ev = []
    def tr(s, l, dit=''):
        if not s: return ''
        v = dit or TOUT[l].get(s, s); return us(v) if usa and l == 'en' else v
    def cinq(s): return [s] + [tr(s, l) for l in ('en', 'nl', 'de', 'es')] if s else 0
    def pose(d, h, t, p, prix, libre, fam, typ, fin, quand='', en='', nl=''):
        if (fin or d) < auj or p not in g['P']: return
        ev.append([d, h, t, p, prix, libre, fam, typ, 0, fin, tr(t, 'en', en), tr(t, 'nl', nl), '', tr(t, 'de'), tr(t, 'es'), cinq(quand), cinq(prix)])
    for e in g["E"]:
        e = list(e) + [""] * (10 - len(e)); e[0] = e[0] if len(str(e[0])) > 2 else "2026-12-" + str(e[0]).zfill(2)  # anciennes lignes de Bruxelles : jour de décembre 2026, sans année
        pose(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[9] or "", '', *(list(e[10:12]) + ['', ''])[:2])
    af = D / 'live' / ('_auto_' + cle + '.json')
    if af.exists():  # rendez-vous automatiques (tools/live_baltimore.py) : après ceux du guide, sans doublon même jour et même lieu
        deja = {(e[0], e[3]) for e in ev}; deja_t = {(e[0], e[2].lower()) for e in ev}
        for a in json.loads(af.read_text('utf-8')).get('events', []):
            k = a.get('k')
            if not k:
                if not a.get('ll'): continue
                k = 'auto_' + re.sub(r'[^a-z0-9]+', '', a['lieu'].lower())[:24]
                if k not in g['P']:
                    la, lo = a['ll']; q = min(g['C'], key=lambda c: (g['C'][c][1] - la) ** 2 + (g['C'][c][2] - lo) ** 2)
                    g['P'][k] = [a['lieu'], q, la, lo]
            if (a['d'], k) in deja or (a['d'], a['t'].lower()) in deja_t: continue
            t = a['t']; m = re.match(r'^(Baseball|Hockey NHL) : (.+?) – (.+)$', t)
            en = ({'Baseball': 'Baseball: ', 'Hockey NHL': 'NHL hockey: '}[m[1]] + m[2] + ' vs ' + m[3]) if m else t
            nl = ({'Baseball': 'Honkbal: ', 'Hockey NHL': 'IJshockey NHL: '}[m[1]] + m[2] + ' – ' + m[3]) if m else t
            pose(a['d'], a['h'], t, k, '', a.get('g', 0), a.get('fam', 0), a.get('type', 'spec'), a.get('fin', ''), '', en, nl)
            deja.add((a['d'], k))
    for k in g['K']: pose(debut, '', k[0], k[1], k[3], k[4], k[5], k[6], k[8] or '2027-12-31', k[2])  # en continu
    for x in g['X']: pose(debut, '', x[0], x[1], '', 1 if 'gratuit' in x[0].lower() else 0, 0, 'expo', x[4] or '2027-12-31', '' if x[4] and ' · ' not in x[2] else x[2])
    ev.sort(key=lambda e: (e[0], e[1] or '99', e[2]))
    f = D / 'live' / (cle + '.json'); old = json.loads(f.read_text('utf-8')) if f.exists() else {}
    tf = [[t[0], cinq(t[1]), cinq(t[2]), cinq(t[3]), t[4], t[5]] for t in g['TF'] if not t[5] or t[5] >= auj]
    j = {'metro': cle, 'source': 'MetropoleInTheAir, édition ' + g.get('meta', {}).get('name', {'londres': 'Londres', 'bruxelles': 'Bruxelles'}.get(ed, ed)), 'tf': tf, 'events': ev, 'places': g['P'], 'st': {k: v for k, v in S.items() if k in g['P']}}
    if {k: old.get(k) for k in j} != j:
        f.write_text(json.dumps({'generated': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M+00:00'), **j}, ensure_ascii=False, separators=(',', ':')) + '\n', 'utf-8')
    print(nom, ':', len(ev), 'événements,', len(j['places']), 'lieux')
for cle, a in APPS.items(): fabrique(cle, *a)
