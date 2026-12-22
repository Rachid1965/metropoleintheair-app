"""Rattrapage horaire des téléphones (OpenStreetMap), demandé par Christophe le 22/12/2026 (« réessaie toutes les heures »).

Les serveurs publics Overpass sont souvent saturés : la recherche de nuit (tools/sport.py, tools/contacts.py) en rate.
Ce programme, lancé toutes les heures, reprend seulement les zones pas encore réussies depuis 20 h :
- les éditions du guide (« Où manger », « Où dormir ») -> data/guide/_contacts.json ;
- les villes de Sport et loisirs -> data/sport/<clé>.json.
Au plus 6 zones par passage, et arrêt dès que deux zones de suite restent sans réponse (pour ménager les serveurs).
État : data/sport/_tel_etat.json = {zone: date UTC de la dernière réussite}. Les numéros trouvés ne sont jamais effacés.
"""
import datetime as dt, json, os, sys

sys.path.insert(0, os.path.dirname(__file__))
import contacts  # noqa: E402
from sport import CIBLES  # noqa: E402

R = os.path.join(os.path.dirname(__file__), '..', 'data')
ETAT = os.path.join(R, 'sport', '_tel_etat.json')
TOUT = os.environ.get('TELEPHONES_TOUT') == '1'  # copie locale de la carte : toutes les zones, sans limite
MAX_ZONES = 99 if TOUT else 6
contacts.DELAI = 150
now = dt.datetime.now(dt.timezone.utc)
etat = json.load(open(ETAT, encoding='utf-8')) if os.path.exists(ETAT) else {}


def a_faire(z):
    t = etat.get(z)
    return TOUT or not t or now - dt.datetime.fromisoformat(t) > dt.timedelta(hours=20)


def nb_tel_sport(cle):
    p = os.path.join(R, 'sport', cle + '.json')
    return sum(1 for x in json.load(open(p, encoding='utf-8'))['lieux'] if x.get('tel')) if os.path.exists(p) else 0


# ordre : guide d'abord (aucun numéro pour l'instant), puis les villes de sport les moins pourvues
zones = [('guide', ed) for ed in contacts.EDITIONS if a_faire('guide:' + ed)]
zones += sorted((('sport', c) for c in CIBLES if a_faire('sport:' + c)), key=lambda z: nb_tel_sport(z[1]))
print(len(zones), 'zones à reprendre :', ', '.join(':'.join(z) for z in zones) or 'aucune')

faites = 0
for genre, z in zones:
    if faites >= MAX_ZONES:
        break
    try:
        if genre == 'guide':
            contacts.guide([z])  # lève RuntimeError si Overpass ne répond pas
        else:
            c = CIBLES[z]
            p = os.path.join(R, 'sport', z + '.json')
            if not os.path.exists(p):
                continue
            d = json.load(open(p, encoding='utf-8'))
            avant = sum(1 for x in d['lieux'] if x.get('tel'))
            d.setdefault('stats', {})['telephones'] = contacts.enrichir(d['lieux'], c['centre'][0], c['centre'][1], c['rayon'])
            with open(p, 'w', encoding='utf-8') as f:
                json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
            print('sport', z, avant, '->', d['stats']['telephones'], 'téléphones')
    except RuntimeError as e:
        print('::warning::', genre, z, e)
        if 'passage suivant' in str(e):
            break
        continue
    faites += 1
    if contacts.OSM_OK:  # sans OpenStreetMap (DATAtourisme seul), la zone sera reprise au passage suivant
        etat[genre + ':' + z] = now.isoformat(timespec='minutes')

with open(ETAT, 'w', encoding='utf-8') as f:
    json.dump(etat, f, ensure_ascii=False, indent=0, sort_keys=True)
print(faites, 'zones réussies')
