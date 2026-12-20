"""« Que faire à Paris ? » : agenda participatif de la Ville de Paris (open data, licence ODbL).

Source : https://opendata.paris.fr/explore/dataset/que-faire-a-paris-/ (Direction de la Communication - Ville de Paris).
Appelé par live_dt.py pour l'édition Paris ; les lignes portent la marque 3 (index 8) : « ◆ Que faire à Paris ».
Licence ODbL : le fichier data/live/paris.json qui en dérive est lui aussi diffusé sous ODbL (mention dans le fichier).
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

API = 'https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/que-faire-a-paris-/exports/json'
FIELDS = ('id,url,title,date_start,date_end,occurrences,address_name,address_city,address_zipcode,lat_lon,'
          'price_type,price_detail,qfap_tags,audience,contact_organisation_name,locale')
TAGS = [('expo', r'\bexpo'), ('cine', r'cin[ée]ma|projection'), ('sport', r'\bsport'),
        ('spec', r'concert|th[ée][aâ]tre|spectacle|danse|humour|cirque|op[ée]ra|musique|stand.?up|lecture'),
        ('fete', r'f[eê]te|festival|brocante|march[ée]|salon|soir[ée]e|bal\b'),
        ('atel', r'atelier|conf[ée]rence|balade|visite|loisirs|nature|jeux|rencontre|d[ée]bat|stage|sciences')]


def _get(url):
    req = urllib.request.Request(url, headers={'Accept': 'application/json',
                                               'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'})
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=120))
        except Exception as e:  # noqa: BLE001
            print('  QFAP essai', i + 1, e)
            time.sleep(5 * (i + 1))
    raise RuntimeError('opendata.paris.fr injoignable')


def _txt(h):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h or ''))).strip()


def _price(r):
    if (r.get('price_type') or '').lower().startswith('gratuit'):
        return 'gratuit', 1
    t = _txt(r.get('price_detail'))
    vals = []
    for x in re.findall(r'(\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?)', t, re.I):
        try:
            vals.append(float(x.replace(',', '.')))
        except ValueError:
            pass
    vals = [v for v in vals if 0 < v < 1000]
    if vals:
        v = min(vals)
        s = ('%d €' % v) if v == int(v) else ('%.2f €' % v).replace('.', ',')
        return ('à partir de ' + s if len(set(vals)) > 1 else s), 0
    if re.search(r'gratuit|entr[ée]e libre', t, re.I):
        return 'gratuit', 1
    return '', 0


def _kind(tags, title):
    blob = (tags or '') + ' ' + title
    for k, rx in TAGS:
        if re.search(rx, tags or '', re.I):
            return k
    for k, rx in TAGS:
        if re.search(rx, blob, re.I):
            return k
    return 'spec'


def _dt(s):
    # l'heure locale est écrite telle quelle ; le décalage fourni est souvent faux (+02:00 en hiver) : on l'ignore
    return dt.datetime.fromisoformat(re.sub(r'(Z|[+-]\d\d:\d\d)$', '', s.strip()))


def rows(m, events, places, seen_t, stats, today, horizon, zone_of, norm, tz):
    q = {'select': FIELDS, 'where': 'date_end >= "%s" AND date_start <= "%s"' % (today.isoformat(), horizon.isoformat())}
    data = _get(API + '?' + urllib.parse.urlencode(q))
    stats['qfap_fiches'] = len(data)
    n0 = len(events)
    for r in data:
        title = (r.get('title') or '').replace('\u00a0', ' ').strip()
        ll = r.get('lat_lon') or {}
        if not title or not ll.get('lat'):
            stats['qfap_sans_lieu'] = stats.get('qfap_sans_lieu', 0) + 1
            continue
        if re.search(r'\bmesses?\b|pri[eè]re|\bcours de\b|cours hebdo|permanence|r[ée]union d.information|conseil (de )?(paris|d.arrondissement)|'
                     r'webinaire|recrutement|job dating|collecte de sang|don du sang', title, re.I):
            stats['qfap_ecartes'] = stats.get('qfap_ecartes', 0) + 1
            continue
        lat, lon = float(ll['lat']), float(ll['lon'])
        zone = zone_of(m, lat, lon, r.get('address_city') or 'Paris')
        if not zone:
            stats['qfap_hors_zone'] = stats.get('qfap_hors_zone', 0) + 1
            continue
        name = (r.get('address_name') or r.get('address_city') or 'Paris').strip()
        pk = 'qf_' + hashlib.md5(('%.4f,%.4f,%s' % (lat, lon, norm(name))).encode()).hexdigest()[:10]
        price, free = _price(r)
        tags = r.get('qfap_tags') or ''
        fam = 1 if re.search(r'enfant|famil|jeune public', tags + ' ' + (r.get('audience') or '') + ' ' + title, re.I) else 0
        ty = _kind(tags, title)
        tims = []
        for occ in (r.get('occurrences') or '').split(';'):
            if '_' not in occ:
                continue
            a, b = occ.split('_', 1)
            try:
                tims.append((_dt(a), _dt(b)))
            except ValueError:
                continue
        if not tims and r.get('date_start'):
            try:
                a0 = _dt(r['date_start']).date(); b0 = _dt(r.get('date_end') or r['date_start']).date()
                tims = [(dt.datetime.combine(a0, dt.time()), dt.datetime.combine(b0, dt.time()))]  # sans occurrences : pas d'heure fiable
            except ValueError:
                tims = []
        tims = sorted(x for x in tims if x[1].date() >= today and x[0].date() <= horizon)
        if not tims:
            continue
        out = []
        if seances.regrouper(len(tims), (tims[-1][1].date() - max(tims[0][0].date(), today)).days, any(b.strftime('%H:%M') not in ('00:00', '00:01', '23:59') for b, _ in tims), ty):
            out.append((max(tims[0][0].date(), today), '', tims[-1][1].date().isoformat()))
        else:
            for b, e in tims[:40]:
                span = (e.date() - b.date()).days
                if span > 10:
                    out.append((max(b.date(), today), '', e.date().isoformat()))
                elif b.date() >= today:
                    hm = b.strftime('%H:%M')
                    out.append((b.date(), '' if hm in ('00:00', '00:01', '23:59') else hm, ''))
        who = 'Que faire à Paris' + (' – ' + r['contact_organisation_name'] if r.get('contact_organisation_name') else '')
        added = 0
        for d, t, end in out:
            k = (d.isoformat(), norm(title))
            if k in seen_t:
                stats['doublons'] = stats.get('doublons', 0) + 1
                continue
            seen_t.add(k)
            events.append([d.isoformat(), t, title, pk, price, free, fam, ty, 3, end, '', '', who[:120]])
            added += 1
        if added:
            places[pk] = [name[:80], zone, round(lat, 5), round(lon, 5)]
    stats['qfap_rendez_vous'] = len(events) - n0
