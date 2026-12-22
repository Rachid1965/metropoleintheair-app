"""Sélection d'hôtels du guide (data/guide/_hotels.json), renouvelée une fois par mois.
  python3 tools/hotels_mois.py etat            -> mois de chaque métropole, quartiers, adresses en ligne
  python3 tools/hotels_mois.py fichier.json    -> contrôle puis remplace les métropoles du fichier (rien n'est écrit s'il y a une erreur)
Fichier : {"<métropole>":{"<quartier>":[{"nom","adresse","fr","en","nl","de","es","lat","lon","site"}]}}"""
import datetime as dt, json, re, sys
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data' / 'guide'
F = D / '_hotels.json'
H = json.loads(F.read_text('utf-8'))
mois = dt.datetime.now(ZoneInfo('Europe/Paris')).strftime('%Y-%m')
Q = {e: json.loads((D / (e + '.json')).read_text('utf-8'))['C'] for e in H}
if len(sys.argv) < 2 or sys.argv[1] == 'etat':
    for e, v in H.items():
        print('\n== %s : %s%s' % (e, v['mois'], ' (à jour)' if v['mois'] == mois else ' (à revoir)'))
        for q, n in Q[e].items():
            print('  %s (%s) : %s' % (q, n[0], ' ; '.join('%s, %s [%s]' % (r[0], r[1], r[9] or 'site inconnu') for r in v['C'].get(q, [])) or 'aucune adresse'))
    sys.exit()
N = json.loads(Path(sys.argv[1]).read_text('utf-8')); err, avert = [], []
# nouvelle métropole : acceptée si son fichier data/guide/<métropole>.json existe
for e in N:
    if e not in Q and (D / (e + '.json')).exists():
        Q[e] = json.loads((D / (e + '.json')).read_text('utf-8'))['C']; H[e] = {'mois': '', 'C': {}}
INTERDIT = re.compile(r'\d[,.]\d\s*/\s*\d|/\s*(5|10|20)\b|\bavis\b|meilleur|\bthe best\b|\b(der|die|das|de|het) beste|\b(el|la|los|las) mejor|reviews|booking|tripadvisor|[€£]', re.I)
for e, C in N.items():
    if e not in H: err.append('métropole inconnue : ' + e); continue
    for q in Q[e]:
        if not C.get(q): avert.append('%s/%s : aucune adresse%s' % (e, q, ' (il y en avait)' if H[e]['C'].get(q) else ''))
    noms = [r.get('nom') for l in C.values() for r in l]
    for n in {n for n in noms if noms.count(n) > 1}: err.append('%s : %s en double' % (e, n))
    for q, l in C.items():
        if q not in Q[e]: err.append('quartier inconnu : %s/%s' % (e, q)); continue
        if len(l) > 4: err.append('%s/%s : plus de 4 adresses' % (e, q))
        for r in l:
            for k in ('nom', 'adresse', 'fr', 'en', 'nl', 'de', 'es'):
                if not isinstance(r.get(k), str) or not r[k].strip(): err.append('%s/%s/%s : %s manquant' % (e, q, r.get('nom'), k))
                elif len(k) == 2 and INTERDIT.search(r[k]): err.append('%s/%s/%s : note, avis, prix ou « meilleur » (%s) : %s' % (e, q, r['nom'], k, r[k]))
            if r.get('site') and not re.match(r'https?://', r['site']): err.append('%s/%s : site invalide' % (q, r['nom']))
for a in avert: print('ATTENTION', a)
if err: sys.exit('ERREUR, rien écrit :\n' + '\n'.join(err))
for e, C in N.items():
    H[e] = {'mois': mois, 'C': {q: [[r['nom'], r['adresse'], r['fr'], r['en'], r['nl'], r['de'], r['es'], r.get('lat'), r.get('lon'), r.get('site') or ''] for r in C[q]] for q in Q[e] if C.get(q)}}
# adresses demandées par Christophe (_hotels_permanents.json) : toujours présentes, après celles du mois
for e, C in json.loads((D / '_hotels_permanents.json').read_text('utf-8')).items():
    if e in H:
        for q, l in C.items():
            v = H[e]['C'].setdefault(q, []); v.extend(r for r in l if r[0] not in {x[0] for x in v})
F.write_text(json.dumps(H, ensure_ascii=False, indent=1), 'utf-8')
print('Enregistré (%s) : %s' % (mois, ', '.join('%s %d' % (e, sum(map(len, H[e]['C'].values()))) for e in N)))
