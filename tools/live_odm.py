"""Agendas open data des métropoles (portails Opendatasoft), appelés par live_dt.py. Lignes E marquées 3 (index 8).

- nantes   : « Agenda des événements de Nantes Métropole » (data.nantesmetropole.fr, Licence Ouverte) ; une ligne par date.
- bordeaux : « Agenda Bordeaux Métropole » (opendata.bordeaux-metropole.fr, Licence Ouverte) ; agendas OpenAgenda de la métropole,
             avec seulement la première et la dernière date de chaque événement.
"""
import seances
import datetime as dt
import hashlib
import html
import json
import re
import time
import urllib.parse
import urllib.request

SOURCES = {
    'nantes': {'url': 'https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_agenda-evenements-nantes-metropole_v3/exports/json',
               'label': 'Nantes Métropole (agenda open data, Licence Ouverte)'},
    'bordeaux': {'url': 'https://opendata.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/met_agenda/exports/json',
                 'label': 'Bordeaux Métropole (agenda open data, Licence Ouverte)'},
}
SOURCES['nice'] = {'ckan': 'https://opendata.nicecotedazur.org/data/api/3/action/package_show?id=liste-des-evenements-publics-recenses-par-l-office-du-tourisme-metropolitain-nice-cote-d-azur',
                   'url': 'https://www.data.gouv.fr/api/1/datasets/r/4d57cbed-521f-44be-a2e4-da313cddd089',
                   'label': "Office de Tourisme Métropolitain Nice Côte d'Azur (open data, Licence Ouverte)"}  # 27/12/2026, format Apidae
SOURCES['madrid'] = {'urls': ['https://datos.madrid.es/egob/catalogo/206974-0-agenda-eventos-culturales-100.json',
                                'https://datos.madrid.es/egob/catalogo/300107-0-agenda-actividades-eventos.json'],
                       'label': 'Ayuntamiento de Madrid – datos.madrid.es (agenda open data, réutilisation avec mention de la source)'}  # 27/12/2026, édition cachée
SOURCES['barcelone'] = {'url': 'https://analisi.transparenciacatalunya.cat/resource/rhpv-yr4f.json',
                          'label': "Generalitat de Catalunya – Agenda cultural (dades obertes, analisi.transparenciacatalunya.cat) ; agenda du Jamboree"}  # 27/12/2026, édition cachée ; Open Data BCN refuse les robots GitHub (403)
SOURCES['strasbourg'] = {'label': "Agendas des salles (Zénith de Strasbourg, Le Point d'Eau, Ville d'Illkirch-Graffenstaden)"}  # 1/01/2027, accord de Christophe
SOURCES['montpellier'] = {'label': "Agenda de l'Opéra Orchestre national Montpellier"}  # 1/01/2027, accord de Christophe
SOURCES['toulouse'] = {'label': 'Agenda du Théâtre Sorano'}  # 1/01/2027, accord de Christophe
SOURCES['marseille'] = {'label': 'Agenda du Molotov'}  # 1/01/2027, accord de Christophe
SOURCES['lille'] = {'label': 'Agenda du Théâtre Sébastopol'}  # 1/01/2027, tâche planifiée (demande de Christophe)
SOURCES['mel'] = SOURCES['lille']
SOURCES['paris'] = {'label': 'Agendas des salles (Sunset-Sunside, La Nouvelle Seine, Badaboum)'}  # 1/01/2027
SOURCES['parisv'] = SOURCES['paris']
SOURCES['nantesv'] = SOURCES['nantes']
SOURCES['bordeauxv'] = SOURCES['bordeaux']  # appli BordeauxInTheAir (23/12/2026)  # appli NantesInTheAir (22/12/2026)
SKIP = re.compile(r'\bmesses?\b|pri[eè]re|\bcours de\b|cours hebdo|permanence|r[ée]union d.information|conseil (municipal|m[ée]tropolitain)|'
                  r'webinaire|recrutement|job dating|formation professionnelle|collecte de sang|don du sang|\bPME\b|\bTPE\b|entrepreneur', re.I)
KIND = [('expo', r'\bexpo'), ('cine', r'cin[ée]ma|projection|film'), ('sport', r'\bsport|match|course|randonn'),
        ('spec', r'concert|th[ée][aâ]tre|spectacle|danse|humour|cirque|op[ée]ra|musique|lecture|conte'),
        ('fete', r'f[eê]te|festival|brocante|vide.grenier|march[ée]|salon|soir[ée]e|\bbal\b|carnaval'),
        ('atel', r'atelier|conf[ée]rence|balade|visite|jeux|rencontre|d[ée]bat|stage|science|animation')]


def _get(url):
    req = urllib.request.Request(url, headers={'Accept': 'application/json',
                                               'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'})
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=180))
        except Exception as e:  # noqa: BLE001
            print('  ODM essai', i + 1, e)
            time.sleep(5 * (i + 1))
    raise RuntimeError('portail open data injoignable')


def _s(x):
    if isinstance(x, list):
        return ' '.join(str(y) for y in x if y)
    return str(x or '')


def _txt(h):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h or ''))).strip()


def _price(free, txt):
    if free:
        return 'gratuit', 1
    vals = []
    for x in re.findall(r'(\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?)', txt or '', re.I):
        try:
            vals.append(float(x.replace(',', '.')))
        except ValueError:
            pass
    vals = [v for v in vals if 0 < v < 1000]
    if vals:
        v = min(vals)
        s = ('%d €' % v) if v == int(v) else ('%.2f €' % v).replace('.', ',')
        return ('à partir de ' + s if len(set(vals)) > 1 else s), 0
    if re.search(r'gratuit|entr[ée]e libre', txt or '', re.I):
        return 'gratuit', 1
    return '', 0


def _kind(tags, title):
    for blob in (tags or '', (tags or '') + ' ' + title):
        for k, rx in KIND:
            if re.search(rx, blob, re.I):
                return k
    return 'spec'


def _add(events, places, seen_t, stats, m, zone_of, norm, title, lat, lon, name, city, rows, price, free, fam, ty, who):
    if norm(title) in {t for _, t in seen_t}:  # déjà connu par une autre source (même titre, autre date possible)
        stats['doublons'] = stats.get('doublons', 0) + 1
        return
    zone = zone_of(m, lat, lon, city)
    if not zone:
        stats['odm_hors_zone'] = stats.get('odm_hors_zone', 0) + 1
        return
    pk = 'od_' + hashlib.md5(('%.4f,%.4f,%s' % (lat, lon, norm(name))).encode()).hexdigest()[:10]
    added = 0
    for d, t, end in rows:
        k = (d, norm(title))
        if k in seen_t:
            stats['doublons'] = stats.get('doublons', 0) + 1
            continue
        seen_t.add(k)
        events.append([d, t, title, pk, price, free, fam, ty, 3, end, '', '', who[:120]])
        added += 1
    if added:
        places[pk] = [(name or city or '')[:80], zone, round(lat, 5), round(lon, 5)]


def rows(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz):
    src = SOURCES[slug]
    n0 = len(events)
    if slug in ('nantes', 'nantesv'):
        q = {'where': 'date >= date\'%s\' AND date <= date\'%s\'' % (today.isoformat(), horizon.isoformat())}
        data = _get(src['url'] + '?' + urllib.parse.urlencode(q))
        stats['odm_fiches'] = len(data)
        byid = {}
        for r in data:
            byid.setdefault(r.get('id_manif') or r.get('nom'), []).append(r)
        for _, rs in byid.items():
            r = rs[0]
            title = _s(r.get('nom')).strip()
            if not title or SKIP.search(title) or r.get('latitude') is None:
                continue
            if any(str(x.get('annule') or '').lower() == 'oui' or str(x.get('reporte') or '').lower() == 'oui' for x in rs):
                stats['odm_annules'] = stats.get('odm_annules', 0) + 1
                continue
            dates = sorted({(x['date'], (x.get('heure_debut') or '')[:5]) for x in rs if x.get('date')})
            if not dates:
                continue
            tags = _s(r.get('types_libelles')) + ' ' + _s(r.get('themes_libelles'))
            if seances.regrouper(len(dates), (dt.date.fromisoformat(dates[-1][0]) - dt.date.fromisoformat(dates[0][0])).days,
                                 any(re.match(r'\d\d:\d\d$', t) and t not in ('00:00', '23:59') for _, t in dates), _kind(tags, title)):
                out = [(dates[0][0], '', dates[-1][0])]
            else:
                out = [(d, t if re.match(r'\d\d:\d\d$', t) and t not in ('00:00', '23:59') else '', '') for d, t in dates[:40]]
            free = str(r.get('gratuit') or '').lower() in ('oui', 'true', '1')
            price, fr = _price(free, _s(r.get('precisions_tarifs_evt')) + ' ' + _s(r.get('precisions_tarifs')))
            tags = _s(r.get('types_libelles')) + ' ' + _s(r.get('themes_libelles'))
            fam = 1 if (str(r.get('accueil_enfant') or '').lower() == 'oui' or re.search(r'enfant|famil|jeune public', tags + ' ' + title, re.I)) else 0
            _add(events, places, seen_t, stats, m, zone_of, norm, title, float(r['latitude']), float(r['longitude']),
                 _s(r.get('lieu')), _s(r.get('ville')) or 'Nantes', out, price, fr, fam, _kind(tags, title),
                 'Nantes Métropole' + (' – ' + _s(r['organisateurs']) if r.get('organisateurs') else ''))
    elif slug in ('bordeaux', 'bordeauxv'):
        q = {'where': 'lastdate_end >= date\'%s\' AND firstdate_begin <= date\'%s\'' % (today.isoformat(), horizon.isoformat())}
        data = _get(src['url'] + '?' + urllib.parse.urlencode(q))
        stats['odm_fiches'] = len(data)
        for r in data:
            title = (r.get('title_fr') or '').strip()
            ll = r.get('location_coordinates') or {}
            if not title or SKIP.search(title) or not ll.get('lat'):
                continue
            if re.search(r'annul|report|cancel|postpon', str(r.get('status') or ''), re.I) or str(r.get('status')) in ('4', '6'):
                stats['odm_annules'] = stats.get('odm_annules', 0) + 1
                continue
            if re.search(r'online|en ligne', str(r.get('attendancemode') or ''), re.I) and not re.search(r'mixed', str(r.get('attendancemode') or ''), re.I):
                continue
            try:
                b = dt.datetime.fromisoformat(r['firstdate_begin']).astimezone(tz)
                e = dt.datetime.fromisoformat(r.get('lastdate_end') or r['firstdate_begin']).astimezone(tz)
            except (KeyError, ValueError, TypeError):
                continue
            if e.date() < today:
                continue
            span = (e.date() - b.date()).days
            if span == 0:
                if b.date() < today:
                    continue
                hm = b.strftime('%H:%M')
                out = [(b.date().isoformat(), '' if hm in ('00:00', '23:59') else hm, '')]
            else:
                out = [(max(b.date(), today).isoformat(), '', e.date().isoformat())]
            kw = r.get('keywords_fr')
            kw = ' '.join(kw) if isinstance(kw, list) else str(kw or '')
            price, fr = _price(False, r.get('conditions_fr') or '')
            fam = 1 if ((r.get('age_min') is not None and r.get('age_min') <= 6) or re.search(r'enfant|famil|jeune public', kw + ' ' + title, re.I)) else 0
            _add(events, places, seen_t, stats, m, zone_of, norm, title, float(ll['lat']), float(ll['lon']),
                 r.get('location_name') or '', r.get('location_city') or 'Bordeaux', out, price, fr, fam, _kind(kw, title),
                 'Bordeaux Métropole' + (' – ' + _s(r['originagenda_title']) if r.get('originagenda_title') else ''))
    if slug in ('nantes', 'nantesv', 'bordeaux', 'bordeauxv', 'lille', 'mel', 'paris', 'parisv'):
        _salles_fr(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz)
    if slug == 'nice':
        _nice(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm)
        _salles_fr(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz)
    elif slug in ('strasbourg', 'montpellier', 'toulouse', 'marseille'):
        _salles_fr(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz)
    elif slug == 'barcelone':
        _catalunya(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm)
        _salles_fr(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz)
    elif slug == 'madrid':
        _madrid(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm)
    elif slug in ('gand', 'anvers'):
        if slug == 'gand':
            try:
                _gent(m, events, places, seen_t, stats, today, horizon, zone_of, norm)
            except Exception as e:  # noqa: BLE001
                print('  Visit Gent ÉCHEC', e)
        _salles(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz)
    stats['odm_rendez_vous'] = len(events) - n0
    return src['label']


def _lib(o, lang='Fr'):
    return ((o or {}).get('libelle' + lang) or '').strip()


def _nice(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm):
    """Export Apidae de l'Office de Tourisme Métropolitain Nice Côte d'Azur (objetsTouristiques)."""
    url = src['url']
    try:  # l'adresse du fichier change à chaque export : on la lit dans le catalogue CKAN
        res = _get(src['ckan'])['result']['resources']
        url = next((r['url'] for r in res if r.get('url') and str(r.get('format', '')).upper() == 'JSON'), url)
    except Exception as e:  # noqa: BLE001
        print('  Nice CKAN', e)
    data = _get(url)
    objs = data.get('objetsTouristiques', []) if isinstance(data, dict) else data
    stats['odm_fiches'] = len(objs)
    for o in objs:
        if o.get('state') not in (None, 'PUBLISHED'):
            continue
        title = _lib(o.get('nom'))
        loc = o.get('localisation') or {}
        g = ((loc.get('geolocalisation') or {}).get('geoJson') or {}).get('coordinates')
        if not title or SKIP.search(title) or not g:
            continue
        ad = loc.get('adresse') or {}
        city = _lib(ad.get('commune'), '') or (ad.get('commune') or {}).get('nom') or 'Nice'
        out = []
        for p in (o.get('ouverture') or {}).get('periodesOuvertures') or []:
            try:
                b = dt.date.fromisoformat(p['dateDebut']); e = dt.date.fromisoformat(p.get('dateFin') or p['dateDebut'])
            except (KeyError, ValueError, TypeError):
                continue
            if e < today or b > horizon:
                continue
            if b == e:
                hm = (p.get('horaireOuverture') or '')[:5]
                out.append((b.isoformat(), '' if hm in ('', '00:00', '23:59') else hm, ''))
            else:
                out.append((max(b, today).isoformat(), '', e.isoformat()))
        if not out:
            continue
        out = sorted(set(out))[:40]
        tar = o.get('descriptionTarif') or {}
        free = bool(tar.get('gratuit')) or tar.get('indicationTarif') == 'GRATUIT'
        price, fr = _price(free, _lib(tar.get('tarifsEnClair')))
        fm = o.get('informationsFeteEtManifestation') or {}
        tags = ' '.join(_lib(x) for x in (fm.get('categories') or []) + (fm.get('themes') or []) + (fm.get('typesManifestation') or []))
        promo = ' '.join(_lib(x) for x in ((o.get('presentation') or {}).get('typologiesPromoSitra') or []))
        fam = 1 if re.search(r'enfant|famil|jeune public', tags + ' ' + promo + ' ' + title, re.I) else 0
        n0 = len(events)
        _add(events, places, seen_t, stats, m, zone_of, norm, title, float(g[1]), float(g[0]),
             ad.get('nomDuLieu') or '', city, out, price, fr, fam, _kind(tags, title), "Office de Tourisme Nice Côte d'Azur")
        en = _lib(o.get('nom'), 'En')
        for r in events[n0:]:
            if en and en != title:
                r[10] = en


# ---------- Madrid (27/12/2026) : agendas JSON-LD de datos.madrid.es (« @graph ») ----------
SKIP_ES = re.compile(r'\bmisas?\b|\bcursos?\b|inscripci[oó]n|\breuni[oó]n|asamblea|\bpleno\b|tutor[ií]a|\bempleo\b|'
                     r'oposici[oó]n|tr[aá]mite|vacunaci|donaci[oó]n de sangre|webinar|en l[ií]nea|online', re.I)
TIPO_ES = [('expo', r'Exposicion'), ('cine', r'Cine|Audiovisual'), ('sport', r'Deporte|Carreras'),
           ('fete', r'Fiesta|Feria|Festival|Carnaval|Navidad|Mercad|Verano'), ('atel', r'Conferencia|Curso|Taller|Visita|Itinerario|Excursion|Lectura|Recitales|Coloquio'),
           ('spec', r'Teatro|Musica|Concierto|Danza|Baile|Circo|Cuentacuentos|Titeres|Opera|Zarzuela|Flamenco|Humor')]


def _tipo_es(t, title):
    for k, rx in TIPO_ES:
        if re.search(rx, t or '', re.I):
            return k
    return _kind('', title)


def _madrid(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm):
    vus, n = set(), 0
    for url in src['urls']:
        try:
            data = _get(url)
        except Exception as e:  # noqa: BLE001
            print('  Madrid', url, e); continue
        objs = data.get('@graph', []) if isinstance(data, dict) else []
        n += len(objs)
        for o in objs:
            uid = str(o.get('id') or o.get('uid') or o.get('@id'))
            if uid in vus:
                continue
            vus.add(uid)
            title = re.sub(r'\s+', ' ', str(o.get('title') or '')).strip()
            loc = o.get('location') or {}
            if not title or SKIP_ES.search(title) or loc.get('latitude') is None:
                continue
            try:
                b = dt.datetime.strptime(str(o['dtstart'])[:16], '%Y-%m-%d %H:%M')
                e = dt.datetime.strptime(str(o.get('dtend') or o['dtstart'])[:16], '%Y-%m-%d %H:%M')
            except (KeyError, ValueError):
                continue
            if e.date() < today or b.date() > horizon:
                continue
            hm = str(o.get('time') or '').strip()[:5]
            hm = hm if re.match(r'\d\d:\d\d$', hm) and hm not in ('00:00', '23:59') else ''
            span = (e.date() - b.date()).days
            if span == 0:
                out = [(b.date().isoformat(), hm, '')]
            elif span > 10 or o.get('recurrence'):
                out = [(max(b.date(), today).isoformat(), '', e.date().isoformat())]
            else:
                out = [((b.date() + dt.timedelta(i)).isoformat(), hm, '') for i in range(span + 1) if b.date() + dt.timedelta(i) >= today]
            free = 1 if str(o.get('free')) in ('1', 'True', 'true') else 0
            pr = str(o.get('price') or '')
            price, fr = _price(free, pr.replace('euros', '€').replace('euro', '€'))
            aud = str(o.get('audience') or '')
            fam = 1 if re.search(r'Ni[nñ]os|Familia|Infantil', aud + ' ' + title, re.I) else 0
            ty = _tipo_es(str(o.get('@type') or ''), title)
            org = ((o.get('organization') or {}).get('organization-name') or '').strip()
            _add(events, places, seen_t, stats, m, zone_of, norm, title, float(loc['latitude']), float(loc['longitude']),
                 str(o.get('event-location') or org or 'Madrid'), 'Madrid', out, price, fr, fam, ty,
                 'Ayuntamiento de Madrid' + (' – ' + org if org else ''))
    stats['odm_fiches'] = n


# ---------- Barcelone (27/12/2026) : Agenda cultural de la Generalitat de Catalunya (Socrata, jeu rhpv-yr4f) ----------
CAT_KIND = [('expo', r'exposicions'), ('cine', r'cinema|audiovisual'), ('sport', r'esport'),
            ('fete', r'festes|festivals|fires|mercats|tradicional|nadal|carnaval'), ('atel', r'conferencies|cursos|tallers|visites|rutes|literatura|divulgacio'),
            ('spec', r'concerts|musica|teatre|dansa|circ|espectacles|opera|humor')]
SKIP_CA = re.compile(r'\bmissa\b|\bcurs\b|inscripci|\breuni[oó]|assemblea|\bple\b|en l[ií]nia|online|webinar', re.I)
MUN_CA = {'barcelona': 'Barcelona', 'l-hospitalet-de-llobregat': "L'Hospitalet de Llobregat"}


def _hora_ca(h):
    t = re.findall(r'\b(?:a les|a la)\s+(\d{1,2})(?:[.:,h](\d{2}))?\s*h', h or '', re.I)
    if len(t) != 1 or re.search(r'\bde\s+\d{1,2}.*\ba\s+\d{1,2}', h or '', re.I):
        return ''
    hh, mm = int(t[0][0]), int(t[0][1] or 0)
    return '%02d:%02d' % (hh, mm) if 0 <= hh < 24 and 0 <= mm < 60 else ''


def _catalunya(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm):
    w = ("data_fi >= '%sT00:00:00' AND data_inici <= '%sT23:59:59' AND (%s)" %
         (today.isoformat(), horizon.isoformat(), ' OR '.join("comarca_i_municipi like '%%/%s'" % k for k in MUN_CA)))
    data = _get(src['url'] + '?' + urllib.parse.urlencode({'$where': w, '$limit': 50000, '$order': 'data_inici'}))
    stats['odm_fiches'] = len(data)
    for o in data:
        title = re.sub(r'\s+', ' ', str(o.get('denominaci') or '')).strip()
        if not title or SKIP_CA.search(title) or not o.get('latitud') or str(o.get('modalitat') or '').lower().startswith('virtual'):
            continue
        try:
            lat, lon = float(o['latitud']), float(o['longitud'])
            b = dt.date.fromisoformat(str(o['data_inici'])[:10])
            e = dt.date.fromisoformat(str(o.get('data_fi') or o['data_inici'])[:10])
        except (KeyError, ValueError):
            continue
        if e < today or b > horizon:
            continue
        hm = _hora_ca(o.get('horari'))
        span = (e - b).days
        if span == 0:
            out = [(b.isoformat(), hm, '')]
        elif span > 10 or str(o.get('permanent')).lower() in ('sí', 'si'):
            out = [(max(b, today).isoformat(), '', e.isoformat())]
        else:
            out = [((b + dt.timedelta(i)).isoformat(), hm, '') for i in range(span + 1) if b + dt.timedelta(i) >= today]
        free = 1 if str(o.get('gratuita') or '').lower() in ('sí', 'si') else 0
        price, fr = _price(free, _txt(str(o.get('entrades') or '')))
        cats = str(o.get('tags_categor_es') or '') + ' ' + str(o.get('tags_mbits') or '')
        ty = next((k for k, rx in CAT_KIND if re.search(rx, cats, re.I)), _kind('', title))
        fam = 1 if re.search(r'infantil|familia', cats + ' ' + title, re.I) else 0
        mun = str(o.get('comarca_i_municipi') or '').rsplit('/', 1)[-1]
        _add(events, places, seen_t, stats, m, zone_of, norm, title, lat, lon, str(o.get('espai') or o.get('adre_a') or MUN_CA.get(mun, 'Barcelona')),
             MUN_CA.get(mun, 'Barcelona'), out, price, fr, fam, ty, 'Generalitat de Catalunya – Agenda cultural')


# ---------- Gand et Anvers (27/12/2026) : sources gratuites en attendant la clé UiTdatabank ----------
# Gand : événements de Visit Gent publiés en Linked Open Data par la Ville (point SPARQL https://stad.gent/sparql,
#        graphe http://stad.gent/tourism/events/). Le jeu Opendatasoft « toeristische-evenementen-visit-gent » de
#        data.stad.gent n'est pas lu : son robots.txt interdit /api/ aux robots.
# Salles : balisage schema.org Event (JSON-LD) des fiches publiées par les salles, ou fichier iCal de chaque concert ;
#          robots.txt lu avant chaque site ; une fiche n'est relue qu'après 3 jours (cache data/live/_salles_cache.json).
SOURCES['gand'] = {'label': 'Visit Gent – Ville de Gand (Linked Open Data, stad.gent/sparql) ; agenda de la Handelsbeurs (Ha Concerts, iCal)'}
SOURCES['anvers'] = {'label': 'Agendas publiés par les salles (schema.org Event) : deSingel, De Roma, Trix, Arenberg'}
SKIP_NL = re.compile(r'\bcursus\b|\bworkshop\b|\bles(sen)?reeks\b|inschrijving|vergadering|\bwebinar\b|online|livestream|'
                     r'repetitie|oefenruimte|\bstage\b|\bkamp\b|\bmis\b|eucharistie|rondleiding voor groepen|scholen(voorstelling)?\b', re.I)
UA_BE = 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'
_RB = {}


def _robots_ok(url):
    import urllib.robotparser
    p = urllib.parse.urlparse(url); base = p.scheme + '://' + p.netloc
    if base not in _RB:
        rp = urllib.robotparser.RobotFileParser()
        try:
            t = urllib.request.urlopen(urllib.request.Request(base + '/robots.txt', headers={'User-Agent': UA_BE}), timeout=30).read().decode('utf-8', 'replace')
            rp.parse(t.splitlines())
        except urllib.error.HTTPError as e:
            rp.parse([] if e.code == 404 else ['User-agent: *', 'Disallow: /'])
        except Exception:  # noqa: BLE001
            rp.parse(['User-agent: *', 'Disallow: /'])
        _RB[base] = rp
    return _RB[base].can_fetch(UA_BE, url) and _RB[base].can_fetch('*', url)


def _html(url):
    if not _robots_ok(url):
        raise RuntimeError('robots.txt interdit ' + url)
    time.sleep(0.7)
    r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA_BE, 'Accept': 'text/html,text/calendar,*/*'}), timeout=60)
    return r.read(1500000).decode('utf-8', 'replace')


def _sparql(q):
    u = 'https://stad.gent/sparql?format=json&query=' + urllib.parse.quote(q)
    for i in range(3):
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA_BE, 'Accept': 'application/sparql-results+json'}), timeout=180)
            return json.load(r)['results']['bindings']
        except Exception as e:  # noqa: BLE001
            print('  SPARQL essai', i + 1, e); time.sleep(10 * (i + 1))
    raise RuntimeError('stad.gent/sparql injoignable')


def _guide_E(slug):
    """Rendez-vous déjà saisis à la main dans le guide : (date, lat, lon, heure) pour écarter les doublons."""
    import os
    try:
        g = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'guide', slug + '.json'), encoding='utf-8'))
    except Exception:  # noqa: BLE001
        return []
    out = []
    for e in g.get('E', []):
        p = g['P'].get(e[3])
        if p and isinstance(p[2], (int, float)):
            out.append((e[0], p[2], p[3], e[1], e[9] if len(e) > 9 else ''))
    for k in g.get('K', []) + g.get('X', []):  # « en continu » et expositions : même lieu, période en cours
        try:
            p = g['P'].get(k[1])
            fin = next((x for x in reversed(k) if isinstance(x, str) and re.match(r'\d{4}-\d\d-\d\d$', x)), '') or '2099-12-31'
            if p and isinstance(p[2], (int, float)):
                out.append(('0000-00-00', p[2], p[3], re.sub(r'[^a-z0-9]', '', _txt(k[0]).lower()), fin))
        except (IndexError, TypeError, AttributeError):
            pass
    return out


def _deja_E(gE, d, lat, lon, hm, titre='', rayon=200):
    import math
    for d0, la, lo, h0, end in gE:
        if d0 == d or (end and d0 <= d <= end):
            dd = math.hypot((la - lat) * 111000, (lo - lon) * 70000)
            if d0 == '0000-00-00':  # « en continu » ou exposition : même lieu ET titre repris dans le texte du guide
                t = re.sub(r'[^a-z0-9]', '', _txt(titre).lower())
                if not hm and dd < 200 and len(t) >= 5 and t[:25] in h0:
                    return True
                continue
            if (dd < 200 or (hm and hm == h0 and dd < rayon)) and (not hm or not h0 or hm == h0):
                return True
    return False


def _add_be(events, places, seen_t, stats, m, zone_of, norm, gE, title, lat, lon, pname, out, price, free, fam, ty, who, en='', nl='', rayon=200):
    keep = []
    for d, hm, end in out:
        if _deja_E(gE, d, lat, lon, hm, title, rayon):
            stats['deja_dans_guide'] = stats.get('deja_dans_guide', 0) + 1
        else:
            keep.append((d, hm, end))
    if not keep:
        return
    n0 = len(events)
    _add(events, places, seen_t, stats, m, zone_of, norm, title, lat, lon, pname, '', keep, price, free, fam, ty, who)
    for r in events[n0:]:
        r[10], r[11] = en or '', nl or ''


def _gent(m, events, places, seen_t, stats, today, horizon, zone_of, norm):
    G = '<http://stad.gent/tourism/events/>'
    P = 'PREFIX s: <http://schema.org/> PREFIX i: <http://import.stad.gent/> '
    base = _sparql(P + 'SELECT ?e ?sd ?ed ?url WHERE { GRAPH %s { ?e a s:Event ; s:startDate ?sd ; s:endDate ?ed . '
                   'OPTIONAL { ?e s:url ?url } FILTER(STR(?ed) >= "%s" && STR(?sd) <= "%s") } }' % (G, today.isoformat(), horizon.isoformat()))
    stats['odm_fiches'] = len(base)
    ev = {}
    for b in base:
        ev[b['e']['value']] = {'sd': b['sd']['value'][:10], 'ed': b['ed']['value'][:10], 'url': b.get('url', {}).get('value', ''),
                               'name': {}, 'geo': None, 'pn': '', 'oh': [], 'price': [], 'kw': ''}
    if not ev:
        return
    flt = 'FILTER(STR(?ed) >= "%s" && STR(?sd) <= "%s")' % (today.isoformat(), horizon.isoformat())
    sel = '?e a s:Event ; s:startDate ?sd ; s:endDate ?ed . ' + flt
    for b in _sparql(P + 'SELECT ?e ?n (LANG(?n) AS ?l) WHERE { GRAPH %s { %s ?e s:name ?n } }' % (G, sel)):
        x = ev.get(b['e']['value'])
        if x is not None:
            x['name'][b['l']['value'] or 'nl'] = b['n']['value'].strip()
    geo = _sparql(P + 'SELECT ?e ?w ?pn WHERE { GRAPH %s { %s ?e s:location ?x . ?x s:geometry ?g . ?g ?gp ?w . '
                      'FILTER(isLiteral(?w) && CONTAINS(STR(?w), "POINT")) OPTIONAL { ?x s:name ?pn } } }' % (G, sel))
    n_loc = len(geo)
    geo += _sparql(P + 'SELECT ?e ?w ?pn WHERE { GRAPH %s { %s ?e s:contactPoint ?x . ?x s:geometry ?g . ?g ?gp ?w . '
                       'FILTER(isLiteral(?w) && CONTAINS(STR(?w), "POINT")) OPTIONAL { ?x s:name ?pn } } }' % (G, sel))
    for i, b in enumerate(geo):  # lieu de l'événement d'abord, adresse de contact ensuite
        x = ev.get(b['e']['value'])
        mm = re.search(r'POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)', b['w']['value'])
        if x is not None and mm and x['geo'] is None:
            lon, lat = float(mm.group(1)), float(mm.group(2))
            if abs(lat) < abs(lon):  # ordre inversé
                lat, lon = lon, lat
            x['geo'] = (lat, lon); x['pn'] = b.get('pn', {}).get('value', ''); x['cp'] = i >= n_loc
    for b in _sparql(P + 'SELECT ?e ?op ?vf ?vt WHERE { GRAPH %s { %s ?e s:openingHoursSpecification ?o . ?o s:opens ?op . '
                         'OPTIONAL { ?o s:validFrom ?vf } OPTIONAL { ?o s:validThrough ?vt } } }' % (G, sel)):
        x = ev.get(b['e']['value'])
        if x is not None:
            x['oh'].append((b.get('vf', {}).get('value', '')[:10], b.get('vt', {}).get('value', '')[:10], b['op']['value'][:5]))
    for b in _sparql(P + 'SELECT ?e ?p WHERE { GRAPH %s { %s ?e s:offers ?of . ?of i:price ?p } }' % (G, sel)):
        x = ev.get(b['e']['value'])
        if x is not None:
            x['price'].append(b['p']['value'])
    for b in _sparql(P + 'SELECT ?e ?k WHERE { GRAPH %s { %s ?e (s:keywords|<http://purl.org/dc/terms/subject>) ?c . ?c s:name ?k . FILTER(LANG(?k) = "nl" || LANG(?k) = "") } }' % (G, sel)):
        x = ev.get(b['e']['value'])
        if x is not None:
            x['kw'] += ' ' + b['k']['value']
    stats['gent_sans_lieu'] = 0
    gE = _guide_E('gand')
    for x in ev.values():
        title = x['name'].get('fr') or x['name'].get('nl') or x['name'].get('en') or ''
        nlt = x['name'].get('nl', '')
        if not title or SKIP_NL.search(nlt + ' ' + title) or SKIP.search(title):
            continue
        if not x['geo']:
            stats['gent_sans_lieu'] += 1
            continue
        try:
            b, e = dt.date.fromisoformat(x['sd']), dt.date.fromisoformat(x['ed'])
        except ValueError:
            continue
        hrs = {}
        for vf, vt, op in x['oh']:
            if vf and vf == vt and re.match(r'\d\d:\d\d$', op) and op not in ('00:00', '23:59'):
                hrs[vf] = op
        span = (e - b).days
        if span > 730:  # offres permanentes (marchés hebdomadaires, visites guidées, horaires d'ouverture) : pas des rendez-vous
            stats['gent_permanents'] = stats.get('gent_permanents', 0) + 1
            continue
        if span == 0:
            out = [(b.isoformat(), hrs.get(b.isoformat(), ''), '')]
        elif span > 10:
            out = [(max(b, today).isoformat(), '', e.isoformat())]
        else:
            out = [((b + dt.timedelta(i)).isoformat(), hrs.get((b + dt.timedelta(i)).isoformat(), ''), '') for i in range(span + 1) if b + dt.timedelta(i) >= today]
        vals = []
        for p in x['price']:
            try:
                vals.append(float(str(p).replace(',', '.')))
            except ValueError:
                pass
        if vals and max(vals) == 0:
            price, free = 'gratuit', 1
        elif vals:
            v = min(v for v in vals if v > 0) if any(v > 0 for v in vals) else 0
            s = ('%d €' % v) if v == int(v) else ('%.2f €' % v).replace('.', ',')
            price, free = (('dès ' + s) if len(set(vals)) > 1 else s), 0
        else:
            price, free = '', 0
        kw = x['kw']
        ty = 'expo' if re.search(r'tentoonstelling|expo', kw, re.I) else 'fete' if re.search(r'feest|festival|markt|kerst', kw + ' ' + nlt, re.I) else \
            'sport' if re.search(r'sport', kw, re.I) else 'spec' if re.search(r'concert|muziek|theater|dans|podium|opera|comedy', kw, re.I) else _kind(kw, title)
        fam = 1 if re.search(r'kinder|famil|gezin', kw + ' ' + nlt, re.I) else 0
        _add_be(events, places, seen_t, stats, m, zone_of, norm, gE, title, x['geo'][0], x['geo'][1], x['pn'] or 'Gent', out, price, free, fam, ty,
                'Visit Gent', x['name'].get('en', ''), nlt, 3000 if x.get('cp') else 200)  # point d'adresse de contact : même date et même heure à moins de 3 km = doublon


def _ld_events(html_txt):
    out = []
    for b in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', html_txt, re.S):
        try:
            j = json.loads(b.strip())
        except ValueError:
            try:
                j = json.loads(re.sub(r'[\x00-\x1f]', ' ', b.strip()))
            except ValueError:
                continue
        for o in (j if isinstance(j, list) else j.get('@graph', [j]) if isinstance(j, dict) else []):
            if isinstance(o, dict) and str(o.get('@type', '')).endswith('Event'):
                out.append(o)
    return out


def _dt_be(s, tz):
    s = str(s or '')
    mm = re.match(r'(\d{4}-\d\d-\d\d)\D{0,4}(\d\d:\d\d)?', s)
    if not mm:
        return None, ''
    if s.endswith('Z') and mm.group(2):
        t = dt.datetime.fromisoformat(s[:19]).replace(tzinfo=dt.timezone.utc).astimezone(tz)
        return t.date(), t.strftime('%H:%M')
    return dt.date.fromisoformat(mm.group(1)), (mm.group(2) or '')


SALLES = {
    'anvers': [
        {'nom': 'deSingel', 'pk': 'an_desingel', 'liste': ['https://www.desingel.be/nl/programma/events'],
         'lien': r'href="((?:https://desingel\.be)?/nl/programma/(?:muziek|dans|theater|architectuur|festival|familie|think-talk-do)/[^"#?]+)"', 'base': 'https://desingel.be'},
        {'nom': 'De Roma', 'pk': 'an_roma', 'liste': ['https://www.deroma.be/nl/agenda'] + ['https://www.deroma.be/nl/agenda?type%%5B0%%5D=event&page=%d' % i for i in range(1, 10)],
         'lien': r'href="(/nl/event/[^"#?]+)"', 'base': 'https://www.deroma.be'},
        {'nom': 'Trix', 'pk': 'an_trix', 'liste': ['https://www.trixonline.be/nl/programma'] + ['https://www.trixonline.be/nl/programma?page=%d' % i for i in range(2, 6)],
         'lien': r'href="((?:https://www\.trixonline\.be)?/nl/event/[^"#?]+)"', 'base': 'https://www.trixonline.be'},
        {'nom': 'Arenberg', 'pk': 'an_arenberg', 'liste': ['https://www.arenberg.be/nl/programma'] + ['https://www.arenberg.be/nl/programma?page=%d' % i for i in range(1, 11)],
         'lien': r'href="(/nl/programma/[^"#?/]+/[A-Za-z0-9]+)"', 'base': 'https://www.arenberg.be'},
    ],
    'gand': [
        {'nom': 'Handelsbeurs (Ha Concerts)', 'pk': 'ga_handelsbeurs', 'liste': ['https://www.haconcerts.be/nl/concertagenda'],
         'lien': r'href="(https://www\.haconcerts\.be/nl/concertagenda/concerten/[^"#?]+)"', 'base': '', 'ics': True},
    ],
}


def _salles(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz):
    import os
    cpath = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'live', '_salles_cache.json')
    try:
        cache = json.load(open(cpath, encoding='utf-8'))
    except Exception:  # noqa: BLE001
        cache = {}
    g = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'guide', slug + '.json'), encoding='utf-8'))
    gE = _guide_E(slug)
    now = time.time()
    for s in SALLES.get(slug, []):
        p = g['P'][s['pk']]
        liens = []
        for u in s['liste']:
            try:
                h = _html(u)
            except Exception as e:  # noqa: BLE001
                print('  salle', s['nom'], u, e); break
            new = [(s['base'] + l if l.startswith('/') else l) for l in re.findall(s['lien'], h)]
            new = [l for l in dict.fromkeys(new) if l not in liens]
            if not new:
                break
            liens += new
        n_salle = 0
        for u in liens[:150]:
            c = cache.get(u)
            if not c or now - c.get('t', 0) > 3 * 86400:
                try:
                    h = _html(u)
                    if s.get('ics'):
                        mm = re.search(r'(?:webcal|https?)://[^"\']+data\.ics\?concertid=\d+', h)
                        rows = []
                        if mm:
                            ics = _html('https://' + mm.group(0).split('://', 1)[1])
                            st = re.search(r'DTSTART:(\d{8}T\d{6}Z?)', ics); su = re.search(r'SUMMARY:(.*)', ics)
                            if st and su:
                                z = st.group(1)
                                iso = '%s-%s-%sT%s:%s:%s%s' % (z[0:4], z[4:6], z[6:8], z[9:11], z[11:13], z[13:15], 'Z' if z.endswith('Z') else '')
                                rows.append({'name': re.sub(r'^Handelsbeurs\s+', '', su.group(1)).replace('\\,', ',').strip(), 'startDate': iso})
                    else:
                        rows = [{'name': o.get('name'), 'startDate': o.get('startDate'), 'status': o.get('eventStatus', ''),
                                 'mode': o.get('eventAttendanceMode', ''), 'offers': o.get('offers'), 'loc': (o.get('location') or {}).get('name', '') if isinstance(o.get('location'), dict) else ''}
                                for o in _ld_events(h)]
                    c = {'t': now, 'rows': rows}
                except Exception as e:  # noqa: BLE001
                    print('  fiche', u, e)
                    c = c or {'t': now, 'rows': []}
                cache[u] = c
            groupes = {}
            for o in c['rows']:
                title = _txt(str(o.get('name') or '')).strip()
                if not title or SKIP_NL.search(title) or re.search(r'Cancel|Postpon|Rescheduled', str(o.get('status', ''))) or re.search(r'Online', str(o.get('mode', ''))):
                    continue
                if re.search(r'^\s*(geannuleerd|uitgesteld|afgelast)', title, re.I):
                    continue
                d, hm = _dt_be(o.get('startDate'), tz)
                if not d or d < today or d > horizon:
                    continue
                price, free = '', 0
                of = o.get('offers')
                of = of if isinstance(of, list) else [of] if isinstance(of, dict) else []
                vals = []
                for x in of:
                    try:
                        vals.append(float(str(x.get('price', '')).replace(',', '.')))
                    except (ValueError, AttributeError):
                        pass
                if vals:
                    v = min(vals)
                    if v == 0 and max(vals) == 0:
                        price, free = 'gratuit', 1
                    elif v > 0:
                        s2 = ('%d €' % v) if v == int(v) else ('%.2f €' % v).replace('.', ',')
                        price = ('dès ' + s2) if len(set(vals)) > 1 else s2
                gr = groupes.setdefault(title, {'out': [], 'price': price, 'free': free})
                gr['out'].append((d.isoformat(), '' if hm in ('00:00',) else hm, ''))
            for title, gr in groupes.items():
                fam = 1 if re.search(r'famil|kinder|\b\d\+', title, re.I) else 0
                n0 = len(events)
                _add_be(events, places, seen_t, stats, m, zone_of, norm, gE, title, p[2], p[3], p[0], sorted(set(gr['out']))[:40],
                        gr['price'], gr['free'], fam, 'spec', s['nom'], '', title)
                n_salle += len(events) - n0
        stats['salle_' + s['pk']] = n_salle
        print('  salle', s['nom'], len(liens), 'fiches,', n_salle, 'rendez-vous')
    cache = {k: v for k, v in cache.items() if now - v.get('t', 0) < 30 * 86400}
    json.dump(cache, open(cpath, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


# 1/01/2027 (accord de Christophe : « oui ») : agendas publiés par les salles elles-mêmes (interfaces WordPress publiques, flux iCal).
# Nice : Opéra de Nice. Strasbourg : Zénith (Eckbolsheim), Le Point d'Eau (Ostwald), Ville d'Illkirch-Graffenstaden.
# Coordonnées des salles vérifiées le 1/01/2027 (Base Adresse Nationale et OpenStreetMap) ; lieux d'Illkirch par la Base Adresse Nationale.
SALLES_FR = {
    'nice': [('wp_opera', 'https://www.opera-nice.org/wp-json/wp/v2/events', 'Opéra de Nice', 'Nice', 43.695424, 7.272499)],
    'strasbourg': [('wp_zenith', 'https://www.zenith-strasbourg.fr/wp-json/wp/v2/event', 'Zénith de Strasbourg', 'Eckbolsheim', 48.594394, 7.689215),
                   ('tribe', 'https://www.lepointdeau.com', "Le Point d'Eau", 'Ostwald', 48.55292, 7.708628),
                   ('ical', 'https://www.illkirch.eu/events/?ical=1', '', 'Illkirch-Graffenstaden', None, None)],
    'montpellier': [('wp_oonm', 'https://www.opera-orchestre-montpellier.fr/wp-json/wp/v2/spectacle', '', 'Montpellier', None, None)],
    'toulouse': [('ical_salle', 'https://www.theatre-sorano.fr/?ical=1', 'Théâtre Sorano', 'Toulouse', 43.593792, 1.449159)],
    'marseille': [('ical_salle', 'https://www.lemolotov.com/?ical=1', 'Le Molotov', 'Marseille', 43.292708, 5.383167)],
}
# 1/01/2027 vers 2 h (tâche planifiée de recherche des sources automatiques, demande de Christophe) ; coordonnées par la Base Adresse Nationale
# (geocode.yml, contrôlées avec OpenStreetMap). Théâtre Sébastopol et Badaboum : dates lues dans les fiches schema.org de chaque spectacle.
SALLES_FR['lille'] = [('wp_ld', 'https://www.theatre-sebastopol.fr/wp-json/wp/v2/event_listing', 'Théâtre Sébastopol', 'Lille', 50.628856, 3.058945)]
SALLES_FR['mel'] = SALLES_FR['lille']
SALLES_FR['paris'] = [('tribe', 'https://www.sunset-sunside.com', 'Sunset-Sunside', 'Paris', 48.859865, 2.347731),
                      ('tribe', 'https://www.lanouvelleseine.com', 'La Nouvelle Seine', 'Paris', 48.851482, 2.349954),
                      ('wp_ld', 'https://www.badaboum.paris/wp-json/wp/v2/evenement', 'Badaboum', 'Paris', 48.853582, 2.375688)]
SALLES_FR['parisv'] = SALLES_FR['paris']
SALLES_FR['nantes'] = [('tribe', 'https://www.theatre100noms.com', 'Théâtre 100 Noms', 'Nantes', 47.200629, -1.573706)]
SALLES_FR['nantesv'] = SALLES_FR['nantes']
SALLES_FR['bordeaux'] = [('ical', 'https://www.mairie-begles.fr/events.ics', '', 'Bègles', None, None)]
SALLES_FR['bordeauxv'] = SALLES_FR['bordeaux']
SALLES_FR['barcelone'] = [('tribe', 'https://www.jamboreejazz.com', 'Jamboree', 'Barcelona', 41.379722, 2.175242)]  # coordonnées OpenStreetMap (Nominatim, 17 Plaça Reial)
# 1/01/2027 (tâche planifiée de recherche des sources, Christophe) : concerts donnés ailleurs que dans la salle écartés (adresse du lieu de l'événement)
TRIBE_ADR = {'https://www.jamboreejazz.com': r'jamboree|pla[cç]a reial', 'https://www.sunset-sunside.com': r'lombards|sunset|sunside', 'https://www.lanouvelleseine.com': r'montebello|nouvelle seine|salle non nomm'}
ICAL_WHO = {'https://www.mairie-begles.fr/events.ics': 'Ville de Bègles'}
# Opéra Orchestre national Montpellier : salle déduite du texte de la fiche ; fiche sans salle reconnue (concerts hors les murs) laissée de côté.
OONM_SALLES = [(r'corum|salle pasteur|op[ée]ra berlioz', 'Le Corum (Opéra Berlioz)', 43.613174, 3.882159),
               (r'op[ée]ra com[ée]die|salle moli[èe]re', 'Opéra Comédie', 43.607846, 3.878727)]


def _get_salle(url):  # 1/01/2027 : agendas des salles, délai court (une salle muette ne doit pas retarder tout le passage)
    req = urllib.request.Request(url, headers={'Accept': 'application/json,*/*', 'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)'})
    for i in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=40))
        except Exception as e:  # noqa: BLE001
            print('  salle essai', i + 1, url[:80], e)
            time.sleep(10 * (i + 1))
    raise RuntimeError('salle injoignable')


def _salles_fr(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz):
    zone_large = zone_of  # le Zénith (Eckbolsheim) est à 4 km du quartier le plus proche : rayon élargi pour lui seul, comme dans le guide (quartier Petite France – Gare)
    zone_of_z = lambda m_, la_, lo_, t_: zone_large(dict(m_, maxd=max(m_.get('maxd', 3500), 6000)), la_, lo_, t_)
    for kind, url, nom, ville, la, lo in SALLES_FR.get(slug, []):
        zone_of = zone_of_z if kind == 'wp_zenith' else zone_large
        n0 = len(events)
        try:
            if kind == 'wp_opera':
                for page in range(1, 6):
                    data = _get(url + '?per_page=100&page=%d' % page)
                    if not data:
                        break
                    for e in data:
                        title = _txt((e.get('title') or {}).get('rendered', '')).strip()
                        dates = ((e.get('acf') or {}).get('event_dates') or [])
                        out = []
                        for x in dates:
                            d = str(x.get('start_date') or '')
                            if len(d) != 8:
                                continue
                            d = d[:4] + '-' + d[4:6] + '-' + d[6:]
                            if today.isoformat() <= d <= horizon.isoformat() and not re.search(r'annul|complet', str(x.get('status') or ''), re.I):
                                out.append((d, (x.get('start_time') or '')[:5], ''))
                        if title and out and not SKIP.search(title):
                            free = bool(re.search(r'gratuit', title, re.I))
                            _add(events, places, seen_t, stats, m, zone_of, norm, title, la, lo, nom, ville, out[:40], 'gratuit' if free else '', 1 if free else 0,
                                 1 if re.search(r'enfant|famil|jeune public', title, re.I) else 0, _kind('', title), nom)
                    if len(data) < 100:
                        break
            elif kind == 'wp_zenith':
                for page in range(1, 6):
                    data = _get(url + '?per_page=100&page=%d' % page)
                    if not data:
                        break
                    for e in data:
                        title = _txt((e.get('title') or {}).get('rendered', '')).strip()
                        out = []
                        for x in ((e.get('acf') or {}).get('sessions') or []):
                            sd = str(x.get('session_date') or '')
                            if re.search(r'cancel|annul|postpon|report', str(x.get('status_event') or ''), re.I):
                                continue
                            if today.isoformat() <= sd[:10] <= horizon.isoformat():
                                out.append((sd[:10], '' if sd[11:16] in ('', '00:00') else sd[11:16], ''))
                        if title and out and not SKIP.search(title):
                            _add(events, places, seen_t, stats, m, zone_of, norm, title, la, lo, nom, ville, out[:20], '', 0, 0, _kind('', title), nom)
                    if len(data) < 100:
                        break
            elif kind == 'tribe':
                u = url + '/wp-json/tribe/events/v1/events?per_page=50&start_date=%s&end_date=%s' % (today.isoformat(), horizon.isoformat())
                for _ in range(10):
                    J = _get_salle(u)
                    for e in J.get('events', []):
                        title = _txt(e.get('title') or '').strip()
                        v = e.get('venue') if isinstance(e.get('venue'), dict) else {}
                        if TRIBE_ADR.get(url) and (v.get('address') or v.get('venue')) and not re.search(TRIBE_ADR[url], _s(v.get('address')) + ' ' + _s(v.get('venue')), re.I):
                            continue  # concert donné dans une autre salle : laissé de côté
                        d0, h0, d1 = e['start_date'][:10], e['start_date'][11:16], e['end_date'][:10]
                        if e.get('all_day') or h0 == '00:00':
                            h0 = ''
                        if title and not SKIP.search(title):
                            cost = str(e.get('cost') or '')
                            free = bool(re.search(r'gratuit|free', cost, re.I))
                            _add(events, places, seen_t, stats, m, zone_of, norm, title, la, lo, nom, ville, [(d0, h0, d1 if d1 > d0 else '')],
                                 'gratuit' if free else cost[:30], 1 if free else 0, 1 if re.search(r'enfant|famil|jeune public', title, re.I) else 0, _kind('', title), nom)
                    u = J.get('next_rest_url')
                    if not u:
                        break
            elif kind == 'wp_oonm':
                for page in range(1, 6):
                    data = _get(url + '?per_page=100&page=%d' % page)
                    if not data:
                        break
                    for e in data:
                        title = _txt((e.get('title') or {}).get('rendered', '')).strip()
                        acf = e.get('acf') or {}
                        blob = json.dumps(acf, ensure_ascii=False)
                        salle = next((x for x in OONM_SALLES if re.search(x[0], blob, re.I)), None)
                        if not title or not salle or SKIP.search(title):
                            continue
                        out = []
                        for x in ((acf.get('colonne_de_droite') or {}).get('dates') or []):
                            sd = str(x.get('date') or '')
                            if x.get('annule') or x.get('report'):
                                continue
                            if today.isoformat() <= sd[:10] <= horizon.isoformat():
                                out.append((sd[:10], '' if sd[11:16] in ('', '00:00') else sd[11:16], ''))
                        if out:
                            _add(events, places, seen_t, stats, m, zone_of, norm, title, salle[2], salle[3], salle[1], ville, out[:20], '', 0,
                                 1 if re.search(r'enfant|famil|jeune public|junior', title, re.I) else 0, _kind('', title), 'Opéra Orchestre national Montpellier')
                    if len(data) < 100:
                        break
            elif kind == 'wp_ld':
                import os
                cpath = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'live', '_salles_cache.json')
                try:
                    cache = json.load(open(cpath, encoding='utf-8'))
                except Exception:  # noqa: BLE001
                    cache = {}
                now = time.time()
                liens = []
                for page in range(1, 4):
                    data = _get_salle(url + ('&' if '?' in url else '?') + 'per_page=100&_fields=link&page=%d' % page)
                    if not data:
                        break
                    liens += [x['link'] for x in data if x.get('link')]
                    if len(data) < 100:
                        break
                for u in liens[:200]:
                    c = cache.get(u)
                    if not c or now - c.get('t', 0) > 3 * 86400:
                        try:
                            c = {'t': now, 'rows': [{'name': o.get('name'), 'startDate': o.get('startDate'), 'status': o.get('eventStatus', '')} for o in _ld_events(_html(u))]}
                        except Exception as e:  # noqa: BLE001
                            print('  fiche', u, repr(e)[:120])
                            c = c or {'t': now, 'rows': []}
                        cache[u] = c
                    for o in c['rows']:
                        title = _txt(html.unescape(str(o.get('name') or ''))).strip()
                        sd = str(o.get('startDate') or '')
                        if not title or SKIP.search(title) or re.search(r'Cancel|Postpon|Rescheduled', str(o.get('status'))) or not re.match(r'\d{4}-\d\d-\d\d', sd):
                            continue
                        if today.isoformat() <= sd[:10] <= horizon.isoformat():
                            hm = sd[11:16] if re.match(r'\d\d:\d\d', sd[11:16]) else ''
                            _add(events, places, seen_t, stats, m, zone_of, norm, title, la, lo, nom, ville, [(sd[:10], '' if hm == '00:00' else hm, '')], '', 0,
                                 1 if re.search(r'enfant|famil|jeune public', title, re.I) else 0, _kind('', title), nom)
                cache = {k: v for k, v in cache.items() if now - v.get('t', 0) < 30 * 86400}
                json.dump(cache, open(cpath, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            elif kind == 'ical_salle':
                req = urllib.request.Request(url, headers={'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)'})
                txt = re.sub(r'\r?\n[ \t]', '', urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace'))
                for b in txt.split('BEGIN:VEVENT')[1:]:
                    f = {}
                    for l in b.splitlines():
                        if ':' in l:
                            k, v = l.split(':', 1)
                            f.setdefault(k.split(';')[0].strip(), v.strip())
                    v = f.get('DTSTART', '')
                    if len(v) < 8:
                        continue
                    d = v[:4] + '-' + v[4:6] + '-' + v[6:8]
                    h = (v[9:11] + ':' + v[11:13]) if 'T' in v and not v.endswith('Z') else ''
                    title = html.unescape(f.get('SUMMARY', '').replace('\\,', ',')).strip()
                    if title and today.isoformat() <= d <= horizon.isoformat() and not SKIP.search(title):
                        _add(events, places, seen_t, stats, m, zone_of, norm, title, la, lo, nom, ville, [(d, '' if h == '00:00' else h, '')], '', 0,
                             1 if re.search(r'enfant|famil|jeune public', title, re.I) else 0, _kind('', title), nom)
            elif kind == 'ical':
                req = urllib.request.Request(url, headers={'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)'})
                txt = re.sub(r'\r?\n[ \t]', '', urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace'))
                for b in txt.split('BEGIN:VEVENT')[1:]:
                    f = {}
                    for l in b.splitlines():
                        if ':' in l:
                            k, v = l.split(':', 1)
                            f.setdefault(k.split(';')[0].strip(), v.strip())
                    v = f.get('DTSTART', '')
                    if len(v) < 8:
                        continue
                    d = v[:4] + '-' + v[4:6] + '-' + v[6:8]
                    h = (v[9:11] + ':' + v[11:13]) if 'T' in v and not v.endswith('Z') else ''
                    if not (today.isoformat() <= d <= horizon.isoformat()):
                        continue
                    title = html.unescape(f.get('SUMMARY', '').replace('\\,', ',')).strip()
                    loc = html.unescape(f.get('LOCATION', '').replace('\\,', ',')).strip()
                    if not title or not loc or SKIP.search(title):
                        continue
                    g = _get('https://api-adresse.data.gouv.fr/search/?limit=1&q=' + urllib.parse.quote(loc + ' ' + ville))
                    ft = (g.get('features') or [None])[0]
                    if not ft or ft['properties'].get('score', 0) < 0.5 or ville.split('-')[0].lower() not in ft['properties'].get('city', '').lower():
                        continue
                    lo2, la2 = ft['geometry']['coordinates']
                    _add(events, places, seen_t, stats, m, zone_of, norm, title, la2, lo2, loc.split(',')[0][:80], ville, [(d, '' if h == '00:00' else h, '')],
                         '', 0, 1 if re.search(r'enfant|famil|jeune public', title, re.I) else 0, _kind('', title), ICAL_WHO.get(url, 'Ville d\'Illkirch-Graffenstaden'))
        except Exception as e:  # noqa: BLE001
            print('  salle ÉCHEC', nom or url, repr(e)[:200])
        print('  salle', nom or ville, ':', len(events) - n0, 'rendez-vous')
