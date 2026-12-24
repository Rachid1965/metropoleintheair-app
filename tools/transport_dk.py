"""Horaires DK'BUS (GTFS, ODbL) -> data/transport/dunkerque/ pour la démo « Ma ville ».
stops.json : [[id, nom, lat, lon, [lignes]]] ; routes.json : {route_id: [nom court, couleur, couleur texte]}
s/<id>.json : {date: [[minutes depuis minuit, route_id, direction, trip_id, stop_sequence], ...]} pour 3 jours."""
import csv, io, json, os, sys, urllib.request, zipfile, datetime, collections, shutil
URL = 'https://www.data.gouv.fr/api/1/datasets/r/f51fabfb-9d7a-44b7-bd03-d1032337fb80'
OUT = 'data/transport/dunkerque'
JOURS = 3
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'InTheAir'}), timeout=120).read()))
def rd(n):
    if n not in z.namelist(): return []
    return list(csv.DictReader(io.TextIOWrapper(z.open(n), encoding='utf-8-sig')))
routes = {r['route_id']: [r.get('route_short_name') or r.get('route_long_name', ''), '#' + (r.get('route_color') or '1f4fa8'), '#' + (r.get('route_text_color') or 'ffffff')] for r in rd('routes.txt')}
trips = {t['trip_id']: (t['route_id'], t['service_id'], t.get('trip_headsign', '')) for t in rd('trips.txt')}
cal = {c['service_id']: c for c in rd('calendar.txt')}
exc = collections.defaultdict(dict)
for e in rd('calendar_dates.txt'): exc[e['service_id']][e['date']] = e['exception_type']
tz = datetime.timezone(datetime.timedelta(hours=1))
today = datetime.datetime.now(tz).date()
days = [today + datetime.timedelta(d) for d in range(JOURS)]
W = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
def actif(sid, d):
    ds = d.strftime('%Y%m%d')
    e = exc.get(sid, {}).get(ds)
    if e == '1': return True
    if e == '2': return False
    c = cal.get(sid)
    return bool(c) and c['start_date'] <= ds <= c['end_date'] and c[W[d.weekday()]] == '1'
act = {d.isoformat(): {sid for sid in set(t[1] for t in trips.values()) if actif(sid, d)} for d in days}
stops = {s['stop_id']: s for s in rd('stops.txt') if s.get('location_type', '0') in ('', '0')}
dep = collections.defaultdict(lambda: collections.defaultdict(list)); lignes = collections.defaultdict(set)
def mn(h):
    a, b, _ = h.split(':'); return int(a) * 60 + int(b)
for st in rd('stop_times.txt'):
    t = trips.get(st['trip_id']); sid = st['stop_id']
    if not t or sid not in stops: continue
    lignes[sid].add(t[0])
    h = st.get('departure_time') or st.get('arrival_time')
    if not h: continue
    for d, a in act.items():
        if t[1] in a: dep[sid][d].append([mn(h), t[0], t[2], st['trip_id'], int(st['stop_sequence'])])
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/s')
json.dump(routes, open(OUT + '/routes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
L = []
for sid, s in stops.items():
    L.append([sid, s['stop_name'], round(float(s['stop_lat']), 6), round(float(s['stop_lon']), 6), sorted(lignes[sid], key=lambda r: routes.get(r, [r])[0])])
    if dep[sid]:
        json.dump({d: sorted(v) for d, v in dep[sid].items()}, open(f"{OUT}/s/{sid.replace('/', '_').replace(':', '_')}.json", 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(L, open(OUT + '/stops.json', 'w'), ensure_ascii=False, separators=(',', ':'))
fin = max((c['end_date'] for c in cal.values()), default='')
json.dump({'maj': datetime.datetime.now(tz).isoformat(timespec='minutes'), 'jours': [d.isoformat() for d in days], 'fin_validite': fin,
           'arrets': len(L), 'avec_passages': len(dep), 'source': "DK'BUS – Communauté urbaine de Dunkerque, transport.data.gouv.fr (ODbL)"},
          open(OUT + '/meta.json', 'w'), ensure_ascii=False)
print(len(L), 'arrêts,', len(dep), 'avec passages ; validité jusqu\'au', fin)
