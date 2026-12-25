"""Compteurs du GIF « Réveillon » d'une métropole, calculés depuis data/guide/nuit-<métropole>.js :
(sorties le 31, entre amis = clubs + bars à DJ + fêtes, en amoureux = le reste, en famille, communes)."""
import json, os, re
RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def soirees(met):
    s = open(os.path.join(RACINE, 'data', 'guide', f'nuit-{met}.js'), encoding='utf-8').read()
    return json.loads(s[s.index('['):s.rindex(']') + 1])
def commune(c):
    c = c.split(' · ')[0]
    return re.sub(r'^(Paris|Lyon|Marseille) \d+.*', r'\1', c)
def compte(met):
    d = [x for x in soirees(met) if x.get('d') == '2026-12-31']
    amis = sum(1 for x in d if x.get('k') in ('club', 'dj', 'fete'))
    fam = sum(1 for x in d if x.get('k') == 'fam')
    return (len(d), amis, len(d) - amis - fam, fam, len({commune(x.get('c', '')) for x in d}))
