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
    elif slug == 'nice':
        _nice(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm)
    elif slug == 'madrid':
        _madrid(src, m, events, places, seen_t, stats, today, horizon, zone_of, norm)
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
