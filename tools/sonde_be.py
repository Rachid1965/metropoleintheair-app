"""Sonde ponctuelle (27/12/2026) : sources open data et agendas des salles de Gand et d'Anvers, pour écrire le lecteur du flux.
Lit robots.txt avant chaque site et n'ouvre pas une page qu'il interdit."""
import json, re, sys, urllib.request, urllib.robotparser, urllib.parse
UA = 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'
def get(u, n=400000):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA, 'Accept': '*/*'}), timeout=60)
    return r.status, r.headers.get('content-type', ''), r.read(n).decode('utf-8', 'replace')
RB = {}
def allowed(u):
    p = urllib.parse.urlparse(u); base = p.scheme + '://' + p.netloc
    if base not in RB:
        rp = urllib.robotparser.RobotFileParser()
        try:
            s, ct, t = get(base + '/robots.txt', 100000); rp.parse(t.splitlines())
        except Exception as e:  # noqa
            print('  robots', base, e); rp.parse([])
        RB[base] = rp
    return RB[base].can_fetch(UA, u) and RB[base].can_fetch('*', u)
def probe(u, show=1500):
    print('\n###', u)
    if not allowed(u):
        print('  INTERDIT par robots.txt'); return
    try:
        s, ct, t = get(u)
    except Exception as e:  # noqa
        print('  ERREUR', e); return
    print('  ', s, ct, len(t))
    ld = re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', t, re.S)
    ev = len(re.findall(r'"@type"\s*:\s*"(?:\w*Event)"', t))
    ics = sorted(set(re.findall(r'href="([^"]+(?:\.ics|ical|webcal|/feed|rss)[^"]*)"', t, re.I)))[:8]
    print('   JSON-LD blocs', len(ld), 'Event', ev, 'ical/rss', ics)
    for b in ld[:2]:
        print("   LD:", re.sub(r"\s+", " ", b)[:2500])
    if 'json' in ct or not ld:
        print('   TXT:', re.sub(r'\s+', ' ', t)[:show])
def robots(base):
    print('\n### ROBOTS', base)
    try:
        s, ct, t = get(base + '/robots.txt', 20000); print(t[:1500])
    except Exception as e:  # noqa
        print('  ', e)
def links(u, pat):
    print('\n### LIENS', u, pat)
    if not allowed(u):
        print('  INTERDIT'); return
    try:
        s, ct, t = get(u)
    except Exception as e:  # noqa
        print('  ERREUR', e); return
    print('  ', sorted(set(re.findall(pat, t)))[:40])
U = sys.argv[1:] or open('tools/sonde_be.txt').read().split()
for u in U:
    if u.startswith('R:'): robots(u[2:])
    elif u.startswith('L:'):
        a, p = u[2:].split('|', 1); links(a, p)
    else: probe(u)
