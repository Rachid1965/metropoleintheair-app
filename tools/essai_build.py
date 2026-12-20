#!/usr/bin/env python3
"""Prépare les données légères de la version d'essai du guide (essai/index.html) → essai/d/.
<ville>.json : les 35 prochains jours + ce qui est en cours ; <ville>-suite.json : le reste de l'année ;
<ville>-<langue>.json : traductions des textes français utiles à la ville.
Mêmes rendez-vous que le guide : data/guide/*.json + flux data/live/*.json, dédoublonnés comme dans compteurs.py."""
import datetime, html, json, re
from compteurs import EDS, NOW, R, dist, prep, sim
OUT = R.parent / 'essai' / 'd'
NLR = re.compile(r"concert|orchestr|r[ée]cital|jazz|op[ée]ra|ballet|danse|dance|cirque|circus|musique|music|\bDJ\b|festival|ch(œ|oe)ur|chorale|philharm|symphon|piano|quatuor|[ée]lectro|rock|gospel|carol|feu d.artifice|firework|illumination|lumi[eè]re|parade|d[ée]fil[ée]|march[ée]|braderie|patin|match|marathon|course|exposition|exhibition|mus[ée]e|museum|salon|foire|fair", re.I)
THR = re.compile(r"cont[ée]e|enqu[êe]te|investigation|storytell|\bvisite|\btour\b(?! de France)|\btalk\b|\bplay\b|reading|jeu de piste|escape|quiz|th[ée][aâ]tre|theatre|conf[ée]rence|lecture|\bconte|stand-up|seul en sc[èe]ne|humour|comedy|d[ée]bat|rencontre|club de lecture|guided tour", re.I)
TYPES = ('spec', 'fete', 'expo', 'cine', 'sport', 'atel')
def net(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', str(s or '')))).strip()
def nol(t, y):
    return not THR.search(t) and (y in ('expo', 'sport', 'fete') or bool(NLR.search(t)))
def num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)

def ville(m, ST, TRAD):
    d = json.loads((R / 'guide' / (m + '.json')).read_text(encoding='utf-8'))
    jour = NOW.strftime('%Y-%m-%d'); limite = (NOW + datetime.timedelta(days=35)).strftime('%Y-%m-%d')
    iso = lambda x: x if len(x) > 2 else '2026-12-' + x.zfill(2)
    P = dict(d['P']); st = dict(ST.get(m, {}).get('p', {})); E = []; by = {}; tr = {l: {} for l in TRAD}
    SRC = ['']
    def src(s):
        if s not in SRC: SRC.append(s)
        return SRC.index(s)
    for e in d['E']:
        e = list(e) + [''] * (13 - len(e))
        E.append([iso(e[0]), e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[9], 0])
        by.setdefault(iso(e[0]), []).append(prep(e[2]))
        if e[10]: tr['en'].setdefault(e[2], e[10])
        if e[11]: tr['nl'].setdefault(e[2], e[11])
    f = R / 'live' / (m + '.json'); gen = ''
    if f.exists():
        j = json.loads(f.read_text(encoding='utf-8')); gen = j.get('generated', ''); cle = {}
        longs = [prep(x[0]) for x in d.get('X', []) + d.get('K', [])]
        for k, v in j['places'].items():
            best, bd = None, 90
            for q, p in P.items():
                if p[1] == v[1] and len(p) > 3 and num(p[2]):
                    x = dist(p[2], p[3], v[2], v[3])
                    if x < bd: best, bd = q, x
            cle[k] = best or k
            if not best:
                P.setdefault(k, v)
                if (j.get('st') or {}).get(k): st.setdefault(k, j['st'][k])
        nom = {1: 'DATAtourisme', 2: 'OpenAgenda', 3: {'paris': 'Que faire à Paris', 'nantes': 'Nantes Métropole', 'bordeaux': 'Bordeaux Métropole'}.get(m, 'open data')}
        for r in j['events']:
            r = list(r) + [''] * (13 - len(r)); k = cle.get(r[3])
            if not k or P[k][1] not in d['C']: continue
            t = prep(r[2])
            if any(sim(x, t) for x in by.get(r[0], [])) or (r[9] and any(sim(x, t) for x in longs)): continue
            by.setdefault(r[0], []).append(t)
            s = net(r[12]); n = nom.get(r[8], 'open data'); lab = s if n.lower() in s.lower() else n + (' – ' + s if s else '')
            E.append([r[0], '' if r[1] == '00:00' else r[1], net(r[2]), k, '' if 'http' in str(r[4]) else net(r[4]), r[5], r[6], r[7], r[9], src(lab)])
            if r[10]: tr['en'].setdefault(net(r[2]), net(r[10]))
            if r[11]: tr['nl'].setdefault(net(r[2]), net(r[11]))
    E = [e for e in E if (e[8] or e[0]) >= jour and e[3] in P and P[e[3]][1] in d['C']]
    E.sort(key=lambda e: (e[0], e[1] or '99', e[2]))
    K = [k[:7] for k in d.get('K', []) if k[1] in P]; X = [x[:3] for x in d.get('X', []) if x[1] in P]
    def lieux(rows, deja=()):
        o = {}
        for k in rows:
            if k in o or k in deja: continue
            v = P[k]; s = st.get(k) or []
            o[k] = [v[0], v[1]] + ([round(v[2], 5), round(v[3], 5)] if len(v) > 3 and num(v[2]) and num(v[3]) else [None, None]) + ([s[0], s[1], s[2]] if len(s) > 2 else [])
        return o
    def ligne(e):
        y = e[7] if e[7] in TYPES else 'spec'
        return [e[0], e[1], e[2], e[3], e[4], (1 if e[5] else 0) + (2 if e[6] else 0) + (4 if nol(e[2], y) else 0), y, e[8], e[9]]
    A = [ligne(e) for e in E if e[0] <= limite]; B = [ligne(e) for e in E if e[0] > limite]
    PA = lieux([e[3] for e in A] + [k[1] for k in K] + [x[1] for x in X]); PB = lieux([e[3] for e in B], PA)
    tables = [[c] + list(x) for c, v in d.get('R', {}).items() for x in v]
    mois = {}
    for x in {(e[0], e[2], e[3]) for e in A + B if not e[7] and e[0] > jour}:
        if x[0][:7] in {e[0][:7] for e in B[:1]} or x[0] > limite: mois[x[0][:7]] = mois.get(x[0][:7], 0) + 1
    base = {'fin': limite, 'C': d['C'], 'E': A, 'P': PA, 'K': K, 'X': X, 'TF': d.get('TF', []), 'M': tables, 'S': SRC, 'mois': mois}
    if m == 'lille':  # blasons dessinés dans le guide
        g = re.search(r'const BLS=(\{.*?\});?\n', (R / 'guide' / '_guide_script.js').read_text(encoding='utf-8'))
        try: base['B'] = {k: v for k, v in json.JSONDecoder().raw_decode(g[1])[0].items() if k in d['C']}
        except (TypeError, ValueError): print('blasons non lus')
    ecrire(m, base); ecrire(m + '-suite', {'E': B, 'P': PB})
    # textes à traduire
    txt = {c[0] for c in d['C'].values()} | {p[0] for p in PA.values()} | {p[0] for p in PB.values()}
    for e in A + B: txt |= {e[2], e[4]}
    for k in K: txt |= {k[0], k[2], k[3]}
    for x in X: txt |= {x[0], x[2]}
    for t in d.get('TF', []): txt |= {t[1], t[2], t[3]}
    for t in tables: txt |= {v for v in t[1:] if isinstance(v, str)}
    for l in TRAD:
        o = {}
        for s in sorted(x for x in txt if x):
            v = TRAD[l].get(s) or tr[l].get(s)
            if v and v != s: o[s] = v
        ecrire(m + '-' + l, o)
    return len(A), len(B)

def ecrire(n, o):
    (OUT / (n + '.json')).write_text(json.dumps(o, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    ST = json.loads((R / 'guide' / 'st.json').read_text(encoding='utf-8'))['ST']
    TRAD = json.loads((R / 'guide' / 'trad.json').read_text(encoding='utf-8'))['TRAD']
    for m in EDS:
        if (R / 'guide' / (m + '.json')).exists(): print('essai', m, ville(m, ST, TRAD))
if __name__ == '__main__':
    main()
