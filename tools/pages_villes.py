"""Pages de ville lisibles par Google : Gand et Anvers, FR / NL / EN + sitemap. Sortie : racine du dépôt (ou dossier donné en argument). Refait par l'action « Rendez-vous automatiques » ; la partie du 31/12 disparaît seule le 1er janvier."""
import json,re,html,sys,os,datetime
from zoneinfo import ZoneInfo
HUB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=sys.argv[1] if len(sys.argv)>1 else HUB;BASE='https://app.metropoleintheair.com/'
J=datetime.datetime.now(ZoneInfo('Europe/Paris')).date().isoformat();e=html.escape
S={'gand':{'fr':'gand','nl':'gent','en':'ghent'},'anvers':{'fr':'anvers','nl':'antwerpen','en':'antwerp'}}
N={'gand':{'fr':'Gand','nl':'Gent','en':'Ghent'},'anvers':{'fr':'Anvers','nl':'Antwerpen','en':'Antwerp'}}
A={'gand':{'fr':'à Gand','nl':'in Gent','en':'in Ghent'},'anvers':{'fr':'à Anvers','nl':'in Antwerpen','en':'in Antwerp'}}
JR={'fr':['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'],'nl':['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'],'en':['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']}
MO={'fr':['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],'nl':['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],'en':['January','February','March','April','May','June','July','August','September','October','November','December']}
T={'fr':dict(ti='Que faire {a} ? Agenda des sorties et soirées du 31 décembre',de='{n} sorties {a} pour le 31 décembre, feu d’artifice, clubs, concerts, expositions et prochains rendez-vous. Guide gratuit, sans inscription.',h='Que faire {a} ?',i='Concerts, clubs, spectacles, expositions : {t} rendez-vous à venir {a}, réunis dans un guide gratuit, sans inscription, en 5 langues.',r='Que faire {a} le 31 décembre ?',rs='{n} sorties, avec l’heure, le lieu et le lien de l’événement.',p='Prochains rendez-vous {a}',b='Ouvrir le guide {d}',bn='Voir la nuit {a}',f='Prix et horaires donnés par les organisateurs : vérifiez sur leur site avant de partir.',pr='prix sur la billetterie',sp='sur place',lien='Billets et infos',x='Autre ville',q='Le feu d’artifice du Nouvel An'),
'nl':dict(ti='Wat te doen {a}? Uitagenda en feestjes op 31 december',de='{n} uitjes {a} op 31 december: vuurwerk, clubs, concerten, tentoonstellingen en de komende activiteiten. Gratis gids, zonder registratie.',h='Wat te doen {a}?',i='Concerten, clubs, voorstellingen, tentoonstellingen: {t} komende activiteiten {a} in één gratis gids, zonder registratie, in 5 talen.',r='Wat te doen {a} op 31 december?',rs='{n} uitjes, met uur, plaats en link.',p='Binnenkort {a}',b='Open de gids van {n2}',bn='Uitgaan ’s nachts {a}',f='Prijzen en uren volgens de organisatoren: kijk op hun site voor je vertrekt.',pr='prijs op de ticketsite',sp='ter plaatse',lien='Tickets en info',x='Andere stad',q='Het nieuwjaarsvuurwerk'),
'en':dict(ti='What’s on {a}? Events and New Year’s Eve parties',de='{n} things to do {a} on New Year’s Eve: fireworks, clubs, concerts, exhibitions and upcoming events. Free guide, no sign-up.',h='What’s on {a}?',i='Concerts, clubs, shows, exhibitions: {t} upcoming events {a} in one free guide, no sign-up, in 5 languages.',r='What to do {a} on New Year’s Eve?',rs='{n} ideas, with time, venue and link.',p='Coming up {a}',b='Open the {n2} guide',bn='Nightlife {a}',f='Prices and times as given by the organisers: check their website before you go.',pr='price on the ticket site',sp='at the door',lien='Tickets and info',x='Other city',q='The New Year fireworks')}
FEU={'gand':{'fr':'À minuit, à Portus Ganda (Voorhoutkaai). La musique commence à 23 h 30.','nl':'Om middernacht, aan Portus Ganda (Voorhoutkaai). De muziek begint om 23.30 uur.','en':'At midnight, at Portus Ganda (Voorhoutkaai). Music starts at 11.30 pm.'},'anvers':{'fr':'À minuit, au-dessus de l’Escaut. Il est gratuit et se regarde depuis les quais.','nl':'Om middernacht, boven de Schelde. Gratis te zien vanaf de kaaien.','en':'At midnight, over the river Scheldt. Free to watch from the quays.'}}
APRES={'fr':('Que faire {a} ? Agenda des sorties, concerts et soirées','{t} rendez-vous à venir {a} : concerts, clubs, spectacles, expositions. Guide gratuit, sans inscription.'),'nl':('Wat te doen {a}? Uitagenda, concerten en feestjes','{t} komende activiteiten {a}: concerten, clubs, voorstellingen, tentoonstellingen. Gratis gids, zonder registratie.'),'en':('What’s on {a}? Events, concerts and nightlife','{t} upcoming events {a}: concerts, clubs, shows, exhibitions. Free guide, no sign-up.')}
def dt(d,l):
    x=datetime.date.fromisoformat(d);m=MO[l][x.month-1];return f'{JR[l][x.weekday()]} {"1er" if l=="fr" and x.day==1 else x.day} {m}'
def hr(h,l):
    if not h:return ''
    a,b=h.split(':')
    if l=='fr':return f'{int(a)} h'+('' if b=='00' else ' '+b)
    if l=='nl':return f'{int(a)}'+('' if b=='00' else '.'+b)+' uur'
    i=int(a);return f'{(i%12) or 12}'+('' if b=='00' else '.'+b)+(' am' if i<12 else ' pm')
def prix(p,l):
    if not p:return ''
    if p.startswith('prix sur'):return T[l]['pr']
    if p=='sur place':return T[l]['sp']
    if l=='fr':return p
    p=p.replace('gratuit','gratis' if l=='nl' else 'free').replace('dès','vanaf' if l=='nl' else 'from').replace(' à ',' tot ' if l=='nl' else ' to ')
    m=re.fullmatch(r'([\d,.]+) (tot|to) ([\d,.]+) €',p)
    if m:return ('€ ' if l=='nl' else '€')+f'{m[1]} {m[2]} {m[3]}'
    return re.sub(r'([\d,.]+) €',lambda m:'€ '+m[1] if l=='nl' else '€'+m[1].replace(',','.'),p)
CSS='''@font-face{font-display:swap}*{box-sizing:border-box}body{margin:0;background:#0b1536;color:#f5ecd6;font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}main,header,footer{max-width:760px;margin:auto;padding:0 20px}header{padding-top:28px}a{color:#e9c46a}.l{display:flex;gap:16px;font-size:15px}.m{font:italic 700 20px Georgia,serif;color:#e9c46a;text-decoration:none;margin-right:auto}h1{font:700 clamp(34px,8vw,54px)/1.08 Georgia,serif;margin:44px 0 14px}h2{font:700 28px/1.2 Georgia,serif;color:#e9c46a;margin:52px 0 6px}.b{display:inline-block;background:#e9c46a;color:#0b1536;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:28px;margin:12px 12px 0 0}.b2{background:none;color:#e9c46a;box-shadow:inset 0 0 0 2px #e9c46a}ul{list-style:none;padding:0;margin:14px 0}li{border-top:1px solid #2b3a6b;padding:14px 0;display:grid;grid-template-columns:104px 1fr;gap:4px 14px}li b{color:#e9c46a;font-weight:600;font-variant-numeric:tabular-nums}li p{margin:0;overflow-wrap:anywhere}li small{display:block;font-size:15px;color:#c6cde6}.f{background:#16224d;border-radius:14px;padding:18px 20px;margin-top:20px}.f strong{display:block;color:#e9c46a}footer{padding:44px 20px 40px;font-size:15px;color:#c6cde6}@media(max-width:480px){li{grid-template-columns:1fr}}'''
TR={}
tot=json.load(open(HUB+'/data/guide/_compteurs.json',encoding='utf-8')) if os.path.exists(HUB+'/data/guide/_compteurs.json') else {}
def total(v):
    c=tot.get('metropoles',tot);x=c.get(v) if isinstance(c,dict) else None
    return x if isinstance(x,int) else (x or {}).get('n')
urls=[]
for v in S:
    g=json.load(open(f'{HUB}/data/guide/{v}.json',encoding='utf-8'))
    nu=[json.loads(x.strip().rstrip(',')) for x in open(f'{HUB}/data/guide/nuit-{v}.js',encoding='utf-8') if x.strip().startswith('{"d"')]
    n31=[x for x in nu if x['d']=='2026-12-31' and J<='2026-12-31']
    n31.sort(key=lambda x:(x['h']<'12:00',x['h']))
    vu=set();ev=[]
    for x in sorted(g['E'],key=lambda x:(x[0],x[1])):
        if x[0]<=max(J,'2027-01-01') or x[2] in vu or len(x)<12 or not x[11] or x[3] not in g['P']:continue
        vu.add(x[2]);ev.append(x)
        if len(ev)==14:break
    for l,slug in S[v].items():
        t=T[l];k=dict(a=A[v][l],n=len(n31),t=total(v),n2=N[v][l],d='de Gand' if v=='gand' else 'd’Anvers');F=lambda s:s.format(**k)
        def pl(p):
            s=g['P'][p][0]
            if l!='fr':
                m=re.search(r'\(([^)]+)\)',s)
                if m and re.match(r'(Cath|Beff|Égl|Eglise|Mus|Halle|Quai|Op|Chât|Th)',s):s=m[1]
                elif 'plusieurs' in s:return ''
                else:s=re.sub(r' \([^)]*\)$','',s)
                if 'plusieurs' in s:return ''
            return s
        u=f'{BASE}{slug}/';urls.append((u,v))
        q=f'{BASE}?m={v}&lang={l}&utm_campaign={slug}-page'
        rows=''
        for x in n31:
            ti=x['t'] if l=='fr' else x['tr'][l].replace(' : ',': ')
            det=' · '.join(e(y) for y in (x['l'].replace(' de l’Escaut – ',' – ') if l=='fr' else x['l'].replace('Quais de l’Escaut – ',''),prix(x['p'],l)) if y)
            rows+=f'<li><b>{hr(x["h"],l)}</b><p>{e(ti)}<small>{det} · <a href="{e(x["u"])}" rel="noopener">{t["lien"]}</a></small></p></li>'
        r2=''.join(f'<li><b>{dt(x[0],l)}</b><p>{e({"fr":x[2],"en":x[10] or x[2],"nl":x[11]}[l])}<small>'+' · '.join(e(y) for y in (hr(x[1],l),pl(x[3]),prix(x[4],l)) if y)+'</small></p></li>' for x in ev)
        TI,DE=(t['ti'],t['de']) if n31 else APRES[l]
        ld={'@context':'https://schema.org','@type':'WebPage','name':F(TI),'inLanguage':l,'url':u,'about':{'@type':'City','name':N[v][l]},'publisher':{'@type':'Organization','name':'MetropoleInTheAir','url':'https://www.metropoleintheair.com'}}
        alt=''.join(f'<link rel="alternate" hreflang="{z}" href="{BASE}{S[v][z]}/">' for z in S[v])+f'<link rel="alternate" hreflang="x-default" href="{BASE}{S[v]["en"]}/">'
        o='anvers' if v=='gand' else 'gand'
        nav=''.join(f'<a href="{BASE}{S[v][z]}/" lang="{z}" hreflang="{z}">{ {"fr":"Français","nl":"Nederlands","en":"English"}[z]}</a>' for z in S[v] if z!=l)
        sec=f'<section><h2>{F(t["r"])}</h2><p>{F(t["rs"])}</p><div class="f"><strong>{t["q"]}</strong>{FEU[v][l]}</div><ul>{rows}</ul><a class="b" href="{e(q+"&nuit=1")}">{F(t["bn"])}</a></section>' if n31 else ''
        ti=F(TI);de=F(DE)
        pg=f'<!DOCTYPE html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(ti)}</title><meta name="description" content="{e(de)}"><link rel="canonical" href="{u}">{alt}<meta property="og:title" content="{e(ti)}"><meta property="og:description" content="{e(de)}"><meta property="og:url" content="{u}"><meta property="og:image" content="{BASE}og.png"><link rel="icon" href="{BASE}favicon-32.png"><script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script><style>{CSS.replace("@font-face{font-display:swap}","")}</style></head><body><header><nav class="l"><a class="m" href="{BASE}">MetropoleInTheAir</a>{nav}</nav></header><main><h1>{F(t["h"])}</h1><p>{F(t["i"])}</p><a class="b" href="{e(q)}">{F(t["b"])}</a>{sec}<section><h2>{F(t["p"])}</h2><ul>{r2}</ul><a class="b b2" href="{e(q)}">{F(t["b"])}</a></section></main><footer><p>{t["f"]}</p><p>{t["x"]} : <a href="{BASE}{S[o][l]}/">{N[o][l]}</a> · <a href="https://www.metropoleintheair.com">www.metropoleintheair.com</a> · contact@metropoleintheair.com</p></footer></body></html>'
        if l!='fr':pg=pg.replace(t['x']+' :',t['x']+':')
        os.makedirs(f'{OUT}/{slug}',exist_ok=True);open(f'{OUT}/{slug}/index.html','w',encoding='utf-8').write(pg);print(slug,len(n31),len(ev),k['t'])
open(OUT+'/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc><lastmod>{J}</lastmod></url>\n' for u in [BASE]+[x[0] for x in urls])+'</urlset>\n')
