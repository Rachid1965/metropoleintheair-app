#!/usr/bin/env python3
"""Station de métro / tram la plus proche de chaque point de data/odr_points.json (OpenStreetMap via Overpass).
Écrit data/odr_stations.json. Lancé par .github/workflows/stations.yml."""
import json, math, urllib.request, urllib.parse, time
BB = {'lille': '50.58,2.98,50.72,3.25', 'lyon': '45.70,4.77,45.80,4.95', 'bruxelles': '50.79,4.29,50.90,4.44'}
P = json.load(open('data/odr_points.json'))
def q(b):
    return ('[out:json][timeout:90];(node["railway"="station"]["station"="subway"](%s);node["railway"="station"]["subway"="yes"](%s);'
            'node["public_transport"="station"]["subway"="yes"](%s);node["railway"="tram_stop"](%s););out;') % (b, b, b, b)
def D(a, b, c, d):
    x = math.radians(d - b) * math.cos(math.radians((a + c) / 2)); y = math.radians(c - a); return math.hypot(x, y) * 6371000
out = {}
for k, b in BB.items():
    data = None
    for url in ('https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'):
        for _ in range(2):
            try:
                req = urllib.request.Request(url, data=urllib.parse.urlencode({'data': q(b)}).encode(), headers={'User-Agent': 'MetropoleInTheAir/1.0'})
                data = json.load(urllib.request.urlopen(req, timeout=120)); break
            except Exception as e:
                print(k, url, e); time.sleep(5)
        if data: break
    st = []
    for e in data['elements']:
        t = e.get('tags', {}); n = t.get('name')
        if not n: continue
        kind = 't' if t.get('railway') == 'tram_stop' else 'm'
        st.append((kind, n, e['lat'], e['lon']))
    res = {}
    for p in P[k]:
        best = {}
        for kind, n, la, lo in st:
            d = D(p['lat'], p['lon'], la, lo)
            if kind not in best or d < best[kind][1]: best[kind] = (n, d)
        res[p['slug']] = {kk: [v[0], round(v[1])] for kk, v in best.items()}
    out[k] = res
    print(k, len(st), 'stations')
json.dump(out, open('data/odr_stations.json', 'w'), ensure_ascii=False, indent=1)
