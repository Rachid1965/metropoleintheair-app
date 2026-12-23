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
    stats['odm_rendez_vous'] = len(events) - n0
    return src['label']
