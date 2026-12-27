import json, urllib.parse, urllib.request
UA='MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'
def sp(q):
    u='https://stad.gent/sparql?format=json&query='+urllib.parse.quote(q)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA,'Accept':'application/sparql-results+json'}),timeout=120))['results']['bindings']
G='<http://stad.gent/tourism/events/>'
P='PREFIX s: <http://schema.org/> '
print('PRED Event', [(b['p']['value'],b['n']['value']) for b in sp(P+'SELECT ?p (COUNT(*) AS ?n) WHERE { GRAPH %s { ?e a s:Event ; ?p ?o } } GROUP BY ?p'%G)])
print('PRED objets', [(b['q']['value'],b['t']['value'] if 't' in b else '',b['p']['value'],b['n']['value']) for b in sp(P+'SELECT ?q ?t ?p (COUNT(*) AS ?n) WHERE { GRAPH %s { ?e a s:Event ; ?q ?x . ?x ?p ?o . OPTIONAL { ?x a ?t } } } GROUP BY ?q ?t ?p'%G)])
e=sp(P+'SELECT ?e WHERE { GRAPH %s { ?e a s:Event ; s:name ?n . FILTER(CONTAINS(LCASE(STR(?n)),"vuurwerk")) } } LIMIT 1'%G)
print('VUURWERK', e)
if e:
    E=e[0]['e']['value']
    for b in sp('SELECT ?p ?o ?p2 ?o2 WHERE { GRAPH %s { <%s> ?p ?o . OPTIONAL { ?o ?p2 ?o2 } } } LIMIT 400'%(G,E)):
        print('  ', b['p']['value'].split('/')[-1], str(b['o']['value'])[:150], b.get('p2',{}).get('value','').split('/')[-1], str(b.get('o2',{}).get('value',''))[:150])
print('GRAPH events/', [(b['t']['value'],b['n']['value']) for b in sp('SELECT ?t (COUNT(?s) AS ?n) WHERE { GRAPH <http://stad.gent/events/> { ?s a ?t } } GROUP BY ?t')])
