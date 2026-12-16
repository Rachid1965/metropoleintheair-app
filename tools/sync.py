#!/usr/bin/env python3
"""Synchronise le guide de l'application avec le bloc Code Squarespace (page /metropoleintheair).

  python3 tools/sync.py extract FICHIER     -> écrit le guide actuel (entre les marqueurs) dans FICHIER
  python3 tools/sync.py inject FICHIER      -> remplace le guide de index.html par le contenu de FICHIER
  python3 tools/sync.py sha FICHIER         -> empreinte du <script> principal (à comparer avec le site en ligne)

Synchronisation automatique : .github/workflows/sync.yml (tools/fetch_live.py) recopie chaque jour
le guide publié sur le site dans index.html.

Le contenu entre <!--GUIDE:START--> et <!--GUIDE:END--> doit rester STRICTEMENT identique au bloc Code
de www.metropoleintheair.com/metropoleintheair (aucune adaptation : les liens internes sont gérés au runtime).
"""
import sys, re, hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
IDX = ROOT / 'index.html'
A, B = '<!--GUIDE:START-->\n', '\n<!--GUIDE:END-->'

def parts():
    s = IDX.read_text(encoding='utf-8')
    i, j = s.index(A) + len(A), s.index(B)
    return s, i, j

cmd, f = sys.argv[1], pathlib.Path(sys.argv[2])
if cmd == 'extract':
    s, i, j = parts(); f.write_text(s[i:j], encoding='utf-8'); print('ok', j - i)
elif cmd == 'inject':
    g = f.read_text(encoding='utf-8')
    assert '<script>' in g and 'const DS=' in g, 'contenu inattendu'
    s, i, j = parts(); IDX.write_text(s[:i] + g + s[j:], encoding='utf-8'); print('ok', len(g))
elif cmd == 'sha':
    g = f.read_text(encoding='utf-8')
    t = max(re.findall(r'<script>(.*?)</script>', g, re.S), key=len)
    print(hashlib.sha256(t.encode('utf-8')).hexdigest()[:12])
