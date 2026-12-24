"""Statistiques de la démo « Ma ville » de Dunkerque (GoatCounter) -> data/stats/dunkerque-plus.json
Il faut un jeton GoatCounter en lecture seule (« Read statistics ») dans le secret GitHub GOATCOUNTER_TOKEN."""
import json, os, urllib.request, urllib.error, urllib.parse, datetime
tok = os.environ.get('GOATCOUNTER_TOKEN')
if not tok: print('GOATCOUNTER_TOKEN absent : rien à faire'); raise SystemExit(0)
API = 'https://metropoleintheair.goatcounter.com/api/v0'
def get(p, **q):
    r = urllib.request.Request(API + p + '?' + urllib.parse.urlencode(q), headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e: print('GoatCounter', e.code, p, e.read()[:400].decode('utf-8','replace')); raise
end = datetime.date.today() + datetime.timedelta(1); start = end - datetime.timedelta(31)
h = get('/stats/hits', start=start.isoformat(), end=end.isoformat(), filter='dunkerque-plus', daily='true', limit=50)
jours = {}; parts = {}; sig = 0
for p in h.get('hits', []):
    path = p.get('path', '')
    if 'signalement' in path: sig += p.get('count', 0); continue
    parts[path] = p.get('count', 0)
    for s in p.get('stats', []):
        jours[s['day']] = jours.get(s['day'], 0) + s.get('daily', 0)
os.makedirs('data/stats', exist_ok=True)
json.dump({'maj': datetime.datetime.utcnow().isoformat(timespec='minutes') + 'Z', 'du': start.isoformat(), 'au': (end - datetime.timedelta(1)).isoformat(),
           'jours': dict(sorted(jours.items())), 'par_type': parts, 'signalements': sig}, open('data/stats/dunkerque-plus.json', 'w'), ensure_ascii=False, indent=1)
print(sum(jours.values()), 'visites ;', sig, 'signalements')
