"""Position des restaurants et des hôtels du guide (22/12/2026, pour « Autour de moi » et la carte).
Complète lat/lon vides dans data/guide/_restos_semaine.json et _hotels.json à partir de l'adresse :
France : Géoplateforme (Base Adresse Nationale, numéro exact exigé) ; ailleurs : Nominatim (OpenStreetMap).
Ne modifie jamais une position existante ; refuse un point à plus de 6 km du quartier (12 km pour les communes) ou incertain.
Lancé par lieux.yml à chaque changement des données et chaque nuit (le réseau est fermé dans les sessions Claude)."""
import json, math, re, unicodedata, sys, time, urllib.parse, urllib.request
from pathlib import Path
D = Path(__file__).resolve().parents[1] / 'data' / 'guide'
VILLE = {'londres': 'London, United Kingdom', 'bruxelles': 'Bruxelles, Belgique', 'newyork': 'New York, NY, USA', 'paris': 'Paris', 'lyon': 'Lyon', 'strasbourg': 'Strasbourg', 'nantes': 'Nantes', 'toulouse': 'Toulouse', 'bordeaux': 'Bordeaux', 'montpellier': 'Montpellier'}
# New York : le nom de l'arrondissement évite les rues homonymes (Manhattan Avenue existe aussi à Brooklyn)
ARR = {**dict.fromkeys(('williamsburg', 'bushwick', 'dumbo', 'bam', 'crown', 'bayridge', 'coney'), 'Brooklyn'), **dict.fromkeys(('lic', 'jackson', 'flushing'), 'Queens'), 'bronx': 'Bronx'}
# environs de New York : ville complète et rayon plus large
ENV = {'newark': 'Newark, NJ, USA', 'rutherford': 'East Rutherford, NJ, USA', 'longisland': 'NY, USA', 'westchester': 'NY, USA', 'staten': 'Staten Island, NY, USA'}
ORD = {'First': '1st', 'Second': '2nd', 'Third': '3rd', 'Fourth': '4th', 'Fifth': '5th', 'Sixth': '6th', 'Seventh': '7th', 'Eighth': '8th', 'Ninth': '9th'}
HORS = {'londres', 'bruxelles', 'newyork'}
UA = {'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)'}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25) as r: return json.load(r)
def km(a, b, c, d):
    t = math.pi / 180; return math.hypot((d - b) * t * math.cos((a + c) / 2 * t), (c - a) * t) * 6371
def mots(s):
    s = ''.join(x for x in unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')) if not unicodedata.combining(x))
    return {w for w in re.findall(r'[a-z]{3,}', s)} - {'rue', 'avenue', 'boulevard', 'place', 'quai', 'cours', 'allee', 'allees', 'route', 'chemin', 'passage', 'impasse', 'chaussee', 'square', 'street', 'road', 'des', 'les', 'the', 'bis', 'ter', 'saint', 'sainte'}
def bonne_rue(adr, lu):
    """le nom de la rue demandée doit se retrouver dans le résultat (« rue Durantin, Montmartre » ne doit pas donner la rue Montmartre)"""
    a = mots(adr.split(',')[0]); return not a or len(a & mots(lu)) >= max(1, len(a) - 1)
def cherche(ed, adr, c, comm, k=''):
    if ed == 'newyork':  # OpenStreetMap écrit « 8th Avenue »
        for x, y in ORD.items(): adr = re.sub(r'\b' + x + r' Avenue\b', y + ' Avenue', adr)
    adr = re.sub(r'\s*\(.*\)$', '', adr); num = re.match(r'\s*(\d+)', adr); mx = 12 if comm else 30 if ed == 'newyork' and k in ('longisland', 'westchester') else 6
    villes = [c[0]] if comm else [ENV.get(k) or ARR.get(k, 'Manhattan') + ', ' + VILLE[ed]] if ed == 'newyork' else [VILLE[ed]] if ed in HORS else [c[0], VILLE.get(ed, '')]
    for v in villes:
        q = adr if re.search(r'\b\d{5}\b', adr) else adr + ', ' + v
        if ed in HORS:
            time.sleep(1.1)
            for r in get('https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'jsonv2', 'limit': 3, 'addressdetails': 1})):
                la, lo = float(r['lat']), float(r['lon'])
                if num and not str(r.get('address', {}).get('house_number', '')).startswith(num[1]): continue
                if km(la, lo, c[1], c[2]) <= mx and bonne_rue(adr, r.get('display_name', '')): return la, lo
        else:
            for r in get('https://data.geopf.fr/geocodage/search?' + urllib.parse.urlencode({'q': q, 'limit': 3, 'lat': c[1], 'lon': c[2]})).get('features', []):
                p = r['properties']; lo, la = r['geometry']['coordinates'][:2]
                if p.get('score', 0) < .55 or (num and p.get('type') != 'housenumber') or p.get('type') == 'municipality': continue
                if km(la, lo, c[1], c[2]) <= mx and bonne_rue(adr, str(p.get('street') or p.get('name') or '')): return la, lo
    return None
def main():
    for nom in ('_restos_semaine', '_hotels'):
        f = D / (nom + '.json'); brut = f.read_text('utf-8'); j = json.loads(brut); n = 0; non = []
        for ed in j:
            g = json.loads((D / (ed + '.json')).read_text('utf-8')); C = g['C']; comm = ed == 'lille' or bool((g.get('meta') or {}).get('comm'))
            for k, l in [z for s in (j[ed], j[ed].get('suivante') or {}) for z in s.get('C', {}).items()]:
                if k not in C: continue
                for r in l:
                    if isinstance(r[7], (int, float)) and isinstance(r[8], (int, float)): continue
                    try: x = cherche(ed, r[1], C[k], comm, k)
                    except Exception as e: print('  réseau :', ed, r[0], e); x = None
                    if x: r[7], r[8] = round(x[0], 6), round(x[1], 6); n += 1; print('  placé :', ed, k, '|', r[0], '|', r[1], r[7], r[8])
                    else: non.append(ed + ' ' + r[0] + ' (' + r[1] + ')')
        if n: f.write_text(json.dumps(j, ensure_ascii=False, indent=1) + ('\n' if brut.endswith('\n') else ''), 'utf-8')
        print(nom, ':', n, 'placés,', len(non), 'sans position :', ' ; '.join(non))
main()
