#!/usr/bin/env python3
"""LondonInTheAir : rendez-vous automatiques (1/01/2027, tâche planifiée de recherche des sources automatiques demandée par Christophe).
Source publique lue par .github/workflows/newyork-auto.yml (3 fois par jour) :
- Scala (King's Cross) : flux iCal de la salle (module WordPress Events Manager), lieu du guide « p_scala ».
Sortie : data/live/_auto_london.json, fusionné par tools/ny_app.py avec l'édition Londres du guide (sans doublon même jour et même lieu).
Aucune source n'est affichée dans l'appli."""
import datetime as dt, html, json, re, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo
D = Path(__file__).resolve().parent.parent / 'data'
UA = {'User-Agent': 'MetropoleInTheAir (contact@metropoleintheair.com)', 'Accept': 'text/calendar,*/*'}
TZ = ZoneInfo('Europe/London')
AUJ = dt.datetime.now(TZ).date(); FIN = AUJ + dt.timedelta(days=150)
NON = r'\b(cancel+ed|postponed|private hire|closed)\b'
FAM = r'\b(kids?|family|families|children)\b'
SALLES = [('https://www.scalalondon.co.uk/?ical=1', 'p_scala', r'\s+at Scala\b.*$')]
out, vus = [], set()
for url, k, coupe in SALLES:
    n = 0
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            txt = re.sub(r'\r?\n[ \t]', '', r.read().decode('utf-8', 'replace'))
        for b in txt.split('BEGIN:VEVENT')[1:]:
            f = {}
            for l in b.splitlines():
                if ':' in l:
                    a, v = l.split(':', 1); f.setdefault(a.split(';')[0].strip(), v.strip())
            v = f.get('DTSTART', '')
            if not re.match(r'\d{8}', v): continue
            d = dt.date(int(v[:4]), int(v[4:6]), int(v[6:8]))
            h = (v[9:11] + ':' + v[11:13]) if 'T' in v and not v.endswith('Z') else ''
            if v.endswith('Z'):
                t0 = dt.datetime.strptime(v[:15], '%Y%m%dT%H%M%S').replace(tzinfo=dt.timezone.utc).astimezone(TZ); d, h = t0.date(), t0.strftime('%H:%M')
            if not (AUJ <= d <= FIN): continue
            t = html.unescape(re.sub(coupe, '', f.get('SUMMARY', '').replace('\\,', ',').replace('\\;', ';'))).strip()
            if not t or re.search(NON, t, re.I) or (d.isoformat(), t.lower()) in vus: continue
            vus.add((d.isoformat(), t.lower()))
            ty = 'fete' if re.search(r'club', f.get('CATEGORIES', ''), re.I) else 'spec'
            out.append({'d': d.isoformat(), 'h': '' if h == '00:00' else h, 't': t, 'k': k, 'lieu': '', 'll': None, 'type': ty,
                        'fam': 1 if re.search(FAM, t, re.I) else 0, 'fin': '', 'g': 0})
            n += 1
    except Exception as e:  # noqa: BLE001
        print('::warning::flux non lu :', url, repr(e)[:200])
    print('  ', k, ':', n, 'rendez-vous')
out.sort(key=lambda e: (e['d'], e['h'] or '99', e['t']))
af = D / 'live' / '_auto_london.json'
if out or not af.exists():
    af.write_text(json.dumps({'maj': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M+00:00'), 'events': out}, ensure_ascii=False, indent=0) + '\n', 'utf-8')
print('Londres automatique :', len(out), 'rendez-vous')
