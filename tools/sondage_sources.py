#!/usr/bin/env python3
"""Sondage des sources automatiques d'une ville (rien n'est publié) : pour chaque site, essaie les interfaces publiques courantes
(module WordPress The Events Calendar, Squarespace ?format=json, flux iCal, WordPress REST) et affiche ce qui répond. Lancé à la main (sondage.yml)."""
import json, os, sys, urllib.request, datetime as dt
UA = {'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)', 'Accept': 'application/json,text/calendar,*/*'}
AUJ = dt.date.today().isoformat()
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=8) as r: return r.status, r.headers.get('content-type', ''), r.read(400000).decode('utf-8', 'replace')
SITES = [x.strip() for x in os.environ.get('SITES', '').split(',') if x.strip()]
def sonde(s):
    if s.startswith('ics:'):  # 1/01/2027 : événements à venir d'un flux iCal (date, titre, LOCATION)
        import re
        try:
            with urllib.request.urlopen(urllib.request.Request(s[4:], headers=UA), timeout=90) as r: b = r.read().decode('utf-8', 'replace')
            b = re.sub(r'\r?\n[ \t]', '', b); n = 0
            for v in b.split('BEGIN:VEVENT')[1:]:
                f = {}
                for l in v.splitlines():
                    if ':' in l: k, x = l.split(':', 1); f.setdefault(k.split(';')[0], x)
                d = f.get('DTSTART', '')[:8]
                if d >= AUJ.replace('-', ''):
                    n += 1
                    if n <= 12: print('ICS', d, '|', f.get('SUMMARY', '')[:60], '|', f.get('LOCATION', '')[:80], '|', f.get('X-APPLE-STRUCTURED-LOCATION', '')[:60], flush=True)
            print('ICS', s[4:], '| à venir :', n, flush=True)
        except Exception as e:
            print('ICS', s[4:], '| ERREUR', repr(e)[:200], flush=True)
        return
    if s.startswith('ld:'):  # 1/01/2027 : événements schema.org (JSON-LD) d'une page
        import re
        try:
            st, ct, b = get(s[3:])
            for x in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', b, re.S):
                if 'Event' in x: print('LD', s[3:], '|', ' '.join(x.split())[:1500], flush=True)
            print('LD', s[3:], '| fin, scripts=', b.count('application/ld+json'), flush=True)
        except Exception as e:
            print('LD', s[3:], '| ERREUR', repr(e)[:200], flush=True)
        return
    if s.startswith('head:'):  # 1/01/2027 : en-têtes d'une adresse (droit d'affichage dans un cadre, etc.)
        try:
            with urllib.request.urlopen(urllib.request.Request(s[5:], headers=UA), timeout=15) as r:
                print('HEAD', s[5:], '|', r.status, '|', ' ; '.join(k + '=' + v[:300] for k, v in r.headers.items()), flush=True)
        except Exception as e:
            print('HEAD', s[5:], '| ERREUR', repr(e)[:200], flush=True)
        return
    if s.startswith('dump:'):  # 1/01/2027 : affiche le début de la réponse d'une adresse précise (inspection d'une piste)
        try:
            st, ct, b = get(s[5:])
            print('DUMP', s[5:], '|', st, ct, '|', ' '.join(b[:6000].split()), flush=True)
        except Exception as e:
            print('DUMP', s[5:], '| ERREUR', repr(e)[:200], flush=True)
        return
    base = s if s.startswith('http') else 'https://' + s
    res = []
    try:
        st, ct, b = get(base + '/wp-json/tribe/events/v1/events?per_page=1&start_date=' + AUJ)
        if 'json' in ct and '"events"' in b: res.append('TRIBE total=%s' % json.loads(b).get('total'))
    except Exception as e: pass
    for chemin in ('/events', '/calendar', '/events-calendar', '/whats-on', '/shows', '/upcoming-events'):
        try:
            st, ct, b = get(base + chemin + '?format=json')
            if 'json' in ct:
                j = json.loads(b); n = len(j.get('upcoming') or [])
                if n or j.get('collection'): res.append('SQUARESPACE %s upcoming=%d' % (chemin, n))
        except Exception: pass
    for chemin in ('/?ical=1', '/events/?ical=1', '/calendar.ics', '/events.ics', '/feed/calendar'):
        try:
            st, ct, b = get(base + chemin)
            if 'BEGIN:VCALENDAR' in b: res.append('ICAL %s evts=%d' % (chemin, b.count('BEGIN:VEVENT')))
        except Exception: pass
    try:
        st, ct, b = get(base + '/wp-json/')
        if 'json' in ct and '"namespaces"' in b:
            ns = [n for n in json.loads(b).get('namespaces', []) if any(w in n for w in ('event', 'tribe', 'calendar', 'mec', 'eo', 'ai1ec', 'tickets'))]
            res.append('WP ' + ','.join(ns))
            try:
                st, ct, b = get(base + '/wp-json/wp/v2/types')
                ty = [v.get('rest_base') for k, v in json.loads(b).items() if any(w in k for w in ('event', 'spectacle', 'agenda', 'show', 'concert', 'manifestation', 'evenement', 'programm', 'date'))]
                if ty: res.append('WP-TYPES ' + ','.join(t for t in ty if t))
            except Exception: pass
    except Exception: pass
    print('SONDE', s, '|', ' ; '.join(res) or 'rien', flush=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(12) as ex: list(ex.map(sonde, SITES))
