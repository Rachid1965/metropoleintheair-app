"""Services utiles de la Communauté urbaine de Dunkerque (OpenStreetMap, ODbL) -> data/services/dunkerque.json"""
import json, urllib.request, urllib.parse, time, os, datetime
OVERPASS = ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter',
            'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter')
import sys
CLE = sys.argv[1] if len(sys.argv) > 1 else 'dunkerque'
BBOX = {'dunkerque': '50.93,2.05,51.10,2.62', 'annoeullin': '50.475,2.86,50.585,3.02', 'mel': '50.50,2.79,50.80,3.28'}[CLE]
B = [float(x) for x in BBOX.split(',')]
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

# commune de chaque lieu (contours officiels, geo.api.gouv.fr) pour le filtre « Où ? » de l'appli
def contours():
  r=[]
  for d in (('59','62') if CLE=='annoeullin' else ('59',)):
    u='https://geo.api.gouv.fr/communes?codeDepartement='+d+'&fields=nom&format=geojson&geometry=contour'
    r+=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'InTheAir'}),timeout=120))['features']
  return r
def dans(x,y,ring):
    c=False;j=len(ring)-1
    for i in range(len(ring)):
        xi,yi=ring[i];xj,yj=ring[j]
        if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: c=not c
        j=i
    return c
try:
    COM=[]
    for f in contours():
        g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        xs=[p[0] for poly in polys for p in poly[0]];ys=[p[1] for poly in polys for p in poly[0]]
        if max(xs)<B[1] or min(xs)>B[3] or min(ys)>B[2] or max(ys)<B[0]: continue
        COM.append((f['properties']['nom'],polys,(min(xs),min(ys),max(xs),max(ys))))
except Exception as e:
    print('contours', e); COM=[]
def commune(lat,lon):
    for nom,polys,b in COM:
        if b[0]<=lon<=b[2] and b[1]<=lat<=b[3] and any(dans(lon,lat,poly[0]) for poly in polys): return nom
    return ''
out = []
for e in data['elements']:
    t = e.get('tags', {}); c = cat(t)
    if not c: continue
    lat = e.get('lat') or e.get('center', {}).get('lat'); lon = e.get('lon') or e.get('center', {}).get('lon')
    if lat is None: continue
    adr = ' '.join(x for x in (t.get('addr:housenumber', ''), t.get('addr:street', '')) if x).strip()
    out.append([c, t.get('name') or t.get('operator') or '', round(lat, 6), round(lon, 6), adr, t.get('addr:city', ''),
                t.get('opening_hours', ''), t.get('phone') or t.get('contact:phone', ''), t.get('website') or t.get('contact:website', ''),
                t.get('capacity', ''), t.get('fee', ''), commune(lat, lon)])
if CLE == 'mel':  # seulement les 95 communes de la MEL (pas la Belgique ni les communes voisines)
    try:
        u = 'https://geo.api.gouv.fr/communes?codeEpci=200093201&fields=nom'
        MEL = {c['nom'] for c in json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'InTheAir'}), timeout=60))}
        if len(MEL) > 80: out = [x for x in out if x[11] in MEL]
        print('MEL :', len(MEL), 'communes,', len(out), 'lieux gardés')
    except Exception as e: print('MEL', e)
os.makedirs('data/services', exist_ok=True)
json.dump({'maj': datetime.date.today().isoformat(), 'source': '© contributeurs OpenStreetMap (ODbL)', 'lieux': out},
          open('data/services/' + CLE + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter; print(len(out), Counter(x[0] for x in out)); print(Counter(x[11] for x in out).most_common(25))
