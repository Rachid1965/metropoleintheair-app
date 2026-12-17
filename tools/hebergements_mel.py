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
    q = urllib.parse.urlencode({'geo_distance': '50.65,3.08,24km', 'page_size': 100, 'lang': 'fr',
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

json.dump({'generated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'source': 'DATAtourisme', 'total_api': len(objs),
           'fiches': rows}, open('data/hebergements_mel.json', 'w'), ensure_ascii=False, indent=0)
print(len(rows), 'fiches MEL sur', len(objs))
