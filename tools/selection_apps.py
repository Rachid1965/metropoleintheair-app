#!/usr/bin/env python3
"""« Où manger » / « Où dormir » des applis de ville (data/selection/<clé>.json).
1. Recopie les adresses du guide MetropoleInTheAir pour les applis listées dans data/selection/_liens_guide.json
   (semaine en cours ; la semaine préparée dans « suivante » prend le relais le lundi).
2. Contrôle la règle : toute appli de data/affiliees.json doit avoir des restaurants et des hébergements ; sinon, avertissement.
Lancé 3 fois par jour par .github/workflows/live.yml. À la main : python3 tools/selection_apps.py"""
import datetime as dt, json, os
from pathlib import Path
from zoneinfo import ZoneInfo
D=Path(__file__).resolve().parent.parent/'data';S=D/'selection'
auj=os.environ.get('JOUR') or dt.datetime.now(ZoneInfo('Europe/Paris')).date().isoformat()
lire=lambda f:json.loads(f.read_text('utf-8'))
R,H,L=lire(D/'guide'/'_restos_semaine.json'),lire(D/'guide'/'_hotels.json'),lire(S/'_liens_guide.json')
FICHIER={'cornouaille':'quimper'}  # la clé de l'appli (config.js) diffère de celle du registre
def zones(C,Q):
    Z=[]
    for k,titre,commune in Q:
        l=[]
        for x in C.get(k,[]):
            d={'n':x[0],'a':x[1] if commune.lower() in x[1].lower() else x[1]+', '+commune,'d':dict(zip(('fr','en','nl','de','es'),x[2:7])),'lat':x[7],'lon':x[8]}
            if len(x)>9 and x[9]:d['site']=x[9]
            l.append(d)
        if l:Z.append([titre,l])
    return Z
for cle,c in L.items():
    if cle.startswith('_'):continue
    e=c['edition'];r=R[e];s=r.get('suivante')
    if s and s['du']<=auj:r=s
    Q=c['zones']
    if Q=='toutes':Q=[[k,v[0],v[0]] for k,v in lire(D/'guide'/(e+'.json'))['C'].items()]
    j={'source':'guide '+e,'manger':{'du':r['du'],'au':r['au'],'Z':zones(r['C'],Q)},'dormir':{'mois':H[e]['mois'],'Z':zones(H[e]['C'],Q)}}
    for k,P in c.get('en_plus',{}).items():  # déjà dans le guide : gardées une seule fois, à la place prévue ici
        noms={x['n'] for _,l in P for x in l}
        for z in j[k]['Z']:z[1][:]=[x for x in z[1] if x['n'] not in noms]
    for k,P in c.get('en_plus',{}).items():  # adresses propres à l'appli, en plus de celles du guide
        for titre,l in P:
            z=next((z for z in j[k]['Z'] if z[0]==titre),None)
            if z is None:z=[titre,[]];j[k]['Z'].insert(1,z)
            z[1].extend(x for x in l if x['n'] not in {y['n'] for y in z[1]})
    for k in('manger','dormir'):  # étiquette propre à l'appli (g = guide, c = coup de cœur)
        for z in j[k]['Z']:
            for x in z[1]:
                if x['n'] in c.get('etiquettes',{}):x['lab']=c['etiquettes'][x['n']]
    assert j['manger']['Z'] or j['dormir']['Z'],cle+' : aucune adresse, fichier conservé'
    (S/(cle+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=1),'utf-8')
    print(cle,[sum(len(z[1]) for z in j[k]['Z']) for k in('manger','dormir')],r['du'])
for a in lire(D/'affiliees.json')['applis']:
    f=S/(FICHIER.get(a['cle'],a['cle'])+'.json');j=lire(f) if f.exists() else {}
    m=[n for k,n in(('manger','Où manger'),('dormir','Où dormir')) if not (j.get(k) or {}).get('Z')]
    if m:print('::warning::%s : rubrique(s) vide(s) : %s'%(a['nom'],', '.join(m)))
    elif (dt.date.fromisoformat(auj)-dt.date.fromisoformat(j['manger']['au'])).days>35:print('::warning::%s : restaurants non revus depuis le %s'%(a['nom'],j['manger']['au']))
