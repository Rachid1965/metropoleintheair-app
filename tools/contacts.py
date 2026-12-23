"""Téléphones (et e-mails) des lieux, d'après OpenStreetMap (© contributeurs OpenStreetMap, ODbL).

Demande de Christophe du 21/12/2026 : bouton « Appeler » pour Sport et loisirs, restaurants et hôtels.
Data ES (ministère) n'a pas de téléphone, et les sélections du guide n'en notaient pas : on les cherche dans
OpenStreetMap, en rapprochant chaque lieu par son nom et sa position. Pas de rapprochement sûr = pas de numéro.

- utilisé par tools/sport.py (fonction enrichir) ;
- lancé seul, il écrit data/guide/_contacts.json : {édition: {nom normalisé: [téléphone, e-mail]}} pour
  « Où manger » et « Où dormir » du guide (affichage : data/guide/contacts.js).
"""
import difflib, json, math, os, re, sys, time, unicodedata, urllib.parse, urllib.request

OVERPASS = ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter',
            'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter')
UA = {'User-Agent': 'MetropoleInTheAir-contacts/1.0 (contact@metropoleintheair.com)'}
VIDES = set('le la les l de du des d et a au aux en the of and club restaurant resto hotel hôtel brasserie bistrot '
            'cafe café bar sa sas sarl chez maison'.split())
_CACHE = {}
DELAI = 320  # secondes par essai (le rattrapage horaire en met moins)
_HS = 0  # zones de suite sans réponse d'Overpass


def n(s):
    s = unicodedata.normalize('NFKD', str(s or '').lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def mots(s):
    return [m for m in n(s).split() if m not in VIDES]


def sim(a, b):
    x, y = ' '.join(mots(a)), ' '.join(mots(b))
    if not x or not y:
        return 0.0
    r = difflib.SequenceMatcher(None, x, y).ratio()
    sx, sy = set(x.split()), set(y.split())
    if sx <= sy or sy <= sx:  # « Piscine Marx Dormoy » / « Piscine municipale Marx Dormoy »
        r = max(r, 0.8)
    return r


def dist(a, b, c, d):
    k = math.pi / 180
    return 6371000 * math.hypot((d - b) * k * math.cos((a + c) / 2 * k), (c - a) * k)


def tel_propre(t):
    t = (t or '').split(';')[0].strip()
    return t if len(re.sub(r'\D', '', t)) >= 8 else ''


def osm(lat, lon, km):
    """Lieux OSM nommés avec téléphone ou e-mail autour d'un point (une requête par zone, gardée en mémoire)."""
    cle = (round(lat, 3), round(lon, 3), km)
    if cle in _CACHE:
        return _CACHE[cle]
    loc = os.path.join(os.environ.get('OSM_LOCAL', '/tmp/osmloc'), fichier_local(lat, lon, km))
    if os.path.exists(loc):  # copie régionale de la carte déjà filtrée (tools/osm_local.py) : pas besoin d'Overpass
        _CACHE[cle] = [tuple(x) for x in json.load(open(loc, encoding='utf-8'))]
        return _CACHE[cle]
    a = f'(around:{int(km * 1000)},{lat},{lon})'
    sel = []
    for k in ('phone', 'contact:phone', 'email', 'contact:email'):
        for f in ('["amenity"~"^(restaurant|cafe|bar|pub|fast_food|biergarten|ice_cream)$"]',
                  '["tourism"~"^(hotel|guest_house|hostel|motel|apartment|chalet)$"]',
                  '["leisure"]', '["sport"]', '["club"="sport"]'):
            sel.append(f'nwr{a}{f}[name]["{k}"];')
    q = '[out:json][timeout:300];(' + ''.join(sel) + ');out center tags;'
    global _HS
    if _HS >= 2:  # deux zones de suite sans réponse : inutile d'insister pendant ce passage
        raise RuntimeError('Overpass indisponible (passage suivant)')
    data = None
    for essai, u in enumerate((OVERPASS[0], OVERPASS[0], OVERPASS[1], OVERPASS[0])):
        try:
            req = urllib.request.Request(u, data=urllib.parse.urlencode({'data': q}).encode(),
                                         headers=dict(UA, Accept='application/json'))
            with urllib.request.urlopen(req, timeout=DELAI) as f:
                data = json.load(f)
            if 'remark' in data and not data.get('elements'):
                raise RuntimeError(data['remark'][:120])
            break
        except Exception as e:  # noqa: BLE001
            data = None
            print('overpass', u, e)
            time.sleep(30 * (essai + 1))
    _HS = _HS + 1 if data is None else 0
    if data is None:
        raise RuntimeError('Overpass indisponible')
    res = []
    for e in data.get('elements', []):
        t = e.get('tags', {})
        g = e.get('center') or {'lat': e.get('lat'), 'lon': e.get('lon')}
        if g.get('lat') is None:
            continue
        tel = tel_propre(t.get('phone') or t.get('contact:phone') or t.get('contact:mobile'))
        mail = (t.get('email') or t.get('contact:email') or '').split(';')[0].strip()
        if tel or mail:
            res.append((t['name'], g['lat'], g['lon'], tel, mail))
    _CACHE[cle] = res
    time.sleep(3)
    return res


def fichier_local(lat, lon, km):
    return '%.3f_%.3f_%s.json' % (lat, lon, km)


DT_TYPES = ('FoodEstablishment', 'Accommodation', 'SportsAndLeisurePlace')
_DT = {}


def _premier(v):
    while isinstance(v, list):
        v = v[0] if v else None
    if isinstance(v, dict):
        for k in ('@fr', 'fr', '@value', 'value', '@en'):
            if k in v:
                return _premier(v[k])
        return None
    return v


def _tous(v):
    if isinstance(v, list):
        return [y for x in v for y in _tous(x)]
    if isinstance(v, dict):
        return [y for x in v.values() for y in _tous(x)]
    return [str(v)] if v else []


def datatourisme(lat, lon, km):
    """Restaurants, hébergements et lieux de sport ou de loisirs des offices de tourisme (DATAtourisme,
    Licence Ouverte Etalab 2.0), avec leur téléphone. France seulement ; clé lue dans DATATOURISME_KEY."""
    key = os.environ.get('DATATOURISME_KEY', '').strip()
    cle = (round(lat, 3), round(lon, 3), km)
    if not key:
        return []
    if cle in _DT:
        return _DT[cle]
    res = []
    for T in DT_TYPES:
        for mode in ('type', 'filters'):
            q = {'geo_distance': '%s,%s,%skm' % (lat, lon, km), 'page_size': 100, 'lang': 'fr',
                 'fields': 'uuid,label,type,isLocatedAt,hasContact'}
            if mode == 'type':
                q['type'] = T
            else:
                q['filters'] = 'type[eq]=' + T
            url, pages, objs, bon = 'https://api.datatourisme.fr/v1/placeOfInterest?' + urllib.parse.urlencode(q), 0, [], True
            while url and pages < 40:
                req = urllib.request.Request(url, headers=dict(UA, Accept='application/json', **{'X-API-Key': key}))
                try:
                    with urllib.request.urlopen(req, timeout=90) as f:
                        j = json.load(f)
                except Exception as e:  # noqa: BLE001
                    print('datatourisme', T, mode, e)
                    bon = False
                    break
                lot = j.get('objects') or []
                if pages == 0 and lot and not any(T in (o.get('type') or []) for o in lot):
                    bon = False  # le filtre n'a pas été appliqué : on essaie l'autre écriture
                    break
                objs += lot
                nxt = (j.get('meta') or {}).get('next')
                url = nxt if nxt and nxt.startswith('http') else ('https://api.datatourisme.fr' + nxt if nxt else None)
                pages += 1
            if bon:
                break
        for o in objs:
            if T not in (o.get('type') or []):
                continue
            nom = _premier(o.get('label'))
            loc = o.get('isLocatedAt') or [{}]
            loc = loc[0] if isinstance(loc, list) and loc else (loc if isinstance(loc, dict) else {})
            g = loc.get('geo') or {}
            try:
                la, lo = float(g.get('latitude')), float(g.get('longitude'))
            except (TypeError, ValueError):
                continue
            tel, mail = '', ''
            for c in (o.get('hasContact') or []):
                tel = tel or tel_propre(next(iter(_tous(c.get('telephone'))), ''))
                mail = mail or next(iter(_tous(c.get('email'))), '').strip()
            if nom and (tel or mail):
                res.append((nom, la, lo, tel, mail))
        print('datatourisme', T, len(objs), 'fiches')
    _DT[cle] = res
    return res


OSM_OK = True  # la dernière zone a-t-elle eu ses données OpenStreetMap ?


def candidats(lat, lon, km):
    """OpenStreetMap (copie locale ou Overpass) + DATAtourisme ; une panne d'un côté ne bloque pas l'autre."""
    global OSM_OK
    try:
        o, OSM_OK = osm(lat, lon, km), True
    except RuntimeError:
        o, OSM_OK = [], False
        d = datatourisme(lat, lon, km)
        if not d:
            raise
        return d
    return o + datatourisme(lat, lon, km)


def trouver(nom, la, lo, cands):
    """Meilleur lieu OSM pour ce nom ; sans position, il faut un nom quasi identique et unique dans la zone."""
    best, bs = None, 0
    if la is None or lo is None:
        ok = [c for c in cands if sim(nom, c[0]) >= 0.92]
        return ok[0] if len(ok) == 1 else None
    for c in cands:
        d = dist(la, lo, c[1], c[2])
        if d > 300:
            continue
        s = sim(nom, c[0])
        if (d <= 300 and s >= 0.62) or (d <= 60 and s >= 0.45):
            sc = s - d / 3000
            if sc > bs:
                best, bs = c, sc
    return best


def enrichir(lieux, lat, lon, km):
    """Ajoute 'tel' et 'mail' aux lieux de Sport et loisirs (clés n, la, lo) ; renvoie le nombre de téléphones."""
    cands = candidats(lat, lon, km)
    nb = 0
    for p in lieux:
        if p.get('tel'):
            nb += 1
            continue
        c = trouver(p['n'], p.get('la'), p.get('lo'), cands)
        if c:
            if c[3]:
                p['tel'] = c[3]
                nb += 1
            if c[4]:
                p['mail'] = c[4]
    return nb


# --- guide : « Où manger » et « Où dormir » ---
EDITIONS = {  # centre, rayon (km)
    'paris': (48.8566, 2.3522, 15), 'londres': (51.5074, -0.1278, 15), 'bruxelles': (50.8467, 4.3525, 15),
    'lille': (50.64, 3.03, 20), 'lyon': (45.7578, 4.8320, 15), 'strasbourg': (48.5817, 7.7509, 12),
    'toulouse': (43.6045, 1.4440, 15), 'bordeaux': (44.8412, -0.5800, 15), 'nantes': (47.2133, -1.5582, 15),
    'montpellier': (43.6108, 3.8767, 15),
}


def guide(seules=None):
    """seules : liste d'éditions (rattrapage horaire, tools/telephones.py) ; alors une panne d'Overpass est signalée."""
    R = os.path.join(os.path.dirname(__file__), '..', 'data', 'guide')
    load = lambda f: json.load(open(os.path.join(R, f), encoding='utf-8'))  # noqa: E731
    hot, sem = load('_hotels.json'), load('_restos_semaine.json')
    out_p = os.path.join(R, '_contacts.json')
    out = json.load(open(out_p, encoding='utf-8')) if os.path.exists(out_p) else {}
    for ed, (la, lo, km) in EDITIONS.items():
        if seules and ed not in seules:
            continue
        lieux = []  # (nom, lat, lon)
        if os.path.exists(os.path.join(R, ed + '.json')):
            for lst in load(ed + '.json').get('R', {}).values():
                lieux += [(r[0], r[3] if len(r) > 3 else None, r[4] if len(r) > 4 else None) for r in lst]
        for lst in sem.get(ed, {}).get('C', {}).values():
            lieux += [(r[0], r[7], r[8]) for r in lst]
        for lst in hot.get(ed, {}).get('C', {}).values():
            lieux += [(r[0], r[7] if len(r) > 7 else None, r[8] if len(r) > 8 else None) for r in lst]
        try:
            cands = candidats(la, lo, km)
        except RuntimeError as e:
            if seules:
                raise
            print('::warning::', ed, e)
            continue
        d = out.setdefault(ed, {})
        nt = 0
        for nom, a, b in lieux:
            c = trouver(nom, a, b, cands)
            if c and (c[3] or c[4]):
                avant = d.get(n(nom)) or ['', '']  # ne jamais effacer un numéro déjà relevé (ex. relevés à la main)
                d[n(nom)] = [c[3] or avant[0], c[4] or avant[1]]
                nt += bool(d[n(nom)][0])
        print(ed, len(lieux), 'lieux,', nt, 'téléphones')
    with open(out_p, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    guide()
