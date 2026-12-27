"""Échantillon des jeux open data de l'Office de tourisme Nice Côte d'Azur (27/12/2026), pour écrire le lecteur."""
import json, urllib.request, os
UA = {'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)', 'Accept': 'application/json'}
def get(u, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120).read()
    return r if raw else json.loads(r)
out = {}
for name, ds, rid in [('evenements', 'liste-des-evenements-publics-recenses-par-l-office-du-tourisme-metropolitain-nice-cote-d-azur', '4d57cbed-521f-44be-a2e4-da313cddd089'),
                      ('sorties', 'liste-des-sorties-proposees-a-nice', '9a2fbea5-d2ae-4dd9-9197-3a12d89f58af')]:
    o = {'urls': []}
    for u in ['https://opendata.nicecotedazur.org/data/api/3/action/package_show?id=' + ds]:
        try:
            p = get(u)['result']; o['ckan'] = {'modified': p.get('metadata_modified'), 'resources': [(r.get('id'), r.get('format'), r.get('url'), r.get('last_modified')) for r in p.get('resources', [])]}
            o['urls'] += [r.get('url') for r in p.get('resources', []) if r.get('url')]
        except Exception as e:
            o['ckan_err'] = str(e)
    o['urls'] += ['https://www.data.gouv.fr/api/1/datasets/r/' + rid]
    for u in o['urls']:
        try:
            b = get(u, raw=True); d = json.loads(b.decode('utf-8-sig'))
            o['source'] = u; o['octets'] = len(b)
            def walk(x, depth=0):
                if isinstance(x, dict) and depth < 4:
                    for k, v in x.items():
                        if isinstance(v, list) and len(v) > 5: return k, v
                        r = walk(v, depth + 1)
                        if r: return r
                return None
            lst = d if isinstance(d, list) else (walk(d) or (None, [d]))[1]
            o['racine'] = list(d.keys())[:20] if isinstance(d, dict) else 'liste'
            o['numFound'] = d.get('numFound') if isinstance(d, dict) else None
            o['nombre'] = len(lst); o['exemples'] = lst[:3]
            def pick(x):
                ou = x.get('ouverture') or {}; loc = (x.get('localisation') or {}); ad = loc.get('adresse') or {}
                return {'id': x.get('id'), 'type': x.get('type'), 'nom': (x.get('nom') or {}).get('libelleFr'),
                        'commune': (ad.get('commune') or {}).get('nom'), 'geo': ((loc.get('geolocalisation') or {}).get('geoJson') or {}).get('coordinates'),
                        'periodes': [(pp.get('dateDebut'), pp.get('dateFin'), pp.get('horaireOuverture'), pp.get('type')) for pp in ou.get('periodesOuvertures', [])][:6],
                        'gratuit': (x.get('descriptionTarif') or {}).get('indicationTarif'),
                        'categ': [c.get('libelleFr') for c in ((x.get('informationsFeteEtManifestation') or {}).get('categories') or [])]}
            o['tous'] = [pick(x) for x in lst]
            break
        except Exception as e:
            o.setdefault('erreurs', []).append(f'{u}: {e}')
    out[name] = o
os.makedirs('data/_echantillons', exist_ok=True)
json.dump(out, open('data/_echantillons/nice_otm.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: {kk: v.get(kk) for kk in ('source', 'octets', 'nombre', 'erreurs', 'ckan_err')} for k, v in out.items()}, ensure_ascii=False, indent=1))
