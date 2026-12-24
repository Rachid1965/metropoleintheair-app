"""Services utiles de la Communauté urbaine de Dunkerque (OpenStreetMap, ODbL) -> data/services/dunkerque.json"""
import json, urllib.request, urllib.parse, time, os, datetime
OVERPASS = ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter',
            'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter')
BBOX = '50.93,2.05,51.10,2.62'
CATS = {
 'mairie':      '["amenity"="townhall"]',
 'decheterie':  '["amenity"="recycling"]["recycling_type"="centre"]',
 'pharmacie':   '["amenity"="pharmacy"]',
 'sante':       '["amenity"~"^(hospital|clinic)$"]',
 'poste':       '["amenity"="post_office"]',
 'police':      '["amenity"="police"]',
 'bibliotheque':'["amenity"="library"]',
 'toilettes':   '["amenity"="toilets"]["access"!~"private|customers"]',
 'recharge':    '["amenity"="charging_station"]',
 'velo':        '["amenity"="bicycle_rental"]',
 'parking':     '["amenity"="parking"]["access"!~"private|customers"]["name"]',
}
q = '[out:json][timeout:180];(' + ''.join(f'nwr{f}({BBOX});' for f in CATS.values()) + ');out center tags;'
data = None
for u in OVERPASS:
    try:
        req = urllib.request.Request(u, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'InTheAir (contact@metropoleintheair.com)'})
        data = json.load(urllib.request.urlopen(req, timeout=240)); break
    except Exception as e:
        print('overpass', u, e); time.sleep(5)
if not data: raise SystemExit('Overpass indisponible')
def cat(t):
    a = t.get('amenity')
    if a == 'townhall': return 'mairie'
    if a == 'recycling': return 'decheterie'
    if a == 'pharmacy': return 'pharmacie'
    if a in ('hospital', 'clinic'): return 'sante'
    if a == 'post_office': return 'poste'
    if a == 'police': return 'police'
    if a == 'library': return 'bibliotheque'
    if a == 'toilets': return 'toilettes'
    if a == 'charging_station': return 'recharge'
    if a == 'bicycle_rental': return 'velo'
    if a == 'parking': return 'parking'
out = []
for e in data['elements']:
    t = e.get('tags', {}); c = cat(t)
    if not c: continue
    lat = e.get('lat') or e.get('center', {}).get('lat'); lon = e.get('lon') or e.get('center', {}).get('lon')
    if lat is None: continue
    adr = ' '.join(x for x in (t.get('addr:housenumber', ''), t.get('addr:street', '')) if x).strip()
    out.append([c, t.get('name') or t.get('operator') or '', round(lat, 6), round(lon, 6), adr, t.get('addr:city', ''),
                t.get('opening_hours', ''), t.get('phone') or t.get('contact:phone', ''), t.get('website') or t.get('contact:website', ''),
                t.get('capacity', ''), t.get('fee', '')])
os.makedirs('data/services', exist_ok=True)
json.dump({'maj': datetime.date.today().isoformat(), 'source': '© contributeurs OpenStreetMap (ODbL)', 'lieux': out},
          open('data/services/dunkerque.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter; print(len(out), Counter(x[0] for x in out))
