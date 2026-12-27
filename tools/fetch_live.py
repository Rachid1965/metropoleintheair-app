#!/usr/bin/env python3
"""Récupère le guide publié sur www.metropoleintheair.com/metropoleintheair et le recopie dans index.html.
Utilisé par .github/workflows/sync.yml (chaque jour, après les mises à jour des événements)."""
import urllib.request, time, sys, pathlib, subprocess, re

def souverain(t):
    """Données en France : polices et carte servies par notre serveur, plus d'appel à Google Fonts, unpkg ni jsDelivr (27/12/2026)."""
    t = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\n?', '', t)
    t = re.sub(r'https://fonts\.googleapis\.com/css2\?[^"\']*', 'https://app.metropoleintheair.com/data/fonts/fonts.css', t)
    t = t.replace('https://unpkg.com/leaflet@1.9.4/dist/', 'https://app.metropoleintheair.com/data/lib/leaflet/')
    t = re.sub(r'<script>if\(!window\.ITA_G\)document\.write\(\'<script src="https://cdn\.jsdelivr\.net[^\n]*</script>\n', '', t)
    return t
URL = 'https://www.metropoleintheair.com/metropoleintheair?sync=%d' % time.time()
START = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://'
END = '\n}\n</script>\n\n</div>\n'
ANCHOR = 'setTimeout(()=>openOB(0),500);'
req = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0 (MetropoleInTheAir app sync)', 'Cache-Control': 'no-cache'})
h = urllib.request.urlopen(req, timeout=60).read().decode('utf-8')
a = h.find(START)
if a < 0:
    a = h.find('<link href="https://app.metropoleintheair.com/data/fonts/fonts.css"')
c = h.find(ANCHOR, a); b = h.find(END, c) if c >= 0 else -1
if a < 0 or b < 0:
    sys.exit('Marqueurs introuvables dans la page : le guide a changé de structure, synchronisation annulée.')
g = h[a:b + len(END)]
for must in ('const DS=', 'const ST=', 'TRAD', 'lille', 'lyon', 'bruxelles'):
    if must not in g:
        sys.exit('Contenu suspect (%s absent), synchronisation annulée.' % must)
if len(g) < 60000 or ('guide-data.js' not in g and len(g) < 300000):
    sys.exit('Guide trop court (%d), synchronisation annulée.' % len(g))
root = pathlib.Path(__file__).resolve().parent.parent
tmp = root / '.guide_live.tmp'
tmp.write_text(souverain(g), encoding='utf-8')
subprocess.run([sys.executable, str(root / 'tools' / 'sync.py'), 'inject', str(tmp)], check=True)
tmp.unlink()

# ---------------------------------------------------------------------------
# Accueil de l'appli (accueil.html) = accueil du site : feuille de style de l'injection d'en-tête,
# script des blasons et modèles ita-home / -en / -nl / -de / -es, recopiés entre <!--HOME:START--> et <!--HOME:END-->.
def home_sync():
    url = 'https://www.metropoleintheair.com/?sync=%d' % time.time()
    rq = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (MetropoleInTheAir app sync)', 'Cache-Control': 'no-cache'})
    h = urllib.request.urlopen(rq, timeout=60).read().decode('utf-8')
    def cut(start, end, label):
        i = h.find(start)
        j = h.find(end, i + len(start)) if i >= 0 else -1
        if i < 0 or j < 0:
            sys.exit('Accueil : %s introuvable, synchronisation de l\'accueil annulée.' % label)
        return h[i:j + len(end)]
    if '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Gelasio' in h:
        css = cut('<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Gelasio', '</style>', 'feuille de style')
    else:
        css = cut('<link href="https://app.metropoleintheair.com/data/fonts/fonts.css"', '</style>', 'feuille de style')
    bl = cut('<script id="ita-blasons">', '</script>', 'script des blasons')
    tpl = [cut('<template id="%s">' % t, '</template>', 'modèle ' + t) for t in ('ita-home', 'ita-home-en', 'ita-home-nl', 'ita-home-de', 'ita-home-es')]
    for t in tpl:
        if 'class="edx"' not in t or 'form class="pick"' not in t:
            sys.exit('Accueil : modèle suspect (éditions ou formulaire absents), synchronisation de l\'accueil annulée.')
    extra = []
    if '<script id="ita-pm">' in h:
        extra.append(cut('<script id="ita-pm">', '</script>', 'fenêtre Prévenez-moi'))
    block = souverain('\n'.join([css, bl] + extra + tpl) + '\n')
    p = root / 'accueil.html'
    s = p.read_text(encoding='utf-8')
    a = s.find('<!--HOME:START-->'); b = s.find('<!--HOME:END-->')
    if a < 0 or b < 0:
        sys.exit('accueil.html : marqueurs HOME absents.')
    p.write_text(s[:a + len('<!--HOME:START-->')] + '\n' + block + s[b:], encoding='utf-8')
    print('Accueil synchronisé (%d caractères).' % len(block))

try:
    home_sync()
except (SystemExit, Exception) as e:
    print('Accueil non synchronisé :', e)  # le guide reste publié
