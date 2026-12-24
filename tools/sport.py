#!/usr/bin/env python3
"""Lieux de sport et de loisirs ouverts au public, pour la rubrique « Sport et loisirs » des applis.

Source : Data ES, recensement des équipements sportifs du ministère chargé des Sports
(equipements.sports.gouv.fr, Licence Ouverte 2.0). Lancé par .github/workflows/sport.yml
(une fois par mois et sur demande). Produit data/sport/<cle>.json :
  {"generated": ISO, "source": "...", "lieux": [{"n": nom, "c": commune, "k": clé commune,
   "a": adresse, "la": lat, "lo": lon, "u": site, "cat": [catégories], "t": [types]}]}
Les horaires et tarifs ne sont pas dans la source : l'appli renvoie vers le site du lieu.
"""
import json, math, os, re, sys, unicodedata, urllib.parse, urllib.request, datetime as dt

sys.path.insert(0, os.path.dirname(__file__))
from contacts import enrichir, tel_propre  # noqa: E402  (téléphones d'après OpenStreetMap)
from live_dt import METROS  # noqa: E402  (zones et communes déjà utilisées par le flux)

API = 'https://equipements.sports.gouv.fr/api/explore/v2.1/catalog/datasets/data-es/exports/json'
OUT = 'data/sport'
UA = {'User-Agent': 'MetropoleInTheAir-sport/1.0 (contact@metropoleintheair.com)'}

# Applis traitées : centre, rayon (km), communes reconnues (None = toutes celles du rayon)
def _zone(k, marge=3):
    la, lo, r = METROS[k]['geo'].split(',')
    return (float(la), float(lo)), float(r.replace('km', '')) + marge


def _metros(k, cle=None):
    c, r = _zone(k)
    return {'centre': c, 'rayon': r, 'communes': METROS[k]['communes']}


# Applis traitées : centre, rayon (km), communes reconnues (None = toutes celles du rayon),
# filtre facultatif (epci, dep) ; source 'osm' pour la Suisse (Data ES ne couvre que la France)
CIBLES = {
    # applis par ville (data/sport/<CFG.key>.json)
    'annoeullin': {'centre': (50.5313, 2.9340), 'rayon': 13, 'communes': None},
    'roubaix': {'centre': (50.6900, 3.1817), 'rayon': 12, 'communes': None},
    'dunkerque': {'centre': (51.03775, 2.37666), 'rayon': 22, 'communes': METROS['dunkerque']['communes']},
    'saintchamond': _metros('saintchamond'),
    'montpellier': _metros('montpellier'),  # sert aussi à l'édition Montpellier du guide
    'limoges': _metros('limoges'),
    'quimper': _metros('cornouaille'),  # appli CornouailleInTheAir (CFG.key = quimper)
    'niort': _metros('niort'),
    'mulhouse': _metros('mulhouse'),  # appli MulhouseInTheAir (22/12/2026)
    'bergerac': _metros('bergerac'),
    'biarritz': _metros('biarritz'),  # appli BiarritzInTheAir (24/12/2026)
    'cannes': _metros('cannes'),
    'saintsardos': _metros('saintsardos'),
    'martigny': dict(_metros('martigny'), source='osm'),
    # éditions du guide MetropoleInTheAir (data/sport/<métropole>.json)
    'lille': {'centre': (50.64, 3.03), 'rayon': 26, 'communes': METROS['mel']['communes']},  # aussi l'appli lilloise
    'lyon': {'centre': (45.7578, 4.8320), 'rayon': 30, 'communes': None, 'epci': '200046977'},  # place Bellecour
    'paris': {'centre': (48.8566, 2.3522), 'rayon': 15, 'communes': None, 'dep': '75'},  # Hôtel de Ville ; Paris intra-muros
    'strasbourg': {'centre': (48.5817, 7.7509), 'rayon': 25, 'communes': None, 'epci': '246700488'},  # place Kléber
    'toulouse': {'centre': (43.6045, 1.4440), 'rayon': 30, 'communes': None, 'epci': '243100518'},  # Capitole
    'bordeaux': {'centre': (44.8412, -0.5800), 'rayon': 30, 'communes': None, 'epci': '243300316'},  # place de la Comédie
    'nantes': {'centre': (47.2133, -1.5582), 'rayon': 30, 'communes': METROS['nantesv']['communes'], 'epci': '244400404'},  # communes : filtre « Où ? » de l'appli NantesInTheAir  # place Royale
    # hors de France (OpenStreetMap), golfs seulement (demande de Christophe du 21/12/2026)
    'londres': {'centre': (51.5074, -0.1278), 'rayon': 15, 'communes': None, 'source': 'osm', 'golf_seul': True},  # Trafalgar Square ; Grand Londres
    'bruxelles': {'centre': (50.8467, 4.3525), 'rayon': 18, 'communes': None, 'source': 'osm', 'golf_seul': True},  # Grand-Place ; Région bruxelloise et proche périphérie
}
if len(sys.argv) > 1:
    CIBLES = {k: v for k, v in CIBLES.items() if k in sys.argv[1:]}


def norm(s):
    s = (s or '').replace('œ', 'oe').replace('Œ', 'oe')
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


NAUT = {"Site d'activités aquatiques et nautiques", "Stade d’eau vive", "Téléski nautique", "Stade de canoë-kayak de vitesse",
        "Stade d’aviron", "Bâtiment Nautique", "Port de plaisance", "Stade de ski nautique", "Site de plongée", "Stade mixte"}
NATURE = {'Boucle de randonnée', 'Parcours sportif/santé', 'Parcours fixe de course d’orientation', 'Relais rando-vélo',
          'Stade VTT de proximité', 'Piste de descente', 'Domaine nordique', 'Domaine de ski alpin', 'Piste de luge'}
LOISIRS = {'Bowling', 'Piste de kart', 'Salle de trampoline', 'Salle ou terrain de paintball', 'Salle ou terrain de jorkyball',
           'Simulateur de chute libre', 'Salle de billard', 'Terrain de soccer', 'Terrain de foot 5x5'}


def categorie(f, t):
    """Catégorie de l'appli pour une famille / un type Data ES, ou None si le type n'est pas retenu."""
    if f == 'Bassin de natation' or t in ("Bassin d'exercices aquatiques", 'Baignade aménagée'):
        return 'piscine'
    if f == 'Court de tennis' or t in ('Piste de padel', 'Salle ou terrain de squash', 'Salle ou terrain de badminton', 'Mur de tennis'):
        return 'raquettes'
    if f == 'Parcours de golf':
        return 'golf'
    if f in ('Aire de sports de glaces', 'Skatepark & vélo Freestyle') or t in ('Salle de patinage sur roulette', 'Pumptrack', 'Parkour/blocpark'):
        return 'glisse'
    if f == "Structure Artificielle d'Escalade" or t in ("Site d'escalade en falaise", "Site de blocs d'escalade", 'Via ferrata / Via corda',
                                                          "Parcours Acrobatique en Hauteur/Site d'accrobranche"):
        return 'escalade'
    if t in NAUT or t == 'Site de char à voile':
        return 'nautique'
    if f == 'Equipement équestre' and t != 'Hippodrome':
        return 'equitation'
    if t in NATURE:
        return 'nature'
    if t in ('Multisports/City-stades', 'Aire de fitness/street workout', 'Terrain de basket-ball 3x3'):
        return 'libre'
    if t in LOISIRS:
        return 'loisirs'
    if t in ('Salle de musculation/cardiotraining', 'Salle de cours collectifs'):
        return 'forme'
    return None


# Catégories où l'accès du public doit être indiqué expressément (sinon ce sont surtout des équipements de clubs ou d'écoles)
STRICT = {'raquettes', 'forme', 'libre', 'piscine'}
EXCLU = re.compile(r"\b(coll[eè]ge|lyc[ée]e|[ée]cole|groupe scolaire|epsm|h[oô]pital|clinique|caserne|centre p[ée]nitentiaire|maison d.arr[eê]t|"
                   r"ehpad|ime\b|iem\b|r[ée]sidence s[ée]niors?|universit[ée]|staps|creps)", re.I)
# Resserrage (21/12/2026, Christophe : « sinon trop d'info ») : catégories retirées et tri plus strict
RETIREES = {'libre', 'forme'}  # city-stades / fitness en accès libre, salles de forme : listes longues et peu utiles pour une sortie
EQUI_OK = re.compile(r"centre [ée]questre|poney|club hippique|[ée]quitation|[ée]questre|[ée]curie|ranch|cheval|chevaux|haras|attelage|manège|manege", re.I)
EQUI_NON = re.compile(r"pension|[ée]levage|particulier|priv[ée]", re.I)
GYM = re.compile(r"gymnase|complexe sportif|salle (de sport|des sports|omnisports|polyvalente|municipale)|halle des sports|palais des sports|cosec", re.I)


def garder(cat, nom, t):
    if cat in RETIREES:
        return False
    if cat == 'equitation':
        return (t == 'Structure de tourisme équestre' or bool(EQUI_OK.search(nom))) and not EQUI_NON.search(nom)
    if cat == 'escalade' and t == "Structure Artificielle d'Escalade" and GYM.search(nom):
        return False
    return True


PETITS = {'de', 'du', 'des', 'la', 'le', 'les', 'et', 'à', 'au', 'aux', "d'", "l'", 'sur', 'en'}


def joli(s):
    s = re.sub(r'\s+', ' ', (s or '').strip())
    if not s:
        return s
    if s != s.upper():
        return s[:1].upper() + s[1:]
    mots = s.lower().split(' ')
    return ' '.join(m if (i and m in PETITS) else m[:1].upper() + m[1:] for i, m in enumerate(mots))


def dist(a, b, c, d):
    r = math.pi / 180
    x = (d - b) * r * math.cos((a + c) / 2 * r)
    return 6371 * math.hypot(x, (c - a) * r)


def charger(lat, lon, rayon, epci=None, dep=None):
    w = f"within_distance(equip_coordonnees, geom'POINT({lon} {lat})', {rayon}km) and inst_hs_bool=\"Non\""
    if epci:
        w += f' and epci_code="{epci}"'
    if dep:
        w += f' and dep_code="{dep}"'
    sel = ','.join(['inst_numero', 'inst_nom', 'inst_adresse', 'inst_cp', 'new_name', 'equip_nom', 'equip_type_name',
                    'equip_type_famille', 'equip_utilisateur', 'equip_acc_libre', 'equip_url', 'equip_coordonnees'])
    url = API + '?' + urllib.parse.urlencode({'where': w, 'select': sel})
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        return json.load(r)


def construire(cle, c):
    lat, lon = c['centre']
    if c.get('source') == 'osm':
        return construire_osm(cle, c)
    rows = charger(lat, lon, c['rayon'], c.get('epci'), c.get('dep'))
    sites = {}
    stats = {'equipements': len(rows), 'hors_type': 0, 'non_public': 0, 'exclus_nom': 0, 'hors_communes': 0}
    for r in rows:
        cat = categorie(r.get('equip_type_famille'), r.get('equip_type_name'))
        if not cat:
            stats['hors_type'] += 1
            continue
        ut = str(r.get('equip_utilisateur') or '')
        public = 'Individuel' in ut or r.get('equip_acc_libre') in (True, 'true', 'Oui')
        if cat in STRICT and not public or (cat not in STRICT and ut and not public and 'Clubs' not in ut and 'Autre' not in ut):
            stats['non_public'] += 1
            continue
        nom = r.get('inst_nom') or r.get('equip_nom') or ''
        if not garder(cat, nom, r.get('equip_type_name') or ''):
            stats['resserre'] = stats.get('resserre', 0) + 1
            continue
        if EXCLU.search(nom):
            stats['exclus_nom'] += 1
            continue
        commune = r.get('new_name') or ''
        commune = re.sub(r'\s+Arrondissement$', '', commune)  # « Lyon 7e Arrondissement » → « Lyon 7e »
        if c['communes'] is not None:
            k = c['communes'].get(norm(commune))
            if not k:
                stats['hors_communes'] += 1
                continue
        else:
            k = norm(commune).replace(' ', '')[:14]
        g = r.get('equip_coordonnees') or {}
        if not g.get('lat'):
            continue
        s = sites.setdefault(r.get('inst_numero') or nom, {
            'n': joli(nom), 'c': commune, 'k': k,
            'a': ' '.join(x for x in (joli(r.get('inst_adresse') or ''), r.get('inst_cp') or '', commune) if x),
            'la': round(g['lat'], 5), 'lo': round(g['lon'], 5), 'u': '', 'cat': [], 't': []})
        if cat not in s['cat']:
            s['cat'].append(cat)
        t = r.get('equip_type_name')
        if t and t not in s['t']:
            s['t'].append(t)
        u = (r.get('equip_url') or '').strip()
        if u and not s['u'] and re.match(r'https?://', u):
            s['u'] = u
    lieux = sorted(sites.values(), key=lambda s: dist(lat, lon, s['la'], s['lo']))
    for s in lieux:
        s['t'] = s['t'][:5]
    stats['lieux'] = len(lieux)
    stats['par_categorie'] = {}
    for s in lieux:
        for x in s['cat']:
            stats['par_categorie'][x] = stats['par_categorie'].get(x, 0) + 1
    return {'generated': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'centre': [lat, lon],
            'source': "Data ES – recensement des équipements sportifs, ministère chargé des Sports (Licence Ouverte 2.0)",
            'stats': stats, 'lieux': lieux}


# --- Suisse (Martigny) : OpenStreetMap (© contributeurs OpenStreetMap, ODbL) ---
OVERPASS = ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter',
            'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter')


def cat_osm(t):
    le, sp = t.get('leisure', ''), t.get('sport', '')
    if le in ('water_park', 'swimming_pool') or 'swimming' in sp:
        return 'piscine'
    if any(x in sp for x in ('tennis', 'padel', 'squash', 'badminton')):
        return 'raquettes'
    if le == 'golf_course' or sp == 'golf':
        return 'golf'
    if le == 'ice_rink' or any(x in sp for x in ('skateboard', 'ice_skating', 'roller_skating')):
        return 'glisse'
    if 'climbing' in sp or le == 'high_ropes_course':
        return 'escalade'
    if le == 'horse_riding' or 'equestrian' in sp:
        return 'equitation'
    if any(x in sp for x in ('canoe', 'sailing', 'rowing', 'kitesurfing', 'water_ski')):
        return 'nautique'
    if le in ('bowling_alley', 'trampoline_park', 'miniature_golf') or any(x in sp for x in ('bowling', 'karting')):
        return 'loisirs'
    if le == 'fitness_centre' or 'fitness' in sp:
        return 'forme'
    return None


def construire_osm(cle, c):
    lat, lon = c['centre']
    r = int(c['rayon'] * 1000)
    a = f'(around:{r},{lat},{lon})'
    if c.get('golf_seul'):
        q = f'[out:json][timeout:120];(nwr{a}[leisure=golf_course][name];);out center tags;'
    else:
     q = (f'[out:json][timeout:120];('
         f'nwr{a}[leisure~"^(sports_centre|water_park|golf_course|ice_rink|horse_riding|fitness_centre|bowling_alley|trampoline_park|miniature_golf|high_ropes_course)$"][name];'
         f'nwr{a}[leisure=pitch][sport~"tennis|padel|squash|skateboard"][name];'
         f'nwr{a}[sport~"climbing|karting|swimming"][name];'
         f'nwr{a}[leisure=swimming_pool][name];'
         f');out center tags;')
    data = None
    for u in OVERPASS:
        try:
            req = urllib.request.Request(u, data=urllib.parse.urlencode({'data': q}).encode(),
                                         headers=dict(UA, Accept='application/json', **{'Content-Type': 'application/x-www-form-urlencoded'}))
            with urllib.request.urlopen(req, timeout=180) as f:
                data = json.load(f)
            break
        except Exception as e:  # noqa: BLE001
            print('overpass', u, e)
    if data is None:
        raise SystemExit('Overpass indisponible')
    sites, stats = {}, {'elements': len(data.get('elements', [])), 'hors_type': 0, 'prive': 0}
    for e in data.get('elements', []):
        t = e.get('tags', {})
        if t.get('access') in (('private', 'no') if c.get('golf_seul') else ('private', 'no', 'customers', 'members')):
            stats['prive'] += 1
            continue
        cat = cat_osm(t)
        if c.get('golf_seul') and cat != 'golf':
            cat = None
        if cat in RETIREES:
            cat = None
        if cat == 'escalade' and t.get('leisure') not in ('sports_centre', 'high_ropes_course'):
            cat = None  # falaises et voies d'escalade : trop nombreuses ; seulement salles et accrobranches
        if not cat:
            stats['hors_type'] += 1
            continue
        g = e.get('center') or {'lat': e.get('lat'), 'lon': e.get('lon')}
        if not g.get('lat'):
            continue
        nom = t['name']
        if c.get('golf_seul'):
            if re.search(r"private|priv[ée]|footgolf|putting$|^(championship|old|new|coronation) course$", nom, re.I):
                continue
            nom = nom.split(' - ')[0].strip()  # un golf à plusieurs parcours = un seul lieu
            if any(norm(x['n']) == norm(nom) for x in sites.values()):
                continue
        if EXCLU.search(nom) or re.search(r'\b(spa|h[oô]tel|hotel|chalet|camping|r[ée]sidence|wellness|appartements?)\b', nom, re.I) or t.get('tourism'):
            continue
        ville = t.get('addr:city', '')
        k = (c['communes'] or {}).get(norm(ville), '')
        cle_site = norm(nom) + '|' + str(round(g['lat'], 3)) + '|' + str(round(g['lon'], 3))
        s = sites.setdefault(cle_site, {
            'n': nom, 'c': ville, 'k': k,
            'a': ' '.join(x for x in (t.get('addr:street', ''), t.get('addr:housenumber', ''), t.get('addr:postcode', ''), ville) if x),
            'la': round(g['lat'], 5), 'lo': round(g['lon'], 5),
            'u': t.get('website') or t.get('contact:website') or '', 'cat': [], 't': [],
            'tel': tel_propre(t.get('phone') or t.get('contact:phone') or ''), 'mail': (t.get('email') or t.get('contact:email') or '').split(';')[0]})
        if cat not in s['cat']:
            s['cat'].append(cat)
        for x in (t.get('sport', '').replace(';', ', '), t.get('leisure', '')):
            if x and x not in s['t'] and len(s['t']) < 4:
                s['t'].append(x.replace('_', ' '))
    lieux = sorted(sites.values(), key=lambda s: dist(lat, lon, s['la'], s['lo']))
    stats['lieux'] = len(lieux)
    stats['par_categorie'] = {}
    for s in lieux:
        for x in s['cat']:
            stats['par_categorie'][x] = stats['par_categorie'].get(x, 0) + 1
    return {'generated': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'centre': [lat, lon],
            'source': '© contributeurs OpenStreetMap (ODbL)', 'stats': stats, 'lieux': lieux}


def main():
    os.makedirs(OUT, exist_ok=True)
    echecs = []
    for cle, c in CIBLES.items():  # une ville en échec ne bloque pas les autres (son ancien fichier est gardé)
        try:
            d = construire(cle, c)
        except BaseException as e:  # noqa: BLE001
            print('::warning::', cle, 'non mis à jour :', e)
            echecs.append(cle)
            continue
        try:  # téléphones et e-mails (OpenStreetMap) ; sans eux la rubrique reste publiée
            la0, lo0 = c['centre']
            d['stats']['telephones'] = enrichir(d['lieux'], la0, lo0, c['rayon'])
        except Exception as e:  # noqa: BLE001
            print('::warning::', cle, 'téléphones non mis à jour :', e)
        try:  # numéros déjà trouvés lors d'un passage précédent : gardés si OpenStreetMap n'a pas répondu
            anc = json.load(open(os.path.join(OUT, cle + '.json'), encoding='utf-8'))['lieux']
            A = {}  # même nom à moins de 400 m : les coordonnées Data ES bougent un peu d'un passage à l'autre
            for x in anc:
                if x.get('tel') or x.get('mail'):
                    A.setdefault(x['n'], []).append(x)
            for p in d['lieux']:
                o = min(A.get(p['n'], []), key=lambda x: abs(x['la'] - p['la']) + abs(x['lo'] - p['lo']), default=None)
                if o and abs(o['la'] - p['la']) < 0.004 and abs(o['lo'] - p['lo']) < 0.006:
                    for k in ('tel', 'mail'):
                        if not p.get(k) and o.get(k):
                            p[k] = o[k]
        except (OSError, ValueError, KeyError):
            pass
        for p in d['lieux']:
            for k in ('tel', 'mail'):
                if not p.get(k):
                    p.pop(k, None)
        with open(os.path.join(OUT, cle + '.json'), 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
        print(cle, json.dumps(d['stats'], ensure_ascii=False))


if __name__ == '__main__':
    main()
