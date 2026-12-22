"""New York (essai caché) : lecture des données ouvertes, sans rien publier. Lancé à la main (newyork.yml) ; tout sort dans le journal.
- NYC Open Data tvpp-9vvx (événements autorisés, rues et parcs) ; - flux NYC Parks, seulement si le robots.txt du site le permet ;
- data.ny.gov 39hk-dx4f (stations de métro MTA)."""
import json, sys, urllib.parse, urllib.request, urllib.robotparser, collections
UA = 'MetropoleInTheAir (contact@metropoleintheair.com)'
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=60) as r: return r.read().decode('utf-8', 'replace')
def essai(nom, f):
    try: f()
    except Exception as e: print('ECHEC', nom, repr(e)[:300])
def metro():
    d = json.loads(get('https://data.ny.gov/resource/39hk-dx4f.json?$limit=600'))
    print('METRO', len(d), sorted(d[0]))
    for s in d:
        if s.get('borough') in ('M', 'Bk'): print('ST|' + '|'.join(str(s.get(k, '')) for k in ('stop_name', 'daytime_routes', 'gtfs_latitude', 'gtfs_longitude', 'borough', 'complex_id')))
def permis():
    q = urllib.parse.urlencode({'$limit': 50000, '$where': "event_borough in('Manhattan','Brooklyn')"})
    d = json.loads(get('https://data.cityofnewyork.us/resource/tvpp-9vvx.json?' + q))
    print('PERMIS', len(d), collections.Counter(x.get('event_type') for x in d).most_common())
    print('PERMIS dates', min(x['start_date_time'] for x in d), max(x['start_date_time'] for x in d))
    vu = {}
    for x in d:
        if x.get('event_type') in ('Sport - Youth', 'Sport - Adult', 'Theater Load in and Load Outs', 'Production Event', 'Construction', 'Clean-Up'): continue
        k = (x.get('event_name'), x.get('event_location')); vu.setdefault(k, [x, []])[1].append(x['start_date_time'][:16])
    print('PERMIS retenus', len(vu))
    for (n, l), (x, t) in sorted(vu.items(), key=lambda z: z[1][1][0]): print('EV|' + '|'.join([str(n)[:110], str(x.get('event_type')), str(x.get('event_borough')), str(l)[:120], ','.join(sorted(t)[:4]), str(x.get('end_date_time'))[:16], str(len(t))]))
def parcs():
    u = 'https://www.nycgovparks.org/xml/events_300_rss.json'
    r = urllib.robotparser.RobotFileParser(); t = get('https://www.nycgovparks.org/robots.txt'); r.parse(t.splitlines())
    print('PARCS robots', len(t), r.can_fetch(UA, u), repr(t[:600]))
    if not r.can_fetch(UA, u): print('PARCS refusé par robots.txt : on ne lit pas'); return
    d = json.loads(get(u)); print('PARCS', len(d), sorted(d[0]))
    for x in d:
        if (x.get('parkids') or ' ')[0] in 'MB': print('PK|' + '|'.join(str(x.get(k, '')).replace('\n', ' ')[:160] for k in ('title', 'startdate', 'starttime', 'endtime', 'parknames', 'location', 'coordinates', 'categories', 'link')))
for n, f in (('metro', metro), ('permis', permis), ('parcs', parcs)): essai(n, f)
