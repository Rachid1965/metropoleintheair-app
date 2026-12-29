#!/usr/bin/env python3
"""Télécharge la délimitation officielle des quartiers de Lille (+ Lomme, Hellemmes), Ville de Lille, opendata.lillemetropole.fr,
et l'écrit simplifiée dans data/geo/quartiers-lille.json (nom + polygones). Lancé à la main par l'action « Quartiers de Lille »."""
import json, urllib.request, urllib.parse
G='https://data.lillemetropole.fr/geoserver/ogc/features/v1/collections'
H={'User-Agent':'metropoleintheair','Accept':'application/json'}
def get(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
    try:return json.loads(r)
    except Exception:print('PAS JSON',u,r[:300]);raise
c=get(G+'?f=application/json')
ids=[(x['id'],x.get('title','')) for x in c['collections']]
q=[x for x in ids if 'quartier' in (x[0]+x[1]).lower()]
for x in q:print('JEU',x)
cand=[i for i,t in q if 'lille' in (i+t).lower() and 'loyer' not in (i+t).lower() and 'villeneuve' not in (i+t).lower()]
print('CHOIX',cand)
d=cand[0];g=get(G+'/'+d+'/items?f=application/json&limit=200')
out=[]
for f in g['features']:
    p=f['properties'];nom=p.get('quartier') or next((p[k] for k in p if 'nom' in k.lower() and isinstance(p[k],str)),None) or next(v for v in p.values() if isinstance(v,str))
    geo=f['geometry'];polys=geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]
    out.append({'n':nom,'p':[[[round(x,5),round(y,5)] for x,y in ring[::2] or ring] for ring in [pl[0] for pl in polys]]})
    print('Q',nom,list(p.keys()))
import os;os.makedirs('data/geo',exist_ok=True)
open('data/geo/quartiers-lille.json','w').write(json.dumps({'source':'Ville de Lille, opendata.lillemetropole.fr ('+d+'), Licence Ouverte','q':out},ensure_ascii=False))
