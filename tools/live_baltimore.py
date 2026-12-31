#!/usr/bin/env python3
"""BaltimoreInTheAir : rendez-vous automatiques (demande de Christophe du 31/12/2026, « on y va »).
Deux sources publiques lues plusieurs fois par jour par .github/workflows/baltimore.yml :
- l'agenda de l'office du tourisme (fichier de données de sa page Events) ;
- le calendrier officiel des Orioles (MLB Stats API), matchs à Camden Yards.
Sortie : data/live/_auto_baltimore.json, fusionné par tools/ny_app.py avec l'édition Baltimore du guide.
Lieux : rattachés aux lieux du guide par leur nom, sinon placés par Nominatim (cache data/live/_geo_baltimore.json),
seulement s'ils tombent dans la ville de Baltimore ; sinon le rendez-vous est laissé de côté. Aucune source n'est affichée dans l'appli."""
import datetime as dt, html, json, re, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data'
UA = {'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)', 'Accept': 'application/json'}
TZ = ZoneInfo('America/New_York')
AUJ = dt.datetime.now(TZ).date(); FIN = AUJ + dt.timedelta(days=90)
BBOX = (39.19, 39.38, -76.72, -76.52)  # la ville de Baltimore
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r: return json.loads(r.read().decode('utf-8', 'replace'))
def nrm(s): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', html.unescape(s or '')).encode('ascii', 'ignore').decode().lower()).replace(' baltimore', '').strip()
G = json.loads((D / 'guide' / 'baltimore.json').read_text('utf-8'))
LIEUX = {nrm(v[0]): k for k, v in G['P'].items()}
ALIAS = {'oriole park at camden yards': 'bm_camden', 'keystone korner': 'bm_keystone', 'joseph meyerhoff symphony hall': 'bm_meyerhoff', 'meyerhoff symphony hall': 'bm_meyerhoff',
         'the hippodrome theatre': 'bm_hippodrome', 'hippodrome theatre at the france merrick performing arts center': 'bm_hippodrome', 'the lyric': 'bm_lyric', 'lyric baltimore': 'bm_lyric',
         'everyman theatre': 'bm_everyman', 'rams head live': 'bm_ramshead', 'national aquarium': 'bm_aquarium', 'baltimore museum of art': 'bm_bma', 'the walters art museum': 'bm_walters'}
def lieu_connu(nom):
    n = nrm(nom)
    return LIEUX.get(n) or ALIAS.get(n) or next((k for a, k in LIEUX.items() if len(a) > 8 and (a in n or n in a)), None)
GEOF = D / 'live' / '_geo_baltimore.json'; GEO = json.loads(GEOF.read_text('utf-8')) if GEOF.exists() else {}
def place(nom):
    if nom in GEO: return GEO[nom]
    r = None
    try:
        time.sleep(1.1)
        x = get('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=' + urllib.parse.quote(html.unescape(nom) + ', Baltimore, Maryland'))
        if x:
            la, lo = float(x[0]['lat']), float(x[0]['lon'])
            if BBOX[0] < la < BBOX[1] and BBOX[2] < lo < BBOX[3]: r = [round(la, 6), round(lo, 6)]
    except Exception as e:
        print('géocodage en échec', nom, e); return None
    GEO[nom] = r; return r
def heure(s):
    m = re.match(r'(\d{1,2}):(\d\d)\s*([ap])m', (s or '').strip().lower())
    if not m: return ''
    h = int(m[1]) % 12 + (12 if m[3] == 'p' else 0); return '%02d:%s' % (h, m[2])
TYPES = [('sport', r'\b(vs\.?|game|match|run|race|5k|10k|marathon|orioles|ravens|blast|wrestling|basketball)\b'), ('expo', r'\b(exhibit|exhibition|gallery)\b'),
         ('atel', r'\b(workshop|class|lecture|talk|tour|walk)\b'), ('fete', r'\b(festival|fest|market|parade|fair|celebration)\b'), ('cine', r'\b(film|movie|screening|cinema)\b')]
FAM = r'\b(kids?|family|children|sesame|disney|puppet|storytime)\b'
NON = r'\b(brunch|buffet|happy hour|dinner|bottomless|speed dating|networking|job fair|hiring|certification|application|info session|webinar|virtual|online|support group|meeting|office hours|working sessions?|registration)\b'
out, vus = [], set()
def ajoute(d, h, t, lieu, fin=''):
    t = html.unescape(re.sub(r'\s+', ' ', t)).strip()
    cle = (d, nrm(t))
    if not t or cle in vus or re.search(NON, t, re.I): return
    k = lieu_connu(lieu); ll = None
    if not k:
        ll = place(lieu)
        if not ll: return
    vus.add(cle)
    ty = next((y for y, rx in TYPES if re.search(rx, t, re.I)), 'spec')
    out.append({'d': d, 'h': h, 't': t, 'k': k, 'lieu': html.unescape(lieu), 'll': ll, 'type': ty, 'fam': 1 if re.search(FAM, t, re.I) else 0, 'fin': fin})
# 1. Office du tourisme
n1 = 0
try:
    J = get('https://baltimore.org/wp-json/events/calendar-data/0/0')
    EV = next(o for o in J if isinstance(o, dict) and o and isinstance(next(iter(o.values())), dict) and 'title' in next(iter(o.values())))
    IDX = {}
    for o in J:
        for y, ms in o.items():
            if not y.isdigit() or len(y) != 4 or not isinstance(ms, dict) or 'title' in ms: continue
            for m, ds in ms.items():
                if not isinstance(ds, dict): continue
                for j, l in ds.items():
                    if not isinstance(l, list): continue
                    try: jour = dt.date(int(y), int(m), int(j))
                    except Exception: continue
                    if AUJ <= jour <= FIN:
                        for x in l:
                            if isinstance(x, dict) and x.get('ongoing') != 'true': IDX.setdefault(str(x.get('id')), []).append(jour)
    for i, jours in IDX.items():
        e = EV.get(i)
        if not e or not e.get('location') or e.get('isOngoing') == 'true': continue
        jours = sorted(set(jours)); h = heure(e.get('starttime'))
        if len(jours) > 4 and (jours[-1] - jours[0]).days < 3 * len(jours):  # série : une seule ligne avec la date de fin
            ajoute(jours[0].isoformat(), h, e['title'], e['location'], jours[-1].isoformat())
        else:
            for x in jours[:8]: ajoute(x.isoformat(), h, e['title'], e['location'])
        n1 += 1
except Exception as e:
    print('::warning::agenda de l\'office du tourisme non lu :', repr(e)[:200])
# 1 bis. Agendas des lieux (module WordPress « The Events Calendar », interface publique /wp-json/tribe/events/v1/events)
SALLES = [('https://creativealliance.org', 'Creative Alliance'), ('https://thewalters.org', 'The Walters Art Museum'), ('https://cylburn.org', 'Cylburn Arboretum'),
          ('https://www.baltimoreclayworks.org', 'Baltimore Clayworks'), ('https://jewishmuseummd.org', 'Jewish Museum of Maryland'), ('https://www.lewismuseum.org', 'Reginald F. Lewis Museum'),
          ('https://www.godowntownbaltimore.com', 'Downtown Baltimore')]
n3 = 0
for site, lieu in SALLES:
    try:
        u = site + '/wp-json/tribe/events/v1/events?per_page=50&start_date=%s&end_date=%s' % (AUJ.isoformat(), FIN.isoformat())
        for _ in range(10):
            J = get(u)
            for e in J.get('events', []):
                d0, h0 = e['start_date'][:10], e['start_date'][11:16]; d1 = e['end_date'][:10]
                if e.get('all_day'): h0 = ''
                ajoute(d0, '' if h0 == '00:00' else h0, e.get('title', ''), lieu, d1 if d1 > d0 else ''); n3 += 1
            u = J.get('next_rest_url')
            if not u: break
    except Exception as e:
        print('::warning::agenda non lu :', site, repr(e)[:200])
# 2. Orioles à Camden Yards
n2 = 0
try:
    for an in sorted({AUJ.year, FIN.year}):
        S = get('https://statsapi.mlb.com/api/v1/schedule?sportId=1&teamId=110&season=%d&gameType=R' % an)
        for x in (g for dd in S.get('dates', []) for g in dd.get('games', [])):
            if 'Camden' not in x.get('venue', {}).get('name', ''): continue
            t = dt.datetime.fromisoformat(x['gameDate'].replace('Z', '+00:00')).astimezone(TZ)
            if AUJ <= t.date() <= FIN:
                ajoute(t.date().isoformat(), t.strftime('%H:%M'), 'Baseball : Orioles – ' + x['teams']['away']['team']['name'], 'Oriole Park at Camden Yards'); n2 += 1
except Exception as e:
    print('::warning::calendrier des Orioles non lu :', repr(e)[:200])
out.sort(key=lambda e: (e['d'], e['h'] or '99', e['t']))
if out or not (D / 'live' / '_auto_baltimore.json').exists():
    (D / 'live' / '_auto_baltimore.json').write_text(json.dumps({'maj': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M+00:00'), 'events': out}, ensure_ascii=False, indent=0) + '\n', 'utf-8')
GEOF.write_text(json.dumps(GEO, ensure_ascii=False, indent=0, sort_keys=True) + '\n', 'utf-8')
print('Baltimore automatique :', len(out), 'rendez-vous (office du tourisme :', n1, 'fiches ; lieux :', n3, '; Orioles :', n2, 'matchs)', '; lieux géocodés en cache :', sum(1 for v in GEO.values() if v))
