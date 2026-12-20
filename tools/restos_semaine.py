"""Sélection de restaurants de la semaine prochaine (data/guide/_restos_semaine.json).
  python3 tools/restos_semaine.py etat                 -> semaine à préparer, éditions déjà prêtes, quartiers, adresses récentes
  python3 tools/restos_semaine.py fichier.json         -> contrôle et enregistre (rien n'est écrit s'il y a une erreur)
Fichier : {"<édition>":{"<quartier>":[{"nom","adresse","fr","en","nl","de","es","lat","lon"}]}}
La sélection est rangée dans « suivante » : le guide l'affiche tout seul à partir du lundi."""
import datetime as dt, json, re, sys
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data' / 'guide'
FS, FH = D / '_restos_semaine.json', D / '_restos_historique.json'
auj = dt.datetime.now(ZoneInfo('Europe/Paris')).date()
du = auj + dt.timedelta(days=7 - auj.weekday()); au = du + dt.timedelta(days=6)
S, H = json.loads(FS.read_text('utf-8')), json.loads(FH.read_text('utf-8'))
Q = {e: json.loads((D / (e + '.json')).read_text('utf-8'))['C'] for e in S}
def pret(e): return any(w and w['du'] == du.isoformat() for w in (S[e], S[e].get('suivante')))
if sys.argv[1:] == ['etat'] or len(sys.argv) < 2:
    print('Semaine à préparer : du %s au %s' % (du, au))
    for e in S:
        print('\n== %s : %s' % (e, 'DÉJÀ PRÊTE' if pret(e) else 'à préparer'))
        for q, n in Q[e].items():
            print('  %s (%s) : %s' % (q, n[0], ' ; '.join('%s [%s]' % (x['r'][0], ', '.join(x['sem'][-3:])) for x in H.get(e, {}).get(q, [])) or 'aucune adresse à ce jour'))
    sys.exit()
N = json.loads(Path(sys.argv[1]).read_text('utf-8')); err, avert = [], []
INTERDIT = re.compile(r'\d[,.]\d\s*/\s*\d|/\s*(5|10|20)\b|\bavis\b|meilleur|\bthe best\b|\b(der|die|das|de|het) beste|\b(el|la|los|las) mejor|reviews|tripadvisor|thefork|google', re.I)
for e, C in N.items():
    if e not in S: err.append('édition inconnue : ' + e); continue
    for q in Q[e]:
        if q not in C: avert.append('%s/%s : pas de sélection (liste habituelle conservée)' % (e, q))
    noms = [r['nom'] for l in C.values() for r in l]
    for n in {n for n in noms if noms.count(n) > 1}: err.append('%s : %s en double' % (e, n))
    for q, l in C.items():
        if q not in Q[e]: err.append('quartier inconnu : %s/%s' % (e, q)); continue
        if not 1 <= len(l) <= 4: err.append('%s/%s : %d adresses' % (e, q, len(l)))
        if len(l) == 1: avert.append('%s/%s : une seule adresse' % (e, q))
        vus = {x['r'][0]: x['sem'] for x in H.get(e, {}).get(q, [])}
        for r in l:
            for k in ('nom', 'adresse', 'fr', 'en', 'nl', 'de', 'es'):
                if not isinstance(r.get(k), str) or not r[k].strip(): err.append('%s/%s/%s : %s manquant' % (e, q, r.get('nom'), k))
                elif k in ('fr', 'en', 'nl', 'de', 'es'):
                    if INTERDIT.search(r[k]): err.append('%s/%s/%s : note, avis ou « meilleur » dans le texte %s : %s' % (e, q, r['nom'], k, r[k]))
                    if len(r[k]) > 260: err.append('%s/%s/%s : texte %s trop long' % (e, q, r['nom'], k))
            if (r.get('lat') is None) != (r.get('lon') is None): err.append('%s/%s : une seule coordonnée' % (q, r['nom']))
            if (du - dt.timedelta(days=7)).isoformat() in vus.get(r['nom'], []): avert.append('%s/%s : %s déjà choisi la semaine précédente' % (e, q, r['nom']))
for a in avert: print('ATTENTION', a)
if err: sys.exit('ERREUR, rien écrit :\n' + '\n'.join(err))
for e, C in N.items():
    L = {q: [[r['nom'], r['adresse'], r['fr'], r['en'], r['nl'], r['de'], r['es'], r.get('lat'), r.get('lon')] for r in C[q]] for q in Q[e] if q in C}
    s = S[e]; v = s.pop('suivante', None)
    if v and v['du'] <= auj.isoformat(): s = v  # l'ancienne « suivante » est devenue la semaine en cours
    S[e] = {'du': s['du'], 'au': s['au'], 'C': s['C'], 'suivante': {'du': du.isoformat(), 'au': au.isoformat(), 'C': L}}
    for q, l in L.items():
        h = H.setdefault(e, {}).setdefault(q, [])
        for x in h:
            if du.isoformat() in x['sem']: x['sem'].remove(du.isoformat())
        for r in l:
            x = next((x for x in h if x['r'][0] == r[0]), None)
            if not x: x = {'sem': [], 'r': r}; h.append(x)
            x['r'] = r; x['sem'].append(du.isoformat())
        H[e][q] = [x for x in h if x['sem']]
for f, j in ((FS, S), (FH, H)): f.write_text(json.dumps(j, ensure_ascii=False, indent=1), 'utf-8')
print('Enregistré pour la semaine du %s au %s : %s' % (du, au, ', '.join('%s %d' % (e, sum(map(len, C.values()))) for e, C in N.items())))
