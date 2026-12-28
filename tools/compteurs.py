#!/usr/bin/env python3
"""Compte les rendez-vous à venir de chaque métropole → data/guide/_compteurs.json, lu par data/guide/compteur.js.
Mêmes règles de dédoublonnage que le guide (fonction merge du bloc LIVE de _guide_script.js).
Lancé par tools/guide_build.py et par l'action « Rendez-vous automatiques ». Un rendez-vous = une date ; un événement long = 1.
Les soirées de « La nuit » (nuit-<ville>.js) sont comptées aussi depuis le 29/12/2026, sans doublon avec l'agenda."""
import datetime, json, math, pathlib, re, unicodedata
from zoneinfo import ZoneInfo
R = pathlib.Path(__file__).resolve().parent.parent / 'data'
NOW = datetime.datetime.now(ZoneInfo('Europe/Paris'))
EDS = ['paris', 'londres', 'bruxelles', 'lille', 'lyon', 'strasbourg', 'toulouse', 'bordeaux', 'nantes']
APERCU = []  # éditions pas encore ouvertes : comptées à part, jamais dans le total ni dans le nombre de métropoles
# éditions décrites par leurs données (« meta », 20/12/2026) : comptées à partir de leur date d'ouverture
for _f in sorted((R / 'guide').glob('*.json')):
    if _f.stem.startswith('_') or _f.stem in EDS: continue
    try: _m = json.loads(_f.read_text(encoding='utf-8')).get('meta')
    except Exception: _m = None
    if isinstance(_m, dict) and _m.get('from') and datetime.datetime.fromisoformat(_m['from']) > NOW: APERCU.append(_f.stem)
    if isinstance(_m, dict) and (not _m.get('from') or datetime.datetime.fromisoformat(_m['from']) <= NOW): EDS.append(_f.stem)

def nq(s):
    s = str(s or '').lower().replace('œ', 'oe').replace('æ', 'ae')
    return re.sub(r'[\u0300-\u036f]', '', unicodedata.normalize('NFD', s))
def prep(s):
    a = re.sub(r'[^a-z0-9]+', ' ', nq(s)).strip()
    w = [x for x in re.sub(r'[^a-z0-9 ]+', ' ', nq(s)).split() if len(x) > 3]
    return a, w, set(w)
def sim(a, b):
    if not a[0] or not b[0]: return False
    if b[0] in a[0] or a[0] in b[0]: return True
    if not a[1] or not b[2]: return False
    return sum(w in b[2] for w in a[1]) / min(len(a[1]), len(b[2])) >= .5
GEN = re.compile(r'^(l |la |le |les )?(marche|heure|concert|atelier|conte|don du sang|collecte|loto|bingo|brocante|vide|braderie|cine|visite|stage|spectacle|club|raconte|portes ouvertes|fete|noel|village|ceremonie|voeux|audition|repas|carnaval|lecture)')
def meme(a, b):  # même titre (l'un contient l'autre), hors titres passe-partout
    s, l = sorted((a[0], b[0]), key=len)
    return len(s) >= 8 and s in l and not GEN.match(s)
def dist(a, b, c, d):
    return math.hypot((d - b) * math.cos((a + c) * math.pi / 360), c - a) * 111195
def compter(m, jour):
    d = json.loads((R / 'guide' / (m + '.json')).read_text(encoding='utf-8'))
    iso = lambda x: x if len(x) > 2 else '2026-12-' + x.zfill(2)
    E = [(iso(e[0]), e[9] if len(e) > 9 else '', prep(e[2]), e[3], e[1]) for e in d['E']]
    by = {}
    for e in E: by.setdefault(e[0], []).append((e[2], e[3], e[4]))
    f = R / 'live' / (m + '.json')
    if f.exists():
        j = json.loads(f.read_text(encoding='utf-8')); P = dict(d['P']); cle = {}
        longs = [prep(x[0]) for x in d.get('X', [])] + [prep(x[0]) for x in d.get('K', [])]
        for k, v in j['places'].items():
            best, bd = None, 90
            for q, p in P.items():
                if p[1] == v[1] and len(p) > 3 and isinstance(p[2], (int, float)):
                    x = dist(p[2], p[3], v[2], v[3])
                    if x < bd: best, bd = q, x
            cle[k] = best or k
            if not best: P.setdefault(k, v)
        for r in j['events']:
            k = cle.get(r[3])
            if not k or P[k][1] not in d['C']: continue
            t = prep(r[2]); fin = r[9] if len(r) > 9 else ''
            def proche(q):  # doublon seulement dans la même commune, ou à moins de 1,5 km
                a, b = P.get(q), P[k]
                if not a or a[1] == b[1]: return True
                return len(a) > 3 and isinstance(a[2], (int, float)) and dist(a[2], a[3], b[2], b[3]) < 1500
            if any(sim(x, t) and (proche(q) or r[7] != 'cine' and r[1] and h == r[1] and meme(x, t)) for x, q, h in by.get(r[0], [])): continue
            if fin and any(sim(x, t) for x in longs): continue
            E.append((r[0], fin, t)); by.setdefault(r[0], []).append((t, k, r[1]))
    # « La nuit » (data/guide/nuit-<m>.js, 29/12/2026) : soirées comptées aussi, sauf doublon avec l'agenda (même date, titre proche)
    nf = R / 'guide' / ('nuit-' + m + '.js')
    if nf.exists():
        mt = re.search(r'=\s*(\[.*\])\s*;?\s*$', nf.read_text(encoding='utf-8'), re.S)
        try: N = json.loads(mt.group(1)) if mt else []
        except Exception: N = []
        for r in N:
            dd = str(r.get('d', ''))
            if len(dd) != 10: continue
            t = prep(re.sub(r'^\s*R[ée]veillon\s*:\s*', '', str(r.get('t', ''))))
            if any(sim(x, t) for x, q, h in by.get(dd, [])): continue
            E.append((dd, '', t)); by.setdefault(dd, []).append((t, None, r.get('h', '')))
    return sum((e[1] or e[0]) >= jour for e in E)

def main():
    jour = NOW.strftime('%Y-%m-%d')
    n = {m: compter(m, jour) for m in EDS if (R / 'guide' / (m + '.json')).exists()}
    out = {'maj': NOW.strftime('%Y-%m-%d %H:%M'), 'total': sum(n.values()), 'metropoles': n}
    if APERCU: out['apercu'] = {m: compter(m, jour) for m in APERCU}
    (R / 'guide' / '_compteurs.json').write_text(json.dumps(out, ensure_ascii=False) + '\n', encoding='utf-8')
    print('compteurs :', out)
if __name__ == '__main__':
    main()
