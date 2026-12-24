"""Téléphones OpenStreetMap sans passer par les serveurs Overpass (souvent saturés) — 22/12/2026.

On télécharge les copies régionales de la carte (Geofabrik, © contributeurs OpenStreetMap, ODbL), on garde
avec osmium les seuls objets qui ont un téléphone ou un e-mail, puis on écrit pour chaque zone la liste des
candidats, au format attendu par tools/contacts.py (même filtre que la requête Overpass) :
  $OSM_LOCAL/<lat>_<lon>_<km>.json = [[nom, lat, lon, tel, mail], ...]
Ces fichiers restent dans le dossier temporaire du robot : ils ne sont pas publiés.
Lancé par .github/workflows/telephones-carte.yml (osmium-tool installé par apt).
"""
import json, math, os, subprocess, sys, urllib.request

sys.path.insert(0, os.path.dirname(__file__))
import contacts  # noqa: E402
from sport import CIBLES  # noqa: E402

G = 'https://download.geofabrik.de/'
REG = {  # zone -> extrait régional
    'nord-pas-de-calais': 'europe/france/nord-pas-de-calais', 'rhone-alpes': 'europe/france/rhone-alpes',
    'languedoc-roussillon': 'europe/france/languedoc-roussillon', 'limousin': 'europe/france/limousin',
    'bretagne': 'europe/france/bretagne', 'poitou-charentes': 'europe/france/poitou-charentes',
    'aquitaine': 'europe/france/aquitaine', 'provence-alpes-cote-d-azur': 'europe/france/provence-alpes-cote-d-azur',
    'midi-pyrenees': 'europe/france/midi-pyrenees', 'ile-de-france': 'europe/france/ile-de-france',
    'alsace': 'europe/france/alsace', 'pays-de-la-loire': 'europe/france/pays-de-la-loire',
    'switzerland': 'europe/switzerland', 'greater-london': 'europe/united-kingdom/england/greater-london',
    'belgium': 'europe/belgium',
}
ZONE_REG = {
    'annoeullin': ['nord-pas-de-calais'], 'roubaix': ['nord-pas-de-calais', 'belgium'],
    'dunkerque': ['nord-pas-de-calais'], 'lille': ['nord-pas-de-calais', 'belgium'],
    'saintchamond': ['rhone-alpes'], 'lyon': ['rhone-alpes'], 'montpellier': ['languedoc-roussillon'],
    'limoges': ['limousin'], 'quimper': ['bretagne'], 'niort': ['poitou-charentes'], 'mulhouse': ['alsace'], 'bergerac': ['aquitaine'], 'biarritz': ['aquitaine'],
    'bordeaux': ['aquitaine'], 'cannes': ['provence-alpes-cote-d-azur'], 'saintsardos': ['midi-pyrenees'],
    'toulouse': ['midi-pyrenees'], 'paris': ['ile-de-france'], 'strasbourg': ['alsace'],
    'nantes': ['pays-de-la-loire'], 'martigny': ['switzerland'], 'londres': ['greater-london'],
    'bruxelles': ['belgium'],
}
AMEN = {'restaurant', 'cafe', 'bar', 'pub', 'fast_food', 'biergarten', 'ice_cream'}
TOUR = {'hotel', 'guest_house', 'hostel', 'motel', 'apartment', 'chalet'}
OUT = os.environ.get('OSM_LOCAL', '/tmp/osmloc')
TMP = os.environ.get('RUNNER_TEMP', '/tmp')


def zones():
    z = [(k, c['centre'][0], c['centre'][1], c['rayon']) for k, c in CIBLES.items()]
    z += [(k, la, lo, km) for k, (la, lo, km) in contacts.EDITIONS.items()]
    return z


def charger(slug):
    base = G + REG[slug]
    nom = os.path.basename(REG[slug])
    pbf = os.path.join(TMP, nom + '.osm.pbf')
    for u in (base + '-latest.osm.pbf', base + '/' + nom + '-latest.osm.pbf'):
        try:
            req = urllib.request.Request(u, headers=contacts.UA)
            with urllib.request.urlopen(req, timeout=600) as r, open(pbf, 'wb') as f:
                while True:
                    b = r.read(1 << 20)
                    if not b:
                        break
                    f.write(b)
            break
        except Exception as e:  # noqa: BLE001
            print('  ', u, e)
    else:
        raise RuntimeError('extrait introuvable : ' + slug)
    flt, seq = pbf + '.f.pbf', pbf + '.geojsonseq'
    subprocess.run(['osmium', 'tags-filter', '-O', pbf, 'nwr/phone', 'nwr/contact:phone', 'nwr/contact:mobile',
                    'nwr/email', 'nwr/contact:email', '-o', flt], check=True)
    os.remove(pbf)
    subprocess.run(['osmium', 'export', '-O', flt, '-f', 'geojsonseq', '-o', seq], check=True)
    os.remove(flt)
    res = []
    for ligne in open(seq, encoding='utf-8'):
        try:
            o = json.loads(ligne.lstrip('\x1e'))
        except ValueError:
            continue
        t = o.get('properties') or {}
        if not t.get('name'):
            continue
        if not (t.get('amenity') in AMEN or t.get('tourism') in TOUR or t.get('leisure') or t.get('sport')
                or t.get('club') == 'sport'):
            continue
        tel = contacts.tel_propre(t.get('phone') or t.get('contact:phone') or t.get('contact:mobile'))
        mail = (t.get('email') or t.get('contact:email') or '').split(';')[0].strip()
        if not (tel or mail):
            continue
        pts = []

        def aplat(c):
            if c and isinstance(c[0], (int, float)):
                pts.append(c)
            else:
                for x in c or []:
                    aplat(x)
        aplat((o.get('geometry') or {}).get('coordinates'))
        if not pts:
            continue
        lo = sum(p[0] for p in pts) / len(pts)
        la = sum(p[1] for p in pts) / len(pts)
        res.append((t['name'], round(la, 6), round(lo, 6), tel, mail))
    os.remove(seq)
    print(slug, len(res), 'lieux avec téléphone ou e-mail')
    return res


def main():
    os.makedirs(OUT, exist_ok=True)
    Z = zones()
    par_reg = {}
    for k, la, lo, km in Z:
        for r in ZONE_REG.get(k, []):
            par_reg.setdefault(r, []).append((la, lo, km))
    faits = 0
    tous = {}
    for slug in par_reg:
        try:
            tous[slug] = charger(slug)
        except Exception as e:  # noqa: BLE001
            print('::warning::', slug, e)
    for k, la, lo, km in Z:
        regs = [r for r in ZONE_REG.get(k, []) if r in tous]
        if not regs:
            continue
        c = [x for r in regs for x in tous[r] if contacts.dist(la, lo, x[1], x[2]) <= km * 1000]
        with open(os.path.join(OUT, contacts.fichier_local(la, lo, km)), 'w', encoding='utf-8') as f:
            json.dump(c, f, ensure_ascii=False)
        print(k, len(c), 'candidats')
        faits += 1
    print(faits, 'zones prêtes dans', OUT)
    return faits


if __name__ == '__main__':
    sys.exit(0 if main() else 1)
