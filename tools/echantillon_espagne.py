"""Échantillon ponctuel (27/12/2026) : agenda culturel open data de la Generalitat de Catalunya (portail Socrata
analisi.transparenciacatalunya.cat) pour Barcelone, puisque Open Data BCN refuse les téléchargements (403) aux robots GitHub."""
import json, urllib.request, urllib.error, urllib.parse, collections
UA = {'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'}
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=200); b = r.read()
        print('GET', u, r.status, len(b)); return json.loads(b)
    except Exception as e:
        print('ECHEC', u, e); return None
c = get('https://api.us.socrata.com/api/catalog/v1?domains=analisi.transparenciacatalunya.cat&q=agenda%20cultural&limit=10')
for r in (c or {}).get('results', []):
    x = r['resource']; print('DS', x['id'], x['name'], x.get('updatedAt'), x.get('columns_field_name'))
ids = [r['resource']['id'] for r in (c or {}).get('results', [])][:3] or ['rhpv-yr4f']
for i in ids:
    d = get('https://analisi.transparenciacatalunya.cat/resource/%s.json?%s' % (i, urllib.parse.urlencode({'$limit': 3})))
    for o in (d or [])[:2]: print('EX', i, json.dumps(o, ensure_ascii=False)[:3000])
    n = get('https://analisi.transparenciacatalunya.cat/resource/%s.json?%s' % (i, urllib.parse.urlencode({'$select': 'count(*)'})))
    print('COUNT', i, n)
