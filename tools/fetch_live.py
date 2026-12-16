#!/usr/bin/env python3
"""Récupère le guide publié sur www.metropoleintheair.com/metropoleintheair et le recopie dans index.html.
Utilisé par .github/workflows/sync.yml (chaque jour, après les mises à jour des événements)."""
import urllib.request, time, sys, pathlib, subprocess
URL = 'https://www.metropoleintheair.com/metropoleintheair?sync=%d' % time.time()
START = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://'
END = 'setTimeout(()=>openOB(0),500);\n\n}\n</script>\n\n</div>\n'
req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (MetropoleInTheAir app sync)', 'Cache-Control': 'no-cache'})
h = urllib.request.urlopen(req, timeout=60).read().decode('utf-8')
a = h.find(START); b = h.find(END, a)
if a < 0 or b < 0:
    sys.exit('Marqueurs introuvables dans la page : le guide a changé de structure, synchronisation annulée.')
g = h[a:b + len(END)]
for must in ('const DS=', 'const ST=', 'TRAD', 'lille', 'lyon', 'bruxelles'):
    if must not in g:
        sys.exit('Contenu suspect (%s absent), synchronisation annulée.' % must)
if len(g) < 100000:
    sys.exit('Guide trop court (%d), synchronisation annulée.' % len(g))
root = pathlib.Path(__file__).resolve().parent.parent
tmp = root / '.guide_live.tmp'
tmp.write_text(g, encoding='utf-8')
subprocess.run([sys.executable, str(root / 'tools' / 'sync.py'), 'inject', str(tmp)], check=True)
tmp.unlink()
