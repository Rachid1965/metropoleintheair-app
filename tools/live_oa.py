#!/usr/bin/env python3
"""Rendez-vous OpenAgenda pour le guide MetropoleInTheAir (appelé par tools/live_dt.py).

Clé publique de lecture dans la variable d'environnement OPENAGENDA_KEY (secret GitHub), passée en en-tête « key ».
1. Recherche des agendas utiles par mots (cache data/live/oa_agendas_<metro>.json, 7 jours).
2. Lecture des rendez-vous à venir de chaque agenda (relative[]=current&relative[]=upcoming).
3. Le tri (ville/quartier, dates, doublons) est fait par live_dt.py avec les mêmes règles que DATAtourisme.
"""
import json
import os
import re
import time
import unicodedata
import urllib.parse
import urllib.request

API = 'https://api.openagenda.com/v2'
OUT = 'data/live'

# Mots cherchés dans les titres d'agendas, par métropole
TERMS = {
    'lille': ['Lille', 'Roubaix', 'Tourcoing', "Villeneuve d'Ascq", 'Marcq-en-Barœul', 'Lambersart', 'Wattrelos',
              'Croix', 'Annœullin', 'Haute Deûle', 'Métropole Européenne de Lille', 'Hauts-de-France', 'Nord'],
    'saintchamond': ['Saint-Chamond', 'stéphanais', 'Saint-Étienne', 'Saint-Étienne Métropole', 'Loire', 'Gier', 'Rive-de-Gier',
                     'Pilat', 'Jarez', 'Firminy', 'Ondaine', 'Couramiaud'],
    'montpellier': ['Montpellier', 'Montpellier Méditerranée Métropole', 'Hérault', 'Castelnau-le-Lez', 'Lattes', 'Pérols', 'Palavas',
                    'Mauguio', 'La Grande-Motte', 'Pic Saint-Loup', 'Occitanie'],
    'cornouaille': ['Quimper', 'Quimper Bretagne Occidentale', 'Audierne', 'Cap Sizun', 'Douarnenez', 'Pont-l\'Abbé', 'Pays Bigouden', 'Concarneau', 'Fouesnant', 'Bénodet', 'Locronan', 'Cornouaille'],
    'dunkerque': ['Dunkerque', 'Communauté urbaine de Dunkerque', 'Grande-Synthe', 'Gravelines', 'Coudekerque-Branche', 'Malo-les-Bains', 'Bergues', 'Flandre', 'Westhoek', 'Bray-Dunes', 'Côte d\'Opale'],
    'niort': ['Niort', 'Niort Agglo', 'Deux-Sèvres', 'Marais poitevin', 'Coulon', 'Chauray', 'Aiffres', 'Échiré', 'Magné', 'La Crèche', 'Mauzé-sur-le-Mignon', 'Frontenay-Rohan-Rohan'],
    'bergerac': ['Bergerac', 'Agglomération Bergeracoise', 'Bergeracois', 'Dordogne', 'Périgord', 'Monbazillac', 'Lalinde', 'Eymet', 'Issigeac', 'Sainte-Foy-la-Grande', 'Prigonrieux', 'Bastides Dordogne'],
    'biarritz': ['Biarritz', 'Anglet', 'Bayonne', 'Pays basque', 'Communauté Pays Basque', 'Saint-Jean-de-Luz', 'Hendaye', 'Bidart', 'Ciboure', 'Urrugne', 'Guéthary', 'Ustaritz', 'Euskal', 'Pyrénées-Atlantiques', 'Labourd'],
    'cannes': ['Cannes', 'Le Cannet', 'Mougins', 'Mandelieu', 'Antibes', 'Grasse', 'Vallauris', 'Pays de Lérins', 'Alpes-Maritimes', 'Valbonne', 'Théoule'],
    'saintsardos': ['Saint-Sardos', 'Lomagne', 'Grand Sud Tarn-et-Garonne', 'Tarn-et-Garonne', 'Montauban', 'Castelsarrasin', 'Verdun-sur-Garonne', 'Grisolles', 'Montech', 'Beaumont-de-Lomagne', 'Grenade'],
    'martigny': ['Martigny', 'Valais', 'Bas-Valais', 'Fully', 'Saxon', 'Saint-Maurice', 'Verbier', 'Bagnes', 'Orsières', 'Salvan'],
    'limoges': ['Limoges', 'Limoges Métropole', 'Haute-Vienne', 'Panazol', 'Isle', 'Couzeix', 'Feytiat', 'Saint-Léonard-de-Noblat', 'Aixe-sur-Vienne', 'Ambazac', 'Limousin'],
    'strasbourg': ['Strasbourg', 'Eurométropole de Strasbourg', 'Bas-Rhin', 'Schiltigheim', 'Illkirch', 'Alsace'],
    'nantes': ['Nantes', 'Nantes Métropole', 'Rezé', 'Saint-Herblain', 'Loire-Atlantique'],
    'mulhouse': ['Mulhouse', 'Mulhouse Alsace Agglomération', 'm2A', 'Haut-Rhin', 'Kingersheim', 'Wittenheim', 'Illzach', 'Riedisheim', 'Rixheim', 'Thann', 'Cernay', 'Guebwiller', 'Altkirch', 'Sundgau', 'Saint-Louis Agglomération', 'Huningue', 'Alsace'],
    'nantesv': ['Nantes', 'Nantes Métropole', 'Rezé', 'Saint-Herblain', 'Loire-Atlantique', 'Vertou', 'Orvault', 'Couëron', 'Carquefou'],
    'lyonv': ['Lyon', 'Villeurbanne', 'Vaulx-en-Velin', 'Décines', 'Métropole de Lyon', 'Rhône'],  # comme l'édition « lyon » du guide
    'toulouse': ['Toulouse', 'Toulouse Métropole', 'Blagnac', 'Haute-Garonne', 'Colomiers', 'Occitanie'],
    'bordeaux': ['Bordeaux', 'Bordeaux Métropole', 'Mérignac', 'Pessac', 'Gironde', 'Bègles'],
    'lyon': ['Lyon', 'Villeurbanne', 'Vaulx-en-Velin', 'Décines', 'Métropole de Lyon', 'Rhône'],
    'paris': ['Ville de Paris', 'Bibliothèques de Paris', 'Paris Musées', 'Mairie de Paris', 'arrondissement Paris',
              'Paris culture', 'Plaine Commune', 'Saint-Denis', 'La Défense', 'Île-de-France', 'Seine-Saint-Denis',
              'Hauts-de-Seine', 'Paris'],
}
MAX_AGENDAS = 60
# Métropole Européenne de Lille entière : mêmes mots que « lille » + le nom de chacune des 95 communes
_MEL = [c['nom'] for c in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'communes_mel.json'), encoding='utf-8'))]
TERMS['carcassonne'] = ['Carcassonne', 'Carcassonne Agglo', 'Grand Carcassonne', 'Aude', 'Trèbes', 'Limoux', 'Cabardès', 'Minervois', 'Pays Cathare']  # édition Carcassonne (29/12/2026, cachée)
TERMS['draguignan'] = ['Draguignan', 'Dracénie', 'Dracénie Provence Verdon', 'Lorgues', 'Le Muy', 'Les Arcs', 'Vidauban', 'Flayosc', 'Salernes', 'Trans-en-Provence']  # appli Draguignan (30/12/2026)
TERMS['marseille'] = ['Marseille', 'Aix-Marseille-Provence', 'Bouches-du-Rhône', 'Aix-en-Provence', 'Aubagne', 'La Ciotat', 'Cassis', 'Martigues', 'Provence']  # édition Marseille (27/12/2026, cachée)
TERMS['nice'] = ['Nice', "Nice Côte d'Azur", 'Alpes-Maritimes', 'Cagnes-sur-Mer', 'Saint-Laurent-du-Var', 'Villefranche-sur-Mer', 'Vence', 'Saint-Jean-Cap-Ferrat']  # édition Nice (27/12/2026, cachée)
TERMS['parisv'] = TERMS['paris']  # applis de métropole (23/12/2026) : mêmes recherches que les éditions du guide
TERMS['bordeauxv'] = TERMS['bordeaux']
TERMS['toulousev'] = TERMS['toulouse']
TERMS['mel'] = TERMS['lille'] + [n for n in _MEL if n not in TERMS['lille']] + ['Weppes', 'Val de Deûle et Lys', 'Mélantois', 'Pévèle', 'Ferrain']
MAX_MEL = 170


def _n(s):
    s = unicodedata.normalize('NFKD', str(s or '').replace('œ', 'oe').replace('Œ', 'Oe')).encode('ascii', 'ignore').decode().lower()
    return ' ' + re.sub(r'[^a-z0-9]+', ' ', s).strip() + ' '


_COURTS = {'croix', 'hem', 'don', 'salome', 'loos', 'illies', 'santes', 'comines'}  # noms aussi très courants : avec « ville de… » seulement
_LONGS = [_n(n) for n in _MEL if _n(n).strip() not in _COURTS]


def agenda_mel(titre):
    t = _n(titre)
    if any(x in t for x in _LONGS) or re.search(r' (mel|lilloise?|lillois|hauts de france|haute deule|weppes|val de deule|melantois|pevele|ferrain|tourquennois|roubaisien) ', t):
        return True
    return any(t.strip() == c or re.search(r' (ville|mairie|commune|mediatheque|bibliotheque|culture|agenda) (culturel )?(municipale? )?(a |de |d )?%s ' % c, t) for c in _COURTS)
# Agendas choisis à la main (19/12/2026), toujours lus en plus de la recherche par mots
PICK = {
    'montpellier': ['montpellier-events'],
    'strasbourg': ['maillonth', 'pole-sud-cdcn-strasbourg', 'bibliotheque-nationale-et-universitaire', 'agenda-culturel-grand-est',
                   'schiltigheim-culture', 'les-theatrales-de-lillade', 'agenda-67', 'strasbourg-evenements531', 'rue89strasbourg',
                   'institut-culturel-italien-strasbourg', 'les-evenements-de-la-librairie-kleber-strasbourg', 'roseraie-de-schiltigheim',
                   'commune-de-mundolsheim', 'wolfi-jazz', 'festival-muz'],
    'lyon': ['villeurbanne', 'villeurbanne2022', 'villeurbanne-mediatheques', 'le-rize-villeurbanne', 'espace-tonkin-villeurbanne',
             'les-invites', 'fete-du-livre-jeunesse-de-villeurbanne', 'vivez-ete', 'shotgun', 'jep-2026-auvergne-rhone-alpes',
             'jnarchi-2026-auvergne-rhone-alpes', 'festival-les-guitares', 'festival-des-tetes-de-bois', 'leo-lagrange-villeurbanne'],
}
PICK['lyonv'] = PICK['lyon']
PICK['nice'] = PICK.get('nice', []) + ['agendatrad']  # 27/12/2026 (Christophe) : musiques et danses traditionnelles, rendez-vous à Nice ; l'agenda « Ville de Nice » d'OpenAgenda est un agenda de test vide  # appli LyonInTheAir : mêmes agendas choisis que l'édition Lyon du guide
OWN = 'metropoleintheair-evenements'


def get(path, key, params):
    q = urllib.parse.urlencode(params, doseq=True)
    req = urllib.request.Request(API + path + '?' + q, headers={'key': key, 'Accept': 'application/json',
                                                                'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'})
    for i in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=60))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503):
                time.sleep(4 * (i + 1)); continue
            raise
        except Exception:  # noqa: BLE001
            time.sleep(4 * (i + 1))
    raise RuntimeError('OpenAgenda injoignable')


def agendas(slug, key):
    path = os.path.join(OUT, 'oa_agendas_%s.json' % slug)
    if os.path.exists(path) and time.time() - os.path.getmtime(path) < 7 * 86400:
        try:
            return json.load(open(path))
        except Exception:  # noqa: BLE001
            pass
    found = {}
    for t in TERMS.get(slug, []):
        try:
            j = get('/agendas', key, {'search': t, 'size': 40, 'includeFields[]': ['uid', 'title', 'slug', 'official']})
        except Exception as e:  # noqa: BLE001
            print('  agendas', t, e); continue
        for a in j.get('agendas') or []:
            found.setdefault(a['uid'], {'uid': a['uid'], 'title': a.get('title'), 'slug': a.get('slug'),
                                        'official': bool(a.get('official')), 'hits': 0})
            found[a['uid']]['hits'] += 1
    trouves = dict(found)
    bad = re.compile(r'[ée]conomie|entrepreneur|\bCCI\b|French Tech|Campus Cyber|Aide vacances|Catalogue|Colos|Info Jeunes|douane|'
                     r'M[ée]diation Num|CODEV|Habitat Durable|Formations?\b|^Saint|^Sainte|paroisse|dioc[eè]se|[ée]glise|Fr[eè]res de|'
                     r'Solidarit|Fraternit|J[ée]rusalem|D[ée]cider pour|recherche et de l.innovation|Haute-Garonne|Seine-Maritime|Bouches-du-Rh|Rouen|Toulouse|Nantes|Brest|Pouliguen|Balma|Bessenay|Dizier|R[ée]union|Herblain', re.I)
    if slug == 'saintchamond':
        bad = re.compile(bad.pattern.replace('^Saint|^Sainte|', '').replace('|Toulouse', '|Toulouse|Saint-Étienne-du-Rouvray|Loire-Atlantique|Haute-Loire|Loiret|Loir-et-Cher|Pays de la Loire|Indre-et-Loire|Maine-et-Loire|Sa[oô]ne-et-Loire|Centre-Val de Loire'), re.I)
    if slug == 'saintsardos':  # agendas « Saint-… » du secteur et nord toulousain (Haute-Garonne) gardés ; l'homonyme du Lot-et-Garonne écarté
        bad = re.compile(bad.pattern.replace('^Saint|^Sainte|', '').replace('Haute-Garonne|', '').replace('|Toulouse', '|Toulouse M[ée]tropole|Lot-et-Garonne|Saint-Sardos \\(47\\)|Prayssas|Confluent'), re.I)
    KEEP = {'montpellier': r'montpell|h[ée]rault|castelnau.le.lez|lattes|p[ée]rols|palavas|mauguio|carnon|grande.motte|juvignac|pic saint.loup|occitanie|\b34\b',
            'cornouaille': r'quimper|audierne|cap.sizun|douarnenez|pont.l.abb|bigouden|concarneau|fouesnant|b[ée]nodet|locronan|penmarc|guilvinec|loctudy|plogoff|pont.croix|plouhinec|cornouaille|finist[eè]re|\b29\b',
            'dunkerque': r'dunkerque|dunkirk|grande.synthe|gravelines|coudekerque|malo.les.bains|rosenda[eë]l|bergues|bray.dunes|zuydcoote|leffrinckoucke|t[ée]teghem|loon.plage|bourbourg|flandre|westhoek|duinkerke',
            'niort': r'niort|deux.s[eè]vres|marais.poitevin|coulon|chauray|aiffres|[ée]chir[ée]|magn[ée]|la.cr[eè]che|mauz[ée]|frontenay|arçais|arcais|\b79\b',
            'bergerac': r'bergerac|monbazillac|lalinde|eymet|issigeac|sainte.foy|prigonrieux|la.force|creysse|mouleydier|sigoul[eè]s|dordogne|p[ée]rigord|\b24\b',
            'biarritz': r'biarri|anglet|bayonn|pays.basque|euskal|saint.jean.de.luz|hendaye|bidart|ciboure|urrugne|gu[ée]thary|ustaritz|labourd|tarnos|boucau|cambo|espelette|pyr[ée]n[ée]es.atlantiques|\b64\b',
            'cannes': r'cannes|cannet|mougins|mandelieu|antibes|juan.les.pins|grasse|vallauris|golfe.juan|valbonne|biot|th[ée]oule|p[ée]gomas|mouans|l[ée]rins|\b06\b',
            'saintsardos': r'saint.sardos|lomagne|tarn.et.garonne|montauban|castelsarrasin|verdun.sur.garonne|grisolles|montech|beaumont.de.lomagne|grenade|fronton|\b82\b',
            'martigny': r'martigny|valais|wallis|fully|saxon|saillon|leytron|saint.maurice|salvan|verbier|bagnes|orsi[eè]res|champex|finhaut|trient',
            'limoges': r'limoges|haute-vienne|panazol|\bisle\b|couzeix|feytiat|noblat|aixe|ambazac|condat|rilhac|palais-sur-vienne|limousin|\b87\b',
            'strasbourg': r'strasbourg|eurom[ée]tropole de strasbourg|bas-rhin|schiltigheim|illkirch|bischheim|lingolsheim|ostwald|hoenheim|\b67\b',
            'nantes': r'nantes|rez[ée]|herblain|loire-atlantique|orvault|vertou|saint-s[ée]bastien|bouguenais|carquefou',
            'mulhouse': r'mulhous|\bm2a\b|haut.rhin|kingersheim|wittenheim|illzach|riedisheim|rixheim|sausheim|lutterbach|pfastatt|brunstatt|ensisheim|ungersheim|thann|cernay|guebwiller|altkirch|sundgau|masevaux|saint.louis.agglo|huningue|village.neuf|blotzheim|alsace|\b68\b',
            'nantesv': r'nantes|rez[ée]|herblain|loire-atlantique|orvault|vertou|saint-s[ée]bastien|bouguenais|carquefou|cou[eë]ron|sautron|chapelle-sur-erdre|goulaine|sorini[eè]res|bouaye|indre|pellerin|thouar[ée]|mauves|sainte-luce|treilli[eè]res|suc[ée]',
            'carcassonne': r'carcass|\baude\b|tr[eè]bes|limoux|cabard[eè]s|minervois|cathare|malep[eè]re|montagne noire|\b11\b',
            'draguignan': r'dragui|dracen|lorgues|\ble muy\b|les arcs|vidauban|flayosc|salernes|trans.en.provence|la motte|taradeau|figani[eè]res|callas|bargemon|ampus|ch[aâ]teaudouble|montferrat|comps|claviers|sillans|saint.antonin|bastide|esclapon|barg[eè]me|var tourisme|\bvar\b|\b83\b',
            'marseille': r'marseill|aix.marseille|bouches.du.rh|aix.en.provence|pays d.aix|aubagne|ciotat|cassis|martigues|\b13\b',
            'nice': r'\bnice\b|alpes.maritimes|c[ôo]te d.azur|cagnes|saint.laurent.du.var|villefranche.sur.mer|vence|cap.ferrat|\b06\b',
            'toulouse': r'toulouse|blagnac|haute-garonne|colomiers|tournefeuille|balma|occitanie|l.union|ramonville',
            'bordeaux': r'bordeaux|m[ée]rignac|pessac|gironde|b[èe]gles|talence|floirac|lormont|cenon|bruges|eysines',
            'toulousev': r'toulouse|blagnac|haute-garonne|colomiers|tournefeuille|balma|occitanie|l.union|ramonville|cugnaux|castanet|lab[eè]ge|saint.orens|aucamville|pibrac',
            'bordeauxv': r'bordeaux|m[ée]rignac|pessac|gironde|b[èe]gles|talence|floirac|lormont|cenon|bruges|eysines|gradignan|villenave|bouscat|blanquefort|saint.m[ée]dard|haillan|bassens|ambar[eè]s'}
    if slug in KEEP:  # agendas du secteur seulement (la recherche OpenAgenda est très large)
        bad = re.compile(r'[ée]conomie|entrepreneur|\bCCI\b|French Tech|Formations?\b|paroisse|dioc[eè]se|Solidarit|recherche et de l.innovation|Healthcare|Digital', re.I)
        kp = re.compile(KEEP[slug], re.I)
    found = {k: v for k, v in found.items() if not bad.search(v.get('title') or '')}
    if slug in KEEP:
        found = {k: v for k, v in found.items() if kp.search(v.get('title') or '')}
    if slug == 'dunkerque':  # activités réservées aux adhérents (maisons de quartier, seniors) et agenda politique de Grande-Synthe : pas des sorties grand public
        found = {k: v for k, v in found.items() if not re.search(r'maison de quartier|seniors|politique|citoyennet', v.get('title') or '', re.I)}
    if slug == 'saintchamond':  # recherche OpenAgenda très large : on ne garde que les agendas vraiment du secteur
        keep = re.compile(r'saint.?chamond|couramiaud|st.?chamond|saint.?[ée]tienne(?!.du)|st.?[ée]tienne(?!.du)|st[ée]phanois|st[ée]phanais|\bgier\b|pilat|jarez|firminy|ondaine|\bloire\b', re.I)
        found = {k: v for k, v in found.items() if keep.search(v.get('title') or '') and not re.search(r'rennes|rouvray|du mont|paris', v.get('title') or '', re.I)}
    lst = sorted(found.values(), key=lambda a: (not a['official'], -a['hits'], a['uid']))[:MAX_AGENDAS]
    if slug == 'mel':  # agendas de l'édition Lille d'abord, puis ceux qui portent le nom d'une commune de la métropole
        base = os.path.join(OUT, 'oa_agendas_lille.json')
        lst = json.load(open(base)) if os.path.exists(base) else []
        vus = {a['uid'] for a in lst}
        lst += sorted((a for a in trouves.values() if a['uid'] not in vus and agenda_mel(a.get('title')) and not re.search(
            r'[ée]conomie|entrepreneur|\bCCI\b|French Tech|Formations?\b|paroisse|dioc[eè]se|recherche et de l.innovation', a.get('title') or '', re.I)),
            key=lambda a: (not a['official'], -a['hits'], a['uid']))
        lst = lst[:MAX_MEL]
    # Notre agenda ouvert aux organisateurs (modéré par Christophe), toujours lu en premier
    try:
        j = get('/agendas', key, {'slug[]': OWN, 'includeFields[]': ['uid', 'title', 'slug', 'official']})
        for a in j.get('agendas') or []:
            if all(x['uid'] != a['uid'] for x in lst):
                lst.insert(0, {'uid': a['uid'], 'title': a.get('title'), 'slug': a.get('slug'), 'official': bool(a.get('official')), 'hits': 99})
    except Exception as e:  # noqa: BLE001
        print('  agenda MetropoleInTheAir', e)
    json.dump(lst, open(path, 'w'), ensure_ascii=False, indent=0)
    return lst


def picks(slug, key, lst):
    have = {x.get('slug') for x in lst}
    want = [p for p in PICK.get(slug, []) if p not in have]
    if not want:
        return lst
    try:
        j = get('/agendas', key, {'slug[]': want, 'size': 100, 'includeFields[]': ['uid', 'title', 'slug', 'official']})
        for a in j.get('agendas') or []:
            lst.append({'uid': a['uid'], 'title': a.get('title'), 'slug': a.get('slug'), 'official': bool(a.get('official')), 'hits': 50})
    except Exception as e:  # noqa: BLE001
        print('  agendas choisis', e)
    return lst


def events(slug, key, horizon_iso):
    """Renvoie une liste de dicts normalisés : title{fr,en,nl}, timings[(begin,end)], lat, lon, place, city, price, free, family, agenda."""
    out = []
    for a in picks(slug, key, agendas(slug, key)):
        after, pages = None, 0
        while pages < 6:
            params = {'relative[]': ['current', 'upcoming'], 'size': 300, 'timings[lte]': horizon_iso,
                      'includeFields[]': ['uid', 'title', 'timings', 'location', 'conditions', 'age', 'keywords', 'status']}
            if after:
                params['after[]'] = after
            try:
                j = get('/agendas/%s/events' % a['uid'], key, params)
            except Exception as e:  # noqa: BLE001
                print('  agenda', a['uid'], a.get('title'), e); break
            for ev in j.get('events') or []:
                loc = ev.get('location') or {}
                if loc.get('latitude') is None or loc.get('longitude') is None:
                    continue
                if ev.get('status') in (4, 6):  # 4 = reporté, 6 = annulé (OpenAgenda)
                    continue
                out.append({
                    'uid': ev.get('uid'), 'title': ev.get('title') or {}, 'timings': ev.get('timings') or [],
                    'lat': float(loc['latitude']), 'lon': float(loc['longitude']), 'place': loc.get('name') or loc.get('address') or '',
                    'city': loc.get('city') or '', 'conditions': ev.get('conditions') or {}, 'age': ev.get('age') or {},
                    'keywords': ev.get('keywords') or {}, 'agenda': a.get('title') or '',
                })
            after = j.get('after')
            pages += 1
            if not after:
                break
            time.sleep(0.3)
        time.sleep(0.2)
    return out
