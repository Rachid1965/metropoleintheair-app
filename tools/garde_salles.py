#!/usr/bin/env python3
"""30/12/2026 : quand le site d'une salle ne répond pas (Trix, De Roma… à Anvers), ses dates déjà connues ne disparaissent plus.
Compare data/live/anvers.json à la version publiée (HEAD) : une salle passée d'au moins 3 dates à 0 garde ses dates à venir, 7 jours au plus."""
import datetime, json, pathlib, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent; F = 'data/live/anvers.json'
J = datetime.date.today()
ref = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
new = json.loads((R / F).read_text(encoding='utf-8'))
old = json.loads(subprocess.check_output(['git', 'show', f'{ref}:{F}'], cwd=R))
garde = dict(old.get('garde') or {}); out = {}
for s in sorted({e[-1] for e in old['events']}):
    av = [e for e in old['events'] if e[-1] == s and str(e[0]) >= J.isoformat()]
    if any(e[-1] == s for e in new['events']) or (len(av) < 3 and s not in garde): continue
    d = garde.get(s, J.isoformat())
    if (J - datetime.date.fromisoformat(d)).days > 7: continue
    out[s] = d; new['events'] += av
    for e in av:
        for k in ('places', 'st'):
            if e[3] in old.get(k, {}): new[k][e[3]] = old[k][e[3]]
    print(s, len(av), 'dates gardées depuis le', d)
if out:
    new['garde'] = out; new['events'].sort(key=lambda e: (str(e[0]), str(e[1])))
    (R / F).write_text(json.dumps(new, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
