"""Statistiques de la démo « Ma ville » de Dunkerque (GoatCounter) -> data/stats/dunkerque-plus.json
Il faut un jeton GoatCounter en lecture seule (« Read statistics ») dans le secret GitHub GOATCOUNTER_TOKEN."""
import json, os, urllib.request, urllib.error, urllib.parse, datetime
tok = os.environ.get('GOATCOUNTER_TOKEN')
if not tok: print('GOATCOUNTER_TOKEN absent : rien à faire'); raise SystemExit(0)
API = 'https://stats.metropoleintheair.com/api/v0'
def get(p, **q):
    r = urllib.request.Request(API + p + '?' + urllib.parse.urlencode(q), headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e: print('GoatCounter', e.code, p, e.read()[:400].decode('utf-8','replace')); raise
def releve(CLE):
    end = datetime.date.today() + datetime.timedelta(1); start = end - datetime.timedelta(31)
    ids = []; after = 0
    while True:
        pg = get('/paths', limit=200, after=after)
        for x in pg.get('paths', []):
            if CLE in (x.get('path') or '') and not (x.get('path') or '').startswith('nous:'): ids.append(x['id'])
        if not pg.get('more') or not pg.get('paths'): break
        after = pg['paths'][-1]['id']
    print(len(ids), 'chemins', CLE)
    h = {'hits': []}
    for i in range(0, len(ids), 50):
        q = [('start', start.isoformat()), ('end', end.isoformat()), ('daily', 'true'), ('limit', '100')] + [('include_paths', str(x)) for x in ids[i:i+50]]
        r = urllib.request.Request(API + '/stats/hits?' + urllib.parse.urlencode(q), headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json'})
        try: h['hits'] += json.load(urllib.request.urlopen(r, timeout=60)).get('hits', [])
        except urllib.error.HTTPError as e: print('GoatCounter', e.code, e.read()[:400].decode('utf-8','replace')); raise
    jours = {}; parts = {}; sig = 0
    for p in h.get('hits', []):
        path = p.get('path', '')
        if 'signalement' in path: sig += p.get('count', 0); continue
        parts[path] = p.get('count', 0)
        for s in p.get('stats', []):
            jours[s['day']] = jours.get(s['day'], 0) + s.get('daily', 0)
    os.makedirs('data/stats', exist_ok=True)
    json.dump({'maj': datetime.datetime.utcnow().isoformat(timespec='minutes') + 'Z', 'du': start.isoformat(), 'au': (end - datetime.timedelta(1)).isoformat(),
               'jours': dict(sorted((k, v) for k, v in jours.items() if k <= (end - datetime.timedelta(1)).isoformat())), 'par_type': parts, 'signalements': sig}, open('data/stats/' + CLE + '.json', 'w'), ensure_ascii=False, indent=1)
    print(sum(jours.values()), 'visites ;', sig, 'signalements')

for c in ('dunkerque-plus', 'annoeullin-plus'): releve(c)
