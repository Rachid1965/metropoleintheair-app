"""Horaires DK'BUS (GTFS, ODbL) -> data/transport/dunkerque/ pour la démo « Ma ville ».
stops.json : [[id, nom, lat, lon, [lignes]]] ; routes.json : {route_id: [nom court, couleur, couleur texte]}
s/<id>.json : {date: [[minutes depuis minuit, route_id, direction, trip_id, stop_sequence], ...]} pour 3 jours."""
import csv, io, json, os, sys, urllib.request, zipfile, datetime, collections, shutil
RESEAUX = {  # clé : (GTFS, cadre sud/ouest/nord/est ou None, source affichée)
 'dunkerque': ('https://www.data.gouv.fr/api/1/datasets/r/f51fabfb-9d7a-44b7-bd03-d1032337fb80', None, "DK'BUS – Communauté urbaine de Dunkerque, transport.data.gouv.fr (ODbL)"),
 'annoeullin': ('https://media.ilevia.fr/opendata/gtfs.zip', (50.46, 2.83, 50.60, 3.05), 'ilévia – Métropole européenne de Lille, transport.data.gouv.fr'),
 'mel': ('https://media.ilevia.fr/opendata/gtfs.zip', (50.50, 2.79, 50.80, 3.28), 'ilévia – Métropole européenne de Lille, transport.data.gouv.fr'),
}
CLE = sys.argv[1] if len(sys.argv) > 1 else 'dunkerque'
URL, CADRE, SOURCE = RESEAUX[CLE]
OUT = 'data/transport/' + CLE
JOURS = 2 if CLE == 'mel' else 3  # métropole : beaucoup d'arrêts, 2 jours suffisent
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
SIDS = set(t[1] for t in trips.values())
act = {d.isoformat(): {sid for sid in SIDS if actif(sid, d)} for d in days}
# Fichier du réseau périmé (ex. DK'BUS valable jusqu'au 31/12 et pas encore republié) : on reprend les horaires théoriques du même jour de semaine
PROLONGE = []
for d in days:
    if not act[d.isoformat()]:
        act[d.isoformat()] = {sid for sid in SIDS if sid in cal and cal[sid][W[d.weekday()]] == '1'}
        if act[d.isoformat()]: PROLONGE.append(d.isoformat())

stops = {s['stop_id']: s for s in rd('stops.txt') if (s.get('location_type') or '0') == '0' and (not CADRE or (CADRE[0] <= float(s['stop_lat']) <= CADRE[2] and CADRE[1] <= float(s['stop_lon']) <= CADRE[3]))}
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
NOMS = {}
if CADRE:  # commune ajoutée au nom de l'arrêt (plusieurs « Mairie » dans le secteur)
    def dans(x, y, ring):
        c = False; j = len(ring) - 1
        for i in range(len(ring)):
            (xi, yi), (xj, yj) = ring[i][:2], ring[j][:2]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
            j = i
        return c
    COM = []
    try:
        for dep_ in (('59',) if CLE == 'mel' else ('59', '62')):
            u = 'https://geo.api.gouv.fr/communes?codeDepartement=' + dep_ + '&fields=nom&format=geojson&geometry=contour'
            for f in json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'InTheAir'}), timeout=120))['features']:
                g = f['geometry']; COM.append((f['properties']['nom'], [q[0] for q in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]))
    except Exception as e: print('contours', e)
    for sid, s in stops.items():
        x, y = float(s['stop_lon']), float(s['stop_lat'])
        n = next((n for n, R in COM if any(dans(x, y, r) for r in R)), '')
        if n and n.lower().replace('œ', 'oe') not in s['stop_name'].lower().replace('œ', 'oe'): NOMS[sid] = s['stop_name'] + ' (' + n + ')'
L = []
for sid, s in stops.items():
    if CADRE and not lignes[sid]: continue
    L.append([sid, NOMS.get(sid, s['stop_name']), round(float(s['stop_lat']), 6), round(float(s['stop_lon']), 6), sorted(lignes[sid], key=lambda r: routes.get(r, [r])[0])])
    if dep[sid]:
        json.dump({d: sorted(v) for d, v in dep[sid].items()}, open(f"{OUT}/s/{sid.replace('/', '_').replace(':', '_')}.json", 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(L, open(OUT + '/stops.json', 'w'), ensure_ascii=False, separators=(',', ':'))
fin = max((c['end_date'] for c in cal.values()), default='')
json.dump({'maj': datetime.datetime.now(tz).isoformat(timespec='minutes'), 'jours': [d.isoformat() for d in days], 'fin_validite': fin,
           'arrets': len(L), 'avec_passages': sum(1 for v in dep.values() if any(v.values())), 'source': SOURCE, 'prolonge': PROLONGE},
          open(OUT + '/meta.json', 'w'), ensure_ascii=False)
if CADRE:  # lignes du secteur seulement
    u = {r for x in L for r in x[4]}; json.dump({k: v for k, v in routes.items() if k in u}, open(OUT + '/routes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(CLE, len(L), 'arrêts,', len(dep), 'avec passages ; validité jusqu\'au', fin)
