"""Échantillon ponctuel de l'agenda open data de Barcelone (Open Data BCN, CC BY 4.0), 2e essai :
téléchargement direct, puis API officielle CKAN « datastore_search ». Affiche la structure dans le journal, n'écrit rien."""
import json, urllib.request, urllib.error, collections
UA = 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'
B = 'https://opendata-ajuntament.barcelona.cat/data'
def get(u, hdr):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=hdr), timeout=300)
        b = r.read(); print('GET', u, r.status, len(b), r.headers.get('Content-Type'), r.headers.get('Last-Modified')); return b
    except urllib.error.HTTPError as e:
        print('ECHEC', u, e.code, dict(e.headers).get('Server'), e.read()[:300]); return None
def show(b):
    d = json.loads(b.decode('utf-8-sig'))
    if isinstance(d, dict) and 'result' in d:
        r = d['result']; print('TOTAL', r.get('total')); print('FIELDS', [f.get('id') for f in r.get('fields', [])]); d = r.get('records', [])
    print('NB', len(d))
    for o in d[:3]: print('EX', json.dumps(o, ensure_ascii=False)[:5000])
    print('CHAMPS', dict(collections.Counter(k for o in d[:500] for k in o)))
for rid in ('da9e71de-0f8e-417d-928a-56380bfd0231', '59b9c807-f6c1-4c10-ac51-1ace65485079', 'ffa6d773-7998-4e0f-8e98-c80abce7126f', '877ccf66-9106-4ae2-be51-95a9f6469e4c'):
    b = get(B + '/api/action/datastore_search?limit=5&resource_id=' + rid, {'User-Agent': UA})
    if b: show(b)
b = get(B + '/dataset/a25e60cd-3083-4252-9fce-81f733871cb1/resource/da9e71de-0f8e-417d-928a-56380bfd0231/download', {'User-Agent': UA})
if b: show(b)
b = get(B + '/dataset/a25e60cd-3083-4252-9fce-81f733871cb1/resource/877ccf66-9106-4ae2-be51-95a9f6469e4c/download', {'User-Agent': UA})
if b: print('CSV', b[:3000].decode('utf-8', 'replace'))
