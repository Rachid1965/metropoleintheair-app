#!/usr/bin/env python3
"""Sauvegarde du site public www.metropoleintheair.com (pages HTML brutes, CSS du site, sitemap, robots)
dans le dossier passé en argument. Les injections de code et les blocs Code sont dans le HTML des pages."""
import urllib.request, re, sys, pathlib, json, time, hashlib
BASE = sys.argv[2] if len(sys.argv) > 2 else 'https://www.metropoleintheair.com'
IMG = len(sys.argv) > 3 and sys.argv[3] == 'images'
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
extra = ['/', '/metropoleintheair', '/roubaixintheair', '/abonnement-roubaixintheair', '/ou-dormir-a-roubaix', '/mentions-legales'] if 'metropoleintheair' in BASE else ['/']
urls = list(dict.fromkeys([u.replace('http://', 'https://') for u in urls] + [BASE + p for p in extra]))
css = set(); imgs = set()
for u in urls:
    path = u.replace(BASE, '').strip('/') or 'accueil'
    try:
        st, data = get(u + ('&' if '?' in u else '?') + 'sauvegarde=%d' % time.time())
    except Exception as e:
        st, data = getattr(e, 'code', 0), (getattr(e, 'read', lambda: b'')() or b'')
    (out / 'pages').mkdir(exist_ok=True)
    save('pages/' + path.replace('/', '__') + '.html', data, u, st)
    txt = data.decode('utf-8', 'ignore')
    css.update(re.findall(r'href="(https://[^"]+/site\.css[^"]*)"', txt))
    imgs.update(re.findall(r'(https://images\.squarespace-cdn\.com/content/[^"\'\s?)]+\.(?:jpe?g|png|webp|gif))', txt, re.I))
for i, c in enumerate(sorted(css)):
    st, data = get(c.replace('&amp;', '&')); save('site%s.css' % ('' if i == 0 else i), data, c, st)
if IMG:
    (out / 'images').mkdir(exist_ok=True)
    for u in sorted(imgs):
        n = re.sub(r'[^A-Za-z0-9._-]', '_', u.split('/')[-1])[-80:]
        h = hashlib.sha1(u.encode()).hexdigest()[:6]
        try:
            st, data = get(u + '?format=1500w'); save('images/%s_%s' % (h, n), data, u, st)
        except Exception as e:
            print('image ignorée', u, e)
(out / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(manifest['fichiers']), 'fichiers sauvegardés')
