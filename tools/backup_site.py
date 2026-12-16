#!/usr/bin/env python3
"""Sauvegarde du site public www.metropoleintheair.com (pages HTML brutes, CSS du site, sitemap, robots)
dans le dossier passé en argument. Les injections de code et les blocs Code sont dans le HTML des pages."""
import urllib.request, re, sys, pathlib, json, time, hashlib
BASE = 'https://www.metropoleintheair.com'
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (MetropoleInTheAir sauvegarde)', 'Cache-Control': 'no-cache'}
def get(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
    return r.status, r.read()
manifest = {'date_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'fichiers': {}}
def save(name, data, url, status):
    (out / name).write_bytes(data)
    manifest['fichiers'][name] = {'url': url, 'statut': status, 'octets': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
_, sm = get(BASE + '/sitemap.xml'); save('sitemap.xml', sm, BASE + '/sitemap.xml', 200)
_, rb = get(BASE + '/robots.txt'); save('robots.txt', rb, BASE + '/robots.txt', 200)
urls = re.findall(r'<loc>(.*?)</loc>', sm.decode())
extra = ['/', '/home', '/metropoleintheair', '/roubaixintheair', '/abonnement-roubaixintheair', '/ou-dormir-a-roubaix', '/mentions-legales', '/cart']
urls = list(dict.fromkeys([u.replace('http://', 'https://') for u in urls] + [BASE + p for p in extra]))
css = set()
for u in urls:
    path = u.replace(BASE, '').strip('/') or 'accueil'
    try:
        st, data = get(u + ('&' if '?' in u else '?') + 'sauvegarde=%d' % time.time())
    except Exception as e:
        st, data = getattr(e, 'code', 0), (getattr(e, 'read', lambda: b'')() or b'')
    save('pages/' + path.replace('/', '__') + '.html' if (out / 'pages').mkdir(exist_ok=True) is None else '', data, u, st)
    css.update(re.findall(r'href="(https://[^"]+/site\.css[^"]*)"', data.decode('utf-8', 'ignore')))
for i, c in enumerate(sorted(css)):
    st, data = get(c.replace('&amp;', '&')); save('site%s.css' % ('' if i == 0 else i), data, c, st)
(out / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(manifest['fichiers']), 'fichiers sauvegardés')
