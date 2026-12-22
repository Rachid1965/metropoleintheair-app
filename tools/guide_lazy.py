"""Guide allégé (22/12/2026, demande de Christophe) : chaque édition autre que Lille n'est plus qu'un résumé dans
guide-data*.js (tout sauf la liste des rendez-vous E, marqué lazy) ; ses rendez-vous et leurs traductions sont dans
data/guide/ed/<édition>.<langue>.json, chargé par le guide quand on choisit l'édition (bloc LAZY du script du guide).

ecrire(g, entete, prefixe) écrit <prefixe>.js (toutes langues, site) et <prefixe>-<l>.js (appli, une langue).
"""
import copy, hashlib, json, pathlib

D = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'guide'
LANGS = ('en', 'nl', 'de', 'es')


def _chaines(o, acc):
    if isinstance(o, str):
        acc.add(o)
    elif isinstance(o, list):
        for x in o:
            _chaines(x, acc)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k != 'TRAD':
                _chaines(v, acc)
    return acc


def ecrire(g, suite, prefixe='guide-data'):
    """g : données complètes (TRAD, ST, Lille, DS) ; suite : texte ajouté après « window.ITA_G=…; » (scripts annexes)."""
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))  # noqa: E731
    (D / 'ed').mkdir(exist_ok=True)
    TR = g['TRAD']
    # chaînes qui restent nécessaires sans les rendez-vous des autres éditions : données de base + textes du script
    base = {k: v for k, v in g.items() if k not in ('DS', 'TRAD')}
    base['DS'] = {ed: {k: v for k, v in d.items() if k != 'E'} for ed, d in g['DS'].items()}
    gardees = _chaines(base, set())
    script = ''.join(p.read_text(encoding='utf-8', errors='ignore') for p in [D / '_guide_script.js'] + sorted(D.glob('*.js'))
                     if not p.name.startswith('guide-data'))
    par_ed = {ed: _chaines(d.get('E', []), set()) for ed, d in g['DS'].items()}
    deplacees = set()
    for ed, ch in par_ed.items():
        for c in ch:
            if c not in gardees and (len(c) < 3 or c not in script):
                deplacees.add(c)
    stats = {}
    for ed, d in g['DS'].items():
        T = {l: {c: TR[l][c] for c in par_ed[ed] if c in deplacees and c in TR.get(l, {})} for l in LANGS}
        v = hashlib.sha1(j([d['E'], T]).encode()).hexdigest()[:10]
        for l in ('fr',) + LANGS:
            (D / 'ed' / f'{ed}.{l}.json').write_text(j({'E': d['E'], 'T': ({l: T[l]} if l != 'fr' else {})}), encoding='utf-8')
        stats[ed] = (len(d['E']), v)
    leger = copy.copy(g)
    leger['DS'] = {}
    for ed, d in g['DS'].items():
        s = {k: v for k, v in d.items() if k != 'E'}
        s['E'], s['lazy'], s['v'] = [], 1, stats[ed][1]
        leger['DS'][ed] = s
    leger['TRAD'] = {l: {c: t for c, t in TR.get(l, {}).items() if c not in deplacees} for l in LANGS}
    (D / f'{prefixe}.js').write_text('window.ITA_G=' + j(leger) + suite, encoding='utf-8')
    tl = leger['TRAD']
    for l in ('fr',) + LANGS:
        leger['TRAD'] = {x: (tl[x] if x == l else {}) for x in LANGS}
        (D / f'{prefixe}-{l}.js').write_text('window.ITA_G=' + j(leger) + suite, encoding='utf-8')
    leger['TRAD'] = tl
    return {'deplacees': len(deplacees), 'editions': stats,
            'taille': (D / f'{prefixe}.js').stat().st_size, 'taille_fr': (D / f'{prefixe}-fr.js').stat().st_size}
