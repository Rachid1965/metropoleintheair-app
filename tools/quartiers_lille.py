#!/usr/bin/env python3
"""Télécharge la délimitation officielle des quartiers de Lille (+ Lomme, Hellemmes), Ville de Lille, opendata.lillemetropole.fr,
et l'écrit simplifiée dans data/geo/quartiers-lille.json (nom + polygones). Lancé à la main par l'action « Quartiers de Lille »."""
import json, urllib.request, urllib.parse
B='https://opendata.lillemetropole.fr/api/explore/v2.1/catalog/datasets'
H={'User-Agent':'metropoleintheair'}
get=lambda u:json.loads(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read())
c=get(B+'?'+urllib.parse.urlencode({'where':'search("quartiers")','limit':50,'select':'dataset_id,metas'}))
ds=[(d['dataset_id'],d['metas']['default'].get('title','')) for d in c['results']]
for x in ds:print('JEU',x)
cand=[d for d,t in ds if 'quartier' in t.lower() and 'lille' in t.lower() and 'loyer' not in t.lower()]
print('CHOIX',cand)
d=cand[0];g=get(B+'/'+d+'/exports/geojson')
out=[]
for f in g['features']:
    p=f['properties'];nom=next((p[k] for k in p if 'nom' in k.lower() and isinstance(p[k],str)),None) or next(v for v in p.values() if isinstance(v,str))
    geo=f['geometry'];polys=geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]
    out.append({'n':nom,'p':[[[round(x,5),round(y,5)] for x,y in ring[::2] or ring] for ring in [pl[0] for pl in polys]]})
    print('Q',nom,list(p.keys()))
open('data/geo/quartiers-lille.json','w').write(json.dumps({'source':'Ville de Lille, opendata.lillemetropole.fr ('+d+'), Licence Ouverte','q':out},ensure_ascii=False))
