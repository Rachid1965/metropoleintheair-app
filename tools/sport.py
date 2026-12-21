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
from live_dt import METROS  # noqa: E402  (zones et communes déjà utilisées par le flux)

API = 'https://equipements.sports.gouv.fr/api/explore/v2.1/catalog/datasets/data-es/exports/json'
OUT = 'data/sport'
UA = {'User-Agent': 'MetropoleInTheAir-sport/1.0 (contact@metropoleintheair.com)'}

# Applis traitées : centre, rayon (km), communes reconnues (None = toutes celles du rayon)
CIBLES = {
    'annoeullin': {'centre': (50.5313, 2.9340), 'rayon': 13, 'communes': None},
    'dunkerque': {'centre': (51.03775, 2.37666), 'rayon': 22, 'communes': METROS['dunkerque']['communes']},
    'lille': {'centre': (50.64, 3.03), 'rayon': 26, 'communes': METROS['mel']['communes']},  # appli lilloise : les communes de la MEL
    # édition lyonnaise du guide : les 59 communes de la Métropole de Lyon (EPCI 200046977) ; centre = place Bellecour
    'lyon': {'centre': (45.7578, 4.8320), 'rayon': 30, 'communes': None, 'epci': '200046977'},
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


def charger(lat, lon, rayon, epci=None):
    w = f"within_distance(equip_coordonnees, geom'POINT({lon} {lat})', {rayon}km) and inst_hs_bool=\"Non\""
    if epci:
        w += f' and epci_code="{epci}"'
    sel = ','.join(['inst_numero', 'inst_nom', 'inst_adresse', 'inst_cp', 'new_name', 'equip_nom', 'equip_type_name',
                    'equip_type_famille', 'equip_utilisateur', 'equip_acc_libre', 'equip_url', 'equip_coordonnees'])
    url = API + '?' + urllib.parse.urlencode({'where': w, 'select': sel})
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        return json.load(r)


def construire(cle, c):
    lat, lon = c['centre']
    rows = charger(lat, lon, c['rayon'], c.get('epci'))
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


def main():
    os.makedirs(OUT, exist_ok=True)
    for cle, c in CIBLES.items():
        d = construire(cle, c)
        with open(os.path.join(OUT, cle + '.json'), 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
        print(cle, json.dumps(d['stats'], ensure_ascii=False))


if __name__ == '__main__':
    main()
