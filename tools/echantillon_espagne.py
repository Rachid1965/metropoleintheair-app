"""Échantillon ponctuel des agendas open data de Barcelone (Open Data BCN, CC BY 4.0) et Madrid (datos.madrid.es)
pour écrire le lecteur du flux (27/12/2026, accord de Christophe). Affiche la structure dans le journal, n'écrit rien."""
import json, urllib.request, collections, io, csv
UA = {'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)', 'Accept': 'application/json, */*'}
def get(u, raw=False):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300)
    b = r.read(); print('GET', u, r.status, len(b), r.headers.get('Content-Type'), r.headers.get('Last-Modified'))
    return b if raw else json.loads(b.decode('utf-8-sig'))
def show(data, n=2):
    if isinstance(data, dict):
        print('CLES', list(data.keys())[:30])
        for k in ('@graph', 'result', 'records', 'data'):
            if k in data: data = data[k]; break
    if isinstance(data, list):
        print('NB', len(data))
        for o in data[:n]: print('EX', json.dumps(o, ensure_ascii=False)[:6000])
        ks = collections.Counter(k for o in data[:500] if isinstance(o, dict) for k in o); print('CHAMPS', dict(ks))
        return data
for ds in ('agenda-diaria', 'agenda-cultural'):
    try:
        p = get('https://opendata-ajuntament.barcelona.cat/data/api/3/action/package_show?id=' + ds)['result']
        print('DATASET', ds, p.get('metadata_modified'))
        for r in p['resources']:
            print('RES', r.get('name'), r.get('format'), r.get('url'), r.get('last_modified'))
        for r in p['resources']:
            if str(r.get('format')).upper() == 'JSON':
                d = show(get(r['url']))
                if d:
                    dates = sorted(str(o.get('start_date') or o.get('dates') or '')[:10] for o in d if isinstance(o, dict))
                    print('DATES', dates[:3], dates[-3:])
                break
    except Exception as e:
        print('ECHEC', ds, e)
for u in ('https://datos.madrid.es/egob/catalogo/206974-0-agenda-eventos-culturales-100.json',
          'https://datos.madrid.es/egob/catalogo/300107-0-agenda-actividades-eventos.json'):
    try:
        show(get(u))
    except Exception as e:
        print('ECHEC', u, e)
try:
    j = get('https://datos.gob.es/apidata/catalog/dataset/l01280796-actividades-culturales-y-de-ocio-municipal-en-los-proximos-100-dias1.json')
    print('DATOSGOB', json.dumps(j, ensure_ascii=False)[:3000])
except Exception as e:
    print('ECHEC datos.gob', e)
