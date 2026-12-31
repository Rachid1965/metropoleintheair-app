#!/usr/bin/env python3
"""NewYorkInTheAir : rendez-vous automatiques (accord de Christophe du 1/01/2027, minuit : « oui »).
Sources publiques lues 3 fois par jour par .github/workflows/newyork-auto.yml :
- Prospect Park Alliance et City Parks Foundation (module WordPress The Events Calendar) ;
- Downtown Brooklyn Partnership (flux iCal) ;
- matchs à domicile : NHL (Rangers, Islanders) et MLB (Yankees, Mets).
Sortie : data/live/_auto_nyc.json, fusionné par tools/ny_app.py avec l'édition New York du guide.
Lieux : rattachés aux lieux du guide par leur nom, sinon placés par Nominatim (cache data/live/_geo_nyc.json),
seulement dans la zone de New York et de ses environs ; sinon le rendez-vous est laissé de côté. Aucune source n'est affichée dans l'appli."""
import datetime as dt, html, json, re, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data'
UA = {'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)', 'Accept': 'application/json,text/calendar,*/*'}
TZ = ZoneInfo('America/New_York')
AUJ = dt.datetime.now(TZ).date(); FIN = AUJ + dt.timedelta(days=150)
BBOX = (40.45, 41.15, -74.35, -73.40)  # New York et ses environs (Newark, Long Island proche, Westchester)
def raw(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r: return r.read().decode('utf-8', 'replace')
def get(u): return json.loads(raw(u))
def nrm(s): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', html.unescape(s or '')).encode('ascii', 'ignore').decode().lower()).strip()
G = json.loads((D / 'guide' / 'newyork.json').read_text('utf-8'))
LIEUX = {nrm(v[0]): k for k, v in G['P'].items()}
def lieu_connu(nom):
    n = nrm(nom)
    return LIEUX.get(n) or next((k for a, k in LIEUX.items() if len(a) > 10 and len(n) > 10 and (a in n or n in a)), None)
VAGUE = {'manhattan', 'brooklyn', 'queens', 'bronx', 'the bronx', 'staten island', 'new york', 'new york city', 'nyc', 'virtual', 'online', 'tbd', 'various locations'}
GEOF = D / 'live' / '_geo_nyc.json'; GEO = json.loads(GEOF.read_text('utf-8')) if GEOF.exists() else {}
def place(q):
    r = place1(q)
    rest = q.split(', ', 1)[1] if ', ' in q else ''
    if not r and q.count(', ') >= 2 and nrm(rest.split(',')[0]) not in VAGUE and not re.match(r'^(new york|brooklyn|manhattan|queens)\b', nrm(rest)): r = place1(rest)  # sans le nom du lieu, l'adresse seule
    return r
def place1(q):
    if q in GEO: return GEO[q]
    r = None
    try:
        time.sleep(1.1)
        x = get('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=' + urllib.parse.quote(q))
        if x:
            la, lo = float(x[0]['lat']), float(x[0]['lon'])
            if BBOX[0] < la < BBOX[1] and BBOX[2] < lo < BBOX[3]: r = [round(la, 6), round(lo, 6)]
    except Exception as e:
        print('géocodage en échec', q, e); return None
    GEO[q] = r; return r
TYPES = [('sport', r'\b(vs\.?|game|match|run|race|5k|10k|marathon|yoga|fitness|bike|kayak)\b'), ('expo', r'\b(exhibit|exhibition|gallery)\b'),
         ('atel', r'\b(workshop|class|lecture|talk|tour|walk|birding|nature)\b'), ('fete', r'\b(festival|fest|market|parade|fair|celebration)\b'), ('cine', r'\b(film|movie|screening|cinema)\b')]
FAM = r'\b(kids?|family|families|children|toddlers?|puppet|storytime)\b'
NON = r'(it.s my park|\b(?:volunteer|volunteering|meeting|webinar|virtual|online|registration|application|hiring|job fair|certification|board of|closed|cancel+ed|private)\b)'
out, vus = [], set()
def ajoute(d, h, t, lieu, q, fin='', gratuit=0):
    t = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'\s+', ' ', t or ''))).strip()
    cle = (d, nrm(t))
    if not t or not lieu or nrm(lieu) in VAGUE or cle in vus or re.search(NON, t, re.I): return
    k = lieu_connu(lieu); ll = None
    if not k:
        ll = place(q or lieu)
        if not ll: return
    vus.add(cle)
    ty = next((y for y, rx in TYPES if re.search(rx, t, re.I)), 'spec')
    out.append({'d': d, 'h': h, 't': t, 'k': k, 'lieu': html.unescape(lieu), 'll': ll, 'type': ty, 'fam': 1 if re.search(FAM, t, re.I) else 0, 'fin': fin, 'g': gratuit})
# 1. Agendas WordPress (The Events Calendar)
SITES = [('https://www.prospectpark.org', 'Prospect Park', 'Brooklyn'), ('https://www.cityparksfoundation.org', '', 'New York')]
n1 = 0
for site, defaut, ville in SITES:
    try:
        u = site + '/wp-json/tribe/events/v1/events?per_page=50&start_date=%s&end_date=%s' % (AUJ.isoformat(), FIN.isoformat())
        for _ in range(15):
            J = get(u)
            for e in J.get('events', []):
                v = e.get('venue') if isinstance(e.get('venue'), dict) else {}
                lieu = v.get('venue') or defaut
                cats = ' '.join(c.get('name', '') for c in e.get('categories', []) if isinstance(c, dict))
                if 'SummerStage' in cats and nrm(lieu) == 'manhattan': lieu, v = 'Central Park SummerStage', {'address': 'Rumsey Playfield', 'city': 'Manhattan'}
                adr = ', '.join(x for x in (v.get('address'), v.get('city') or ville, v.get('state') or 'New York') if x)
                q = (html.unescape(lieu) + ', ' + adr) if v.get('address') else (html.unescape(lieu) + ', ' + ville + ', New York')
                if lieu == 'Central Park SummerStage': q = 'Central Park SummerStage, New York'
                d0, h0, d1 = e['start_date'][:10], e['start_date'][11:16], e['end_date'][:10]
                if e.get('all_day') or h0 == '00:00': h0 = ''
                cout = (e.get('cost') or '').lower()
                ajoute(d0, h0, e.get('title'), lieu, q, d1 if d1 > d0 else '', 1 if 'free' in cout else 0); n1 += 1
            u = J.get('next_rest_url')
            if not u: break
    except Exception as e:
        print('::warning::agenda non lu :', site, repr(e)[:200])
# 2. Flux iCal
ICAL = [('https://www.downtownbrooklyn.com/events/?ical=1', 'Brooklyn')]
n2 = 0
def ics_date(v):
    v = v.split(':')[-1].strip()
    if len(v) >= 15 and 'T' in v:
        x = dt.datetime.strptime(v[:15], '%Y%m%dT%H%M%S')
        if v.endswith('Z'): x = x.replace(tzinfo=dt.timezone.utc).astimezone(TZ)
        return x.date(), x.strftime('%H:%M')
    return dt.datetime.strptime(v[:8], '%Y%m%d').date(), ''
for u, ville in ICAL:
    try:
        txt = re.sub(r'\r?\n[ \t]', '', raw(u))
        for b in txt.split('BEGIN:VEVENT')[1:]:
            f = {}
            for l in b.split('\n'):
                if ':' in l:
                    k, v = l.split(':', 1); f.setdefault(k.split(';')[0].strip(), (k, v.strip()))
            if 'DTSTART' not in f or 'SUMMARY' not in f: continue
            d0, h0 = ics_date(':'.join(f['DTSTART']))
            if not (AUJ <= d0 <= FIN): continue
            loc = f.get('LOCATION', ('', ''))[1].replace('\\,', ',').replace('\\n', ', ').strip()
            if n2 < 5: print('iCal LOCATION :', repr(loc)[:120])
            parts = [x.strip() for x in loc.split(',') if x.strip()]
            if not parts: continue
            lieu = parts[0] if not re.match(r'^\d', parts[0]) else ', '.join(parts[:2])
            ajoute(d0.isoformat(), h0, f['SUMMARY'][1].replace('\\,', ','), lieu, (loc + ', New York') if loc else '', ''); n2 += 1
    except Exception as e:
        print('::warning::flux iCal non lu :', u, repr(e)[:200])
# 3. Sport : matchs à domicile
n3 = 0
for eq in ('NYR', 'NYI'):
    try:
        for g in get('https://api-web.nhle.com/v1/club-schedule-season/%s/now' % eq).get('games', []):
            if g.get('homeTeam', {}).get('abbrev') != eq or g.get('gameType') not in (2, 3): continue
            t = dt.datetime.fromisoformat(g['startTimeUTC'].replace('Z', '+00:00')).astimezone(TZ)
            if not (AUJ <= t.date() <= FIN): continue
            dom = {'NYR': 'Rangers', 'NYI': 'Islanders'}[eq]
            adv = g['awayTeam'].get('commonName', {}).get('default') or g['awayTeam'].get('abbrev')
            ven = g.get('venue', {}).get('default', '')
            ajoute(t.date().isoformat(), t.strftime('%H:%M'), 'Hockey NHL : %s – %s' % (dom, adv), ven, ven + ', New York'); n3 += 1
    except Exception as e:
        print('::warning::NHL non lu :', eq, repr(e)[:200])
for tid, dom in ((147, 'Yankees'), (121, 'Mets')):
    try:
        for an in sorted({AUJ.year, FIN.year}):
            S = get('https://statsapi.mlb.com/api/v1/schedule?sportId=1&teamId=%d&season=%d&gameType=R' % (tid, an))
            for x in (g for dd in S.get('dates', []) for g in dd.get('games', [])):
                if x['teams']['home']['team']['id'] != tid: continue
                t = dt.datetime.fromisoformat(x['gameDate'].replace('Z', '+00:00')).astimezone(TZ)
                if AUJ <= t.date() <= FIN:
                    ven = x.get('venue', {}).get('name', '')
                    ajoute(t.date().isoformat(), t.strftime('%H:%M'), 'Baseball : %s – %s' % (dom, x['teams']['away']['team']['name']), ven, ven + ', New York'); n3 += 1
    except Exception as e:
        print('::warning::MLB non lu :', dom, repr(e)[:200])
out.sort(key=lambda e: (e['d'], e['h'] or '99', e['t']))
if out or not (D / 'live' / '_auto_nyc.json').exists():
    (D / 'live' / '_auto_nyc.json').write_text(json.dumps({'maj': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M+00:00'), 'events': out}, ensure_ascii=False, indent=0) + '\n', 'utf-8')
GEOF.write_text(json.dumps(GEO, ensure_ascii=False, indent=0, sort_keys=True) + '\n', 'utf-8')
print('New York automatique :', len(out), 'rendez-vous (parcs :', n1, '; iCal :', n2, '; sport :', n3, ') ; lieux géocodés en cache :', sum(1 for v in GEO.values() if v))
