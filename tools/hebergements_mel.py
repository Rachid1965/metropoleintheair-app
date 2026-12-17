#!/usr/bin/env python3
"""Liste des hôtels et chambres d'hôtes de la Métropole Européenne de Lille (MEL), avec leurs contacts publics.

Source : DATAtourisme (Licence Ouverte Etalab 2.0), clé lue dans DATATOURISME_KEY (secret GitHub).
Communes de la MEL : geo.api.gouv.fr (EPCI 200093201).
Produit data/hebergements_mel.json : liste de fiches {nom, types, adresse, cp, commune, email, tel, site, createur, uuid}.
Lancé à la main par .github/workflows/hebergements.yml.
"""
import json
import os
import time
import unicodedata
import urllib.parse
import urllib.request

KEY = os.environ['DATATOURISME_KEY']
UA = 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'


def get(url, headers=None):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json', **(headers or {})})
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=90))
        except Exception as e:  # noqa: BLE001
            print('  essai', i + 1, url[:90], e)
            time.sleep(5 * (i + 1))
    raise RuntimeError('injoignable : ' + url)


def norm(s):
    s = unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower()
    return ' '.join(s.replace('-', ' ').replace("'", ' ').split())


communes = get('https://geo.api.gouv.fr/epcis/200093201/communes?fields=nom,code,codesPostaux')
MEL = {norm(c['nom']): c['nom'] for c in communes}
MEL_CP = {cp for c in communes for cp in c.get('codesPostaux', [])}
print(len(MEL), 'communes MEL')


def first(v):
    if isinstance(v, list):
        return first(v[0]) if v else None
    if isinstance(v, dict):
        for k in ('@fr', 'fr', '@value', 'value', '@en'):
            if k in v:
                return first(v[k])
        return None
    return v


def flat(v):
    out = []
    if isinstance(v, list):
        for x in v:
            out += flat(x)
    elif isinstance(v, dict):
        for x in v.values():
            out += flat(x)
    elif v:
        out.append(str(v))
    return out


def pick(d, *keys):
    for k in keys:
        if isinstance(d, dict) and k in d and d[k]:
            return d[k]
    return None


def fiches(endpoint):
    q = urllib.parse.urlencode({'geo_distance': '50.66,3.08,32km', 'page_size': 100, 'lang': 'fr',
                                'fields': 'uuid,label,type,isLocatedAt,hasContact,hasBookingContact,hasBeenCreatedBy'})
    url = 'https://api.datatourisme.fr/v1/' + endpoint + '?' + q
    objs, n = [], 0
    while url and n < 80:
        j = get(url, {'X-API-Key': KEY})
        objs += j.get('objects') or []
        meta = j.get('meta') or {}
        nxt = meta.get('next')
        url = nxt if nxt and nxt.startswith('http') else ('https://api.datatourisme.fr' + nxt if nxt else None)
        n += 1
        print(' ', endpoint, 'page', n, len(objs), '/', meta.get('total'))
    return objs


objs = []
for ep in ('accommodation', 'placeOfInterest'):
    try:
        objs = fiches(ep)
        if objs:
            print('endpoint', ep)
            break
    except Exception as e:  # noqa: BLE001
        print('endpoint', ep, 'KO', e)

if objs:
    objs = [o for o in objs if 'Accommodation' in (o.get('type') or [])]
    import collections
    print('clés contact', collections.Counter(k for o in objs for c in ((o.get('hasContact') or []) + (o.get('hasBookingContact') or [])) for k in c))
    json.dump(objs[:2], open('data/hebergements_mel_exemple.json', 'w'), ensure_ascii=False, indent=1)

rows = []
for o in objs:
    types = [t if isinstance(t, str) else '' for t in (o.get('type') or [])]
    loc = first(o.get('isLocatedAt')) if not isinstance(o.get('isLocatedAt'), list) else (o.get('isLocatedAt') or [{}])[0]
    addr = pick(loc or {}, 'address', 'schema:address') or [{}]
    addr = addr[0] if isinstance(addr, list) and addr else (addr if isinstance(addr, dict) else {})
    rue = ', '.join(flat(pick(addr, 'streetAddress', 'schema:streetAddress') or []))
    cp = first(pick(addr, 'postalCode', 'schema:postalCode')) or ''
    ville = first(pick(addr, 'addressLocality', 'schema:addressLocality')) or ''
    contacts = (o.get('hasContact') or []) + (o.get('hasBookingContact') or [])
    emails, tels, sites = [], [], []
    for c in contacts if isinstance(contacts, list) else [contacts]:
        emails += flat(pick(c, 'email', 'schema:email') or [])
        tels += flat(pick(c, 'telephone', 'schema:telephone') or [])
        sites += flat(pick(c, 'homepage', 'foaf:homepage') or [])
    createur = ''
    cr = o.get('hasBeenCreatedBy')
    if cr:
        createur = first(pick(cr[0] if isinstance(cr, list) else cr, 'legalName', 'schema:legalName', 'label')) or ''
    if norm(ville) not in MEL and str(cp) not in MEL_CP:
        continue
    rows.append({'nom': first(o.get('label')) or '', 'types': types, 'adresse': rue, 'cp': str(cp),
                 'commune': MEL.get(norm(ville), ville), 'email': sorted(set(e.strip() for e in emails)),
                 'tel': sorted(set(t.strip() for t in tels)), 'site': sorted(set(s.strip() for s in sites)),
                 'createur': createur, 'uuid': o.get('uuid')})


# E-mails publiés sur le site de l'établissement (page d'accueil + pages contact / mentions légales)
import re
import concurrent.futures as cf
RX = re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
BAD = ('example.', 'sentry', 'wixpress', '.png', '.jpg', '.webp', '.gif', 'domain.', 'votre', 'email@', 'nom@', '@2x')
SKIP = ('booking.com', 'airbnb', 'facebook.com', 'instagram.com', 'tripadvisor', 'expedia', 'hotels.com', 'abritel', 'gites-de-france')


def page(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; MetropoleInTheAir/1.0)'})
        return urllib.request.urlopen(req, timeout=20).read(800000).decode('utf-8', 'ignore')
    except Exception:  # noqa: BLE001
        return ''


def mails_of(site):
    if not site or any(x in site for x in SKIP):
        return [], ''
    if not site.startswith('http'):
        site = 'https://' + site
    html = page(site)
    found, src = set(), ''
    urls = [site]
    for href in re.findall(r'href=["\']([^"\']+)["\']', html):
        h = href.lower()
        if any(k in h for k in ('contact', 'mentions', 'legal', 'nous-trouver', 'acces', 'infos')) and not h.startswith('mailto'):
            urls.append(urllib.parse.urljoin(site, href))
    for u in urls[:5]:
        h = html if u == site else page(u)
        h = h.replace('&#64;', '@').replace('[at]', '@').replace('(at)', '@')
        for m in RX.findall(h):
            ml = m.lower().strip('.')
            if not any(b in ml for b in BAD):
                found.add(ml)
                src = src or u
    return sorted(found), src


with cf.ThreadPoolExecutor(12) as ex:
    res = list(ex.map(lambda r: mails_of((r['site'] or [''])[0]), rows))
for r, (m, src) in zip(rows, res):
    r['email_site'] = m
    r['email_source'] = src
print(sum(1 for r in rows if r['email_site']), 'fiches avec e-mail trouvé sur le site')

json.dump({'generated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'source': 'DATAtourisme', 'total_api': len(objs),
           'fiches': rows}, open('data/hebergements_mel.json', 'w'), ensure_ascii=False, indent=0)
print(len(rows), 'fiches MEL sur', len(objs))
