"""Géocodage d'adresses officielles (vérification des lieux de la carte).
Usage : python3 tools/geocode.py "FR:16 rue Saint-Germier Toulouse" "42 St Martin's Lane London" ...
Préfixe FR: -> Base Adresse Nationale ; sinon Nominatim (1 requête par seconde)."""
import sys, json, time, urllib.parse, urllib.request
UA = {'User-Agent': 'MetropoleInTheAir-lieux/1.0 (contact@metropoleintheair.com)'}
def get(u):
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
for q in sys.argv[1:]:
    res = []
    try:
        if q.startswith('FR:'):
            d = get('https://api-adresse.data.gouv.fr/search/?limit=2&q=' + urllib.parse.quote(q[3:]))
            for f in d.get('features', []):
                p = f['properties']; lon, lat = f['geometry']['coordinates']
                res.append([p.get('label'), round(lat, 6), round(lon, 6), round(p.get('score', 0), 2)])
        else:
            time.sleep(1.1)
            for x in get('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=2&q=' + urllib.parse.quote(q)):
                res.append([x['display_name'][:90], round(float(x['lat']), 6), round(float(x['lon']), 6)])
    except Exception as e:
        res = ['ERREUR ' + str(e)]
    print('GEO', json.dumps({q: res}, ensure_ascii=False))
