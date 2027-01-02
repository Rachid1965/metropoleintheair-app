#!/usr/bin/env python3
"""Fabrique l'appli d'essai « MetropoleInTheAir-Lille » (dossier lille/) à partir du guide MetropoleInTheAir (index.html et data/guide).
Demande de Christophe (20/12/2026) : métropole lilloise seulement, même présentation, 8 territoires officiels de la MEL, rouge / blanc / bleu nuit.
Le guide d'origine n'est pas modifié. Si sa structure change trop, ce script s'arrête et l'ancienne version de lille/ reste en ligne."""
import hashlib, json, pathlib, re, sys
from fins import FILTRE  # retire « En ce moment », expositions et temps forts terminés
R = pathlib.Path(__file__).resolve().parent.parent
S, O = R / 'tools' / 'lille', R / 'lille'
O.mkdir(exist_ok=True)
lire = lambda p: (R / p).read_text(encoding='utf-8')

def rep(s, a, b, n=1):
    if s.count(a) != n: sys.exit(f'lille_build : {s.count(a)} fois au lieu de {n} : {a[:90]}')
    return s.replace(a, b)

OG_TAGS = '<meta property="og:type" content="website"><meta property="og:site_name" content="MetropoleInTheAir"><meta property="og:locale" content="fr_FR"><meta property="og:title" content="MetropoleInTheAir-Lille"><meta property="og:description" content="Toute Votre Commune, Toute La Métropole… dans Votre Poche : Sorties, Services, Transports en Direct… et Pas Que !"><meta property="og:url" content="https://lille.metropoleintheair.com/"><meta property="og:image" content="https://lille.metropoleintheair.com/og.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="MetropoleInTheAir-Lille"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://lille.metropoleintheair.com/og.png?v=2">'

def sub(pat, b, s, mini=1):
    s, n = re.subn(pat, b, s)
    if n < mini: sys.exit(f'lille_build : motif introuvable : {pat[:90]}')
    return s

# --- données : Lille seule
com = json.loads(lire('tools/communes_mel.json')); cle = {c['nom']: c['cle'] for c in com}
ter = json.loads((S / 'territoires.json').read_text(encoding='utf-8'))
for t in ter.values(): t['k'] = [cle[n] for n in t.pop('c').split(', ')]
tous = [k for t in ter.values() for k in t['k']]
assert len(tous) == len(set(tous)) == 95 == len(com), 'les 8 territoires doivent couvrir les 95 communes'
# 22/12/2026 : guide-data.js est allégé (éditions à la demande) ; la version complète sert ici
src = lire('data/guide/guide-data-complet.js'); G, _ = json.JSONDecoder().raw_decode(src[src.index('{'):])
G['X'] = [x for x in G['X'] if x[1] != 'anmt']  # déjà dans l'agenda de cette appli (data/ajouts/roubaix.json) : pas de doublon
for c in com: G['C'].setdefault(c['cle'], [c['nom'], round(c['lat'], 5), round(c['lon'], 5)])
G['C'] = {k: G['C'][k] for k in tous}
def textes(x, a):
    if isinstance(x, str): a.add(x)
    elif isinstance(x, (list, tuple)): [textes(y, a) for y in x]
    elif isinstance(x, dict): [textes(y, a) for y in x.values()]
    return a
autres = textes(G['DS'], set()); ici = textes({k: G[k] for k in 'C P E K X R TF'.split()}, set())
page = lire('index.html')
for l in G['TRAD']: G['TRAD'][l] = {k: v for k, v in G['TRAD'][l].items() if k in ici or k not in autres or k in page}
# 2/01/2027 : restaurants des autres communes de la MEL (data/selection/mel_communes.json), sans toucher aux listes du guide
try:
    SEL = json.loads(lire('data/selection/mel_communes.json'))['communes']
    for k, L in SEL.items():
        rs = [r for r in L if r.get('type', 'resto') == 'resto' and r.get('lat') and r.get('lon')]
        if k in G['C'] and rs:
            # 2/01/2027 : les communes qui ont déjà une liste du guide (Lille, VdA, Croix…) la gardent en tête et sont complétées
            deja = {x[0].lower() for x in G['R'].get(k, [])}
            rs = [r for r in rs if r['n'].lower() not in deja]
            G['R'][k] = G['R'].get(k, []) + [[r['n'], r['a'], r['fr'], r['lat'], r['lon']] for r in rs]
            for r in rs:
                for l in G['TRAD']:
                    if r.get(l): G['TRAD'][l][r['fr']] = r[l]
except FileNotFoundError:
    pass
G['DS'] = {}; G['ST'] = {'lille': G['ST'].get('lille', {'p': {}, 'r': {}})}
(O / 'guide-data.js').write_text('window.ITA_G=' + json.dumps(G, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.itaTER=' + json.dumps(ter, ensure_ascii=False, separators=(',', ':')) + ';\n' + FILTRE, encoding='utf-8')

# --- scripts du guide, copiés et adaptés
h = lire('data/guide/recherche_haut.js')
h = rep(h, '\n mf(mets);\n', '\n')
# 2/01/2027 : le lien et le texte de partage viennent de window.ITA_PARTAGE (lille.metropoleintheair.com + slogan)
# (titre de partage : window.ITA_PARTAGE)
(O / 'recherche_haut.js').write_text(h, encoding='utf-8')
t = lire('data/guide/recherche_tout.js')
t = rep(t, 'if(window.itaTOUT)return;', 'if(window.itaTOUT)return;var IN=function(k,c){return k===c||!!(window.itaTER[c]&&window.itaTER[c].k.indexOf(k)>=0)};')
t = sub(r'v&&(f\[0\]|c)!==v', r'v&&!IN(\1,v)', t, 3); t = rep(t, 'P[p][1]===v', 'IN(P[p][1],v)')
(O / 'recherche_tout.js').write_text(t, encoding='utf-8')
(O / 'haut.js').write_text((S / 'haut.js').read_text(encoding='utf-8'), encoding='utf-8')
(O / 'jour_nuit.js').write_text((S / 'jour_nuit.js').read_text(encoding='utf-8'), encoding='utf-8')  # 29/12/2026 : Le jour / La nuit
(O / 'jour_ville.js').write_text((S / 'jour_ville.js').read_text(encoding='utf-8'), encoding='utf-8')  # 29/12/2026 : rangement comme les applis de ville

# --- la page
p = re.sub(r"<script>/\* Accueil de l'appli[\s\S]*?</script>", '<meta name="robots" content="noindex">\n<script>window.itaCPT=1</script>', page, count=1)
if 'noindex' not in p: sys.exit('lille_build : script d’accueil introuvable')
p = sub(r'<title>[^<]*</title>', '<title>MetropoleInTheAir-Lille – les sorties de la métropole lilloise</title>', p)
p = sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Toute Votre Commune, Toute La Métropole… dans Votre Poche : Sorties, Services, Transports en Direct… et Pas Que !">', p)
p = rep(p, '<meta name="theme-color" content="#0b1d3a">', '<meta name="theme-color" content="#7a1633">')
p = rep(p, '<meta name="apple-mobile-web-app-title" content="InTheAir">', '<meta name="apple-mobile-web-app-title" content="InTheAir-Lille">')
p = rep(p, "k=h==='app'?'metropole':h", "k=h==='app'?'lille-essai':h")
p = rep(p, '<script src="/data/guide/compteur.js" async></script>', '<style>.app-bar{background:#7a1633!important}.app-bar b{color:#fff!important}.app-bar i{color:#ffe3a0}</style>')
p = rep(p, '<b>Metropole</b><i>InTheAir</i></span>', '<b>Metropole</b><i>InTheAir</i><b>-Lille</b></span>')
p = rep(p, '<h1>Metropole<i>InTheAir</i></h1>', '<h1>Metropole<i>InTheAir</i><wbr>-Lille</h1>')
p = sub(r'(Bienvenue dans|Welcome to|Welkom bij|Willkommen bei|Bienvenido a) Metropole<i>InTheAir</i>', r'\1 Metropole<wbr><i>InTheAir</i><wbr>-Lille', p, 5)
p = sub(r'"MetropoleInTheAir (sur votre|on your|op uw|auf Ihrem|en su)', r'"MetropoleInTheAir-Lille \1', p, 5)
p = re.sub(r"(['\"])(ita-metro|ita-inst-x|ita-app-ed|mita-vu)\1", lambda m: m[1] + 'lil-' + m[2].split('ita-')[1] + m[1], p)
p = sub(r'<script src="https://app\.metropoleintheair\.com/data/guide/guide-data\.js"></script>', '<script src="guide-data.js"></script>\n<script src="haut.js"></script>', p)
p = sub(r"<script>if\(!window\.ITA_G\)document\.write\('<script src=\"https://cdn[^\n]*\n", '', p, 0)  # 29/12/2026 : ligne disparue du guide le 27/12 (polices servies par notre serveur) ; facultatif
# moteur : une seule métropole, filtre par commune OU par territoire
p = sub(r"const MT=\{paris:.*\};", "const MT={lille:['Métropole de Lille']};const IN=(k,c)=>k===c||!!(window.itaTER[c]&&window.itaTER[c].k.includes(k));const CNM=c=>window.itaTER[c]?window.itaTER[c].n:C[c][0];", p)
p = sub(r'((?:cityOf|cy)\([a-z]\[\d\]\))===(city|v|o\.v)(?![\w.])', r'IN(\1,\2)', p, 10)
p = rep(p, '!city||t[0]===city', '!city||IN(t[0],city)')
p = rep(p, '!city||k===city)', '!city||IN(k,city))', 2)
p = rep(p, 'city&&P[k][1]===city', 'city&&IN(P[k][1],city)'); p = rep(p, 'city&&k===city)sel', 'city&&IN(k,city))sel')
p = rep(p, 'esc(C[city][0])', 'esc(CNM(city))')
p = rep(p, 'if(qc&&C[qc])setCity(qc)', 'if(qc&&(C[qc]||window.itaTER[qc]))setCity(qc)')
p = sub(r"fv\.innerHTML='<option value=\"\">'\+T\('Toute la métropole'\)\+'</option>'\+Object\.keys\(C\)\.map\(k=>`<option value=\"\$\{k\}\">\$\{esc\(C\[k\]\[0\]\)\}</option>`\)\.join\(''\);", 'fv.innerHTML=window.itaFV(C,esc,LANG);', p, 2)
p = rep(p, "concat(Object.keys(C).map(k=>[k,C[k][0]]))", "concat(Object.keys(window.itaTER).map(k=>[k,window.itaTER[k].n]),Object.keys(C).map(k=>[k,C[k][0]]))")
p = rep(p, "Object.keys(C).forEach(k=>{const la=C[k][1]", "Object.keys(C).filter(k=>window.itaVis(k)).forEach(k=>{const la=C[k][1]")
p = rep(p, 's+=Object.keys(C).map(k=>{const [x,y]=OFF', 's+=Object.keys(C).filter(k=>window.itaVis(k)).map(k=>{const [x,y]=OFF')
p = rep(p, 'const _ra=renderAll;renderAll=function(){_ra();renderPV()};', "window.itaL={get E(){return E},get C(){return C},get city(){return city},cityOf,ND,LANG,day:D[0],setCity:c=>setCity(c)};const _ra=renderAll;renderAll=function(){window.itaLdraw();_ra();renderPV()};window.itaLdraw();")
p = sub(r"const LIVE=\[[^\]]*\]\.concat\(.*?\);try", "const LIVE=['lille'];try", p)
p = rep(p, "fetch(BASE+'data/live/'+m+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null)", "fetch('/data/live/mel.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{places:{},events:[]}).then(window.itaAJ)")
p = rep(p, "location.pathname+(m==='lille'?", "location.pathname.replace(/index\\.html$/,'')+(m==='lille'?")
fin = ''.join(f'<script src="{x}" defer></script>\n' for x in ('recherche_haut.js', '/data/guide/recherche.js', 'recherche_tout.js', '/data/guide/fin_en_cours.js', '/data/guide/duree.js', '/data/guide/autour.js', '/data/guide/adresses.js', '/data/guide/filtre_lieux.js', '/data/guide/allege.js'))
# 22/12/2026 : listes réduites et bas de page du guide (reduit.js, bas.js) et noms du plan (plan_noms.js), adresse renouvelée toutes les 2 minutes
fin += "<script>['reduit','bas','plan_noms','droits','langue_liens'].forEach(function(f){var s=document.createElement('script');s.src='/data/guide/'+f+'.js?t='+Math.floor(Date.now()/12e4);s.async=true;document.head.appendChild(s)})</script>\n"
fin += '<script>window.ITA_A11Y={app:"lille",nom:"LilleInTheAir"}</script><script src="/data/a11y/a11y.js?v=1" async></script>'
p = rep(p, '<!--GUIDE:END-->', '<!--GUIDE:END-->\n' + fin)
# 26/12/2026 : mention « non éditée par la Ville » (traduite par data/guide/independante.js, chargé par sport.js)
p = rep(p, '· initiative indépendante, ouverte aux partenariats · <a href="mailto:contact@metropoleintheair.com">contact@metropoleintheair.com</a></p>', '· initiative indépendante, ouverte aux partenariats · <a href="mailto:contact@metropoleintheair.com">contact@metropoleintheair.com</a></p>\n<p id="indep">Appli indépendante, non éditée par la Ville de Lille ni par la Métropole européenne de Lille.</p>')
# rubrique « Sport et loisirs » (data/sport/sport.js, données data/sport/lille.json)
p = rep(p, '</body>', '<script>window.ITA_SPORT={key:"lille",home:[50.6369,3.0635],commune:"Lille"}</script><script src="/data/sport/sport.js?v=9" defer></script><script>window.ITA_METRO="lille"</script><script src="/data/guide/contacts.js?v=1" defer></script>\n</body>')
# 29/12/2026 : modèle « Le jour / La nuit » (tuiles, La nuit qui suit la ville choisie, « Où sortir ce soir ? », bas de page court)
p = rep(p, '</body>', '<script src="jour_nuit.js"></script><script src="jour_ville.js"></script><script src="/data/apps/modele-nuit.js?v=11"></script>\n</body>')
# 30/12/2026 (Christophe : « un reliquat… Sport et loisirs restent plusieurs secondes ») : en mode nuit, les rubriques du jour sont masquées dès le 1er affichage
p = re.sub(r'<meta (?:property="og:[^"]*"|name="twitter:[^"]*") content="[^"]*">', '', p)  # balises d'aperçu du guide : on garde seulement celles de Lille
p = rep(p, '</head>', OG_TAGS + '</head>')
p = rep(p, '</body>', '<script src="/data/apps/ailleurs.js?v=1" defer></script>' + '</body>')
p = rep(p, '</head>', '<script>(function(){if(window.__itaTop)return;window.__itaTop=1;try{history.scrollRestoration="manual"}catch(e){}var top=function(){try{window.scrollTo(0,0)}catch(e){}},cache=0;top();window.addEventListener("load",function(){top();setTimeout(top,300)});window.addEventListener("pageshow",function(e){if(e.persisted)top()});document.addEventListener("visibilitychange",function(){if(document.hidden)cache=Date.now();else if(cache&&Date.now()-cache>600000)top()});})();</script><script>(function(){try{var h=new Date().getHours(),m=(h>=18||h<5)?"nuit":"jour",s=sessionStorage.getItem("jn-lille");if(s)m=s;if(m==="nuit")document.documentElement.classList.add("jnPreN")}catch(e){}})()</script><style>html.jnPreN #pour-vous,html.jnPreN section.sec,html.jnN #pour-vous,html.jnN section.sec:not(#la-nuit):not(:has(#la-nuit)){display:none!important}html.jnPreN,html.jnPreN body,html.jnN,html.jnN body{background-color:#0f1d3a}</style>\n</head>')
p = rep(p, 'r[7],r[8]||1,', 'r[7],r[8]===0?0:(r[8]||1),')  # ajouts vérifiés à la main : pas de mention DATAtourisme
# doublons : même règle que le guide (même commune, ou à moins de 1,5 km) ; en plus, deux ajouts vérifiés à la main à des heures différentes sont deux séances
p = rep(p, "&&(pr(t)||r[7]!=='cine'&&MT2(t,r)))", "&&(pr(t)||r[7]!=='cine'&&MT2(t,r))&&!(t[3]===0&&r[8]===0&&t[2]!==r[1]))")
# 2/01/2027 : le plan (Géolocalisation) suit la règle « Ma ville » : commune choisie = lieux à moins de 6 km (window.itaNear, lille/profils.js)
p = rep(p, "[...used].filter(k=>P[k]&&typeof P[k][2]==='number').forEach(", "[...used].filter(k=>P[k]&&typeof P[k][2]==='number'&&(!window.itaNear||window.itaNear(P[k][1]))).forEach(")
p = rep(p, "Object.keys(R).forEach(k=>R[k].forEach((r,i)=>{if(typeof r[3]!=='number')return;const ll=[r[3],r[4]];LF.circleMarker(", "Object.keys(R).filter(k=>!window.itaNear||window.itaNear(k)).forEach(k=>R[k].forEach((r,i)=>{if(typeof r[3]!=='number')return;const ll=[r[3],r[4]];LF.circleMarker(")
# 2/01/2027 (Christophe : « tout suit la ville en priorité, puis les villes à côté ») : Agenda, En cours et Expos d'une commune incluent les communes à moins de 6 km (window.itaNear)
p = rep(p, "const IN=(k,c)=>k===c||!!(window.itaTER[c]&&window.itaTER[c].k.includes(k));", "const IN=(k,c)=>k===c||!!(window.itaTER[c]&&window.itaTER[c].k.includes(k));const INN=(k,c)=>IN(k,c)||(!window.itaTER[c]&&!!window.itaNear&&window.itaNear(k));")
p = rep(p, "ND(e[0])===d&&(!city||IN(cityOf(e[3]),city))", "ND(e[0])===d&&(!city||INN(cityOf(e[3]),city))")
p = rep(p, "ND(e[0])>DEND&&(!city||IN(cityOf(e[3]),city))", "ND(e[0])>DEND&&(!city||INN(cityOf(e[3]),city))")
p = p.replace("K.filter(k=>!city||IN(cityOf(k[1]),city))", "K.filter(k=>!city||INN(cityOf(k[1]),city))")
p = rep(p, "X.filter(x=>!city||IN(cityOf(x[1]),city))", "X.filter(x=>!city||INN(cityOf(x[1]),city))")
# 2/01/2027 (Christophe : « je repasse en Jour, 3 rubriques disparaissent ») : un clic sur une tuile Jour/Nuit (sans data-m) ne change plus la métropole (setMetro(undefined))
p = rep(p, "mets.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;", "mets.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;")
# 2/01/2027 (Christophe : « à Annœullin, les restos sont ceux de Lille ») : « Où manger » utilise la sélection des 95 communes (G.R), pas la liste de la semaine du guide
p = rep(p, '</head>', '<script>window.itaVAD_R=1</script></head>')
# 2/01/2027 (Christophe) : « Ma ville » > Actualités = les 5 derniers titres du flux officiel de la MEL (titre, date, lien ; aucun texte recopié)
def _actus_mel():
    import urllib.request, re as _r, json as _j, html as _h, email.utils as _eu
    dest = O / 'annonces-mel.json'
    try:
        req = urllib.request.Request('https://www.lillemetropole.fr/flux/actualites/rss.xml', headers={'User-Agent': 'MetropoleInTheAir/1.0 (+https://app.metropoleintheair.com)'})
        x = urllib.request.urlopen(req, timeout=20).read().decode('utf-8', 'replace')
        out = []
        for it in _r.findall(r'<item>(.*?)</item>', x, _r.S)[:5]:
            g = lambda t: (_r.search('<' + t + r'>(.*?)</' + t + '>', it, _r.S) or [None, ''])[1].strip()
            t, l, d = _h.unescape(_r.sub(r'<[^>]+>', '', g('title'))).strip(), g('link'), g('pubDate')
            if not t or not l.startswith('https://www.lillemetropole.fr/'):
                continue
            try:
                d = _eu.parsedate_to_datetime(d).strftime('%Y-%m-%d')
            except Exception:
                d = ''
            out.append({'date': d, 'titre': t, 'texte': '', 'lien': l, 'source': 'lillemetropole.fr'})
        if out:
            dest.write_text(_j.dumps({'alertes': [], 'sondages': [], 'actus': out}, ensure_ascii=False, indent=1), encoding='utf-8')
            print('actualités MEL :', len(out))
    except Exception as e:
        print('actualités MEL non mises à jour :', e)
_actus_mel()
# 2/01/2027 : fiche pratique d'Odyssée (lille/odyssee.txt), lue par le serveur du tchat
try:
    import subprocess as _sp, sys as _sys
    _sp.run([_sys.executable, str(pathlib.Path(__file__).resolve().parent / 'odyssee_fiche_lille.py')], check=False, timeout=120)
except Exception as _e:
    print('fiche Odyssée non refaite :', _e)

# 2/01/2027 (Christophe : l'italien de Seclin menait à Mouvaux) : « Y aller » d'un restaurant vise ses coordonnées exactes quand on les a
p = rep(p, "gmap(r[0]+', '+r[1].replace(/\\s*\\(.*\\)$/,'')+', '+townOf(k)+', '+CTRY[metro])", "(typeof r[3]==='number'&&typeof r[4]==='number'?gmap(r[3].toFixed(6)+','+r[4].toFixed(6)):gmap(r[0]+', '+r[1].replace(/\\s*\\(.*\\)$/,'')+', '+townOf(k)+', '+CTRY[metro]))", 2)

# 2/01/2027 (Christophe : « le bas de page doit ressembler à celui de Dunkerque, sans données sensibles, le strict nécessaire »)
import re as _re
_FT = """<footer id="ftLil" style="padding-bottom:calc(8px + env(safe-area-inset-bottom))">
<style>#ftLil{display:grid!important;grid-template-columns:1fr auto;column-gap:10px;align-items:center;text-align:center;font-size:11px;color:#d6cdb6;padding:10px 12px 10px!important;line-height:1.35;margin:0!important;background:#16376b!important;border:0}#ftLil>.ftL{grid-column:1;grid-row:1}#ftLil>.ftK{grid-column:1;grid-row:2}#ftR{grid-column:2;grid-row:1/3;display:flex;flex-direction:column;align-items:flex-end;gap:8px;min-width:150px;min-height:76px}#ftR #itcB,#ftR #ptChip{position:static!important;inset:auto!important;margin:0!important;box-shadow:0 2px 8px rgba(0,0,0,.25)!important;font-size:12.5px!important;padding:7px 12px!important;white-space:nowrap}#ftR #itcB span.i{font-size:17px!important}html[data-pt] body{padding-bottom:0!important}#ftLil a,#ftLil button.lk{color:#e9c46a;font:inherit;background:none;border:0;padding:2px 0;cursor:pointer;text-decoration:underline;white-space:normal}#ftLil .ftL,#ftLil .ftK{text-align:center;line-height:1.45}#ftLil .ftL{margin:2px 0 8px}#ftLil .ftL b{font-weight:700;color:#e9c46a}#ftDlg{max-width:520px;width:calc(100% - 32px);border:0;border-radius:14px;padding:18px 18px 14px;text-align:left;font-size:13px;line-height:1.5;color:#1d2433;background:#fff}#ftDlg::backdrop{background:rgba(0,0,0,.5)}#ftDlg h4{margin:0 30px 8px 0;font-size:16px}#ftDlg>div{margin:0 0 6px}#ftDlg a{color:#7a1633}#ftDlg .ftX{position:absolute;top:10px;right:12px;border:0;background:none;font-size:18px;cursor:pointer;color:#1d2433;min-width:40px;min-height:40px}</style>
<div class="ftL" translate="no">MetropoleInTheAir<b>-Lille</b><br><span id="ftInd">de la famille</span><br><a href="https://app.metropoleintheair.com/">MetropoleInTheAir</a></div>
<div id="ftR"></div>
<div class="ftK"><a id="itaAaF" href="https://app.metropoleintheair.com/accessibilite/?app=lille&amp;l=fr" target="_blank" rel="noopener">Accessibilité</a> · <button type="button" class="lk" id="ftBtn"><span>Mentions légales</span></button></div>
<dialog id="ftDlg" aria-labelledby="ftTi"><button type="button" class="ftX" id="ftX" aria-label="Fermer">✕</button><h4 id="ftTi">Mentions légales</h4>
<div id="indep">Appli indépendante, non éditée par la Métropole Européenne de Lille ni par une commune.</div>
<div>Données : DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda et programmes des organisateurs. Vérifiez les horaires avant de vous déplacer.</div>
<div id="droits" style="margin-top:8px"><span translate="no">© 2026 MetropoleInTheAir.</span> <span>Reproduction interdite, sauf données ouvertes.</span> <a href="https://www.metropoleintheair.com/mentions-legales" target="_blank" rel="noopener">Mentions légales</a></div>
</dialog>
<div hidden aria-hidden="true"><p id="ftsrc"></p><p id="ftdt"></p><p id="ftnote"></p></div>
<script>(function(){var T={fr:["de la famille","Mentions légales","Fermer","Appli indépendante, non éditée par la Métropole Européenne de Lille ni par une commune.","Données : DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda et programmes des organisateurs. Vérifiez les horaires avant de vous déplacer.","Reproduction interdite, sauf données ouvertes.","Accessibilité"],en:["part of the","Legal notice","Close","Independent app, not published by the Métropole Européenne de Lille or any town.","Data: DATAtourisme (Etalab Open Licence 2.0), OpenAgenda and organisers' programmes. Check times before you go.","Reproduction prohibited, except open data.","Accessibility"],nl:["uit de familie","Juridische informatie","Sluiten","Onafhankelijke app, niet uitgegeven door de Métropole Européenne de Lille of een gemeente.","Gegevens: DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda en programma's van organisatoren. Controleer de tijden voor vertrek.","Overname verboden, behalve open data.","Toegankelijkheid"],de:["aus der Familie","Impressum","Schließen","Unabhängige App, nicht von der Métropole Européenne de Lille oder einer Gemeinde herausgegeben.","Daten: DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda und Programme der Veranstalter. Zeiten vor dem Besuch prüfen.","Vervielfältigung untersagt, ausgenommen offene Daten.","Barrierefreiheit"],es:["de la familia","Aviso legal","Cerrar","Aplicación independiente, no editada por la Métropole Européenne de Lille ni por ningún municipio.","Datos: DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda y programas de los organizadores. Compruebe los horarios antes de ir.","Prohibida la reproducción, salvo los datos abiertos.","Accesibilidad"]},d=document.getElementById("ftDlg");
function f(){var l=String(document.documentElement.lang||"fr").slice(0,2),t=T[l]||T.fr,dr=document.getElementById("droits"),a=document.getElementById("itaAaF");document.getElementById("ftInd").textContent=t[0];document.querySelector("#ftBtn span").textContent=t[1];document.getElementById("ftTi").textContent=t[1];document.getElementById("ftX").setAttribute("aria-label",t[2]);document.getElementById("indep").textContent=t[3];document.getElementById("indep").nextElementSibling.textContent=t[4];dr.children[1].textContent=t[5];dr.children[2].textContent=t[1];dr.children[2].href="https://www.metropoleintheair.com/mentions-legales"+(l==="fr"?"":"?lang="+l);a.textContent=t[6];a.href="https://app.metropoleintheair.com/accessibilite/?app=lille&l="+l}
f();new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});var VU=false;try{new IntersectionObserver(function(en){VU=en[0].isIntersecting;dock()},{threshold:0.6}).observe(document.getElementById("ftLil"))}catch(e){VU=false}function dock(){var r=document.getElementById("ftR");if(!r)return;["ptChip","itcB"].forEach(function(i){var e=document.getElementById(i);if(!e)return;var cible=VU?r:document.body;if(e.parentNode!==cible)cible.appendChild(e)})}setInterval(dock,700);function pts(){var z=document.getElementById("ftBtn");z=z&&z.parentNode;if(!z)return;var n=z.lastChild;while(n&&n.nodeType===3&&/^[\s·]*$/.test(n.textContent)){var p=n.previousSibling;n.remove();n=p}[].forEach.call(z.querySelectorAll("a,button"),function(a){a.style.whiteSpace="nowrap"})}setInterval(pts,1000);document.getElementById("ftBtn").onclick=function(){if(d.showModal)d.showModal();else d.setAttribute("open","")};document.getElementById("ftX").onclick=function(){d.close?d.close():d.removeAttribute("open")};d.addEventListener("click",function(e){if(e.target===d)d.close()})})()</script>
</footer>"""
_n = len(_re.findall(r'<footer class="ft">.*?</footer>', p, _re.S))
assert _n == 1, 'bas de page Lille introuvable'
p = _re.sub(r'<footer class="ft">.*?</footer>', lambda m: _FT, p, count=1, flags=_re.S)

# 1/01/2027 (Christophe : « au niveau de Dunkerque ») : Ma ville, Ma ville durable, profils Habitant / Touriste / Noctambule, Odyssée, notifications Android.
# Fichiers propres à lille/ (maville.js, profils.js, evs.js, natif.js, voix.js), gardés tels quels ; ce script ne fait que les brancher dans la page.
vf = lambda f: hashlib.sha1((O / f).read_bytes()).hexdigest()[:8]
p = rep(p, '<div class="eat" id="eat"></div>\n</section>\n', '<div class="eat" id="eat"></div>\n</section>\n'
  '<section class="sec w" id="maville-w">\n<h2><span>✦</span> Ma ville</h2>\n<div id="mv-slot"></div>\n</section>\n'
  f'<script src="maville.js?v={vf("maville.js")}" defer></script><script src="profils.js?v={vf("profils.js")}" defer></script><script src="voix.js?v={vf("voix.js")}" defer></script>\n'
  '<section class="sec w" id="durable-w">\n<h2><span>✦</span> Ma métropole durable</h2>\n<p class="lead">Qualité de l\'air du jour, déchets et déchèteries, se déplacer autrement.</p>\n'
  '<details id="durable" translate="no"><summary><span class="ic">🌿</span> <span class="h" id="duH"></span> <span class="c" id="duN"></span></summary><div class="body"><p class="intro" id="duI"></p><div id="duB"></div></div></details>\n</section>\n'
  f'<script src="evs.js?v={vf("evs.js")}" defer></script><script>window.ITA_DURABLE={{key:\'mel\'}}</script><script src="https://app.metropoleintheair.com/data/durable/durable.js?v=3" defer></script>\n')
# règle « environnement de la commune » (Christophe, 1/01/2027) : pas de restaurant retenu dans la commune ou le secteur -> les communes les plus proches
p = rep(p, "function renderEat(){document.getElementById('eat').innerHTML=Object.keys(R).filter(k=>!city||IN(k,city)).map(", "function renderEat(){document.getElementById('eat').innerHTML=(window.melProches||(a=>a))(Object.keys(R).filter(k=>!city||IN(k,city)),Object.keys(R),city).map(")
# 2/01/2027 (Christophe) : le drapeau change seulement la langue ; l'écran « Bienvenue » ne revient plus si on l'a déjà vu (passé ou rempli)
p = rep(p, 'if((!prof&&!seen)||(QL&&!prof))setTimeout(()=>openOB(0),500);', 'if(!prof&&!seen)setTimeout(()=>openOB(0),500);')
p = rep(p, '<script src="natif.js" defer></script>', f'<script src="natif.js?v={vf("natif.js")}" defer></script>')
# 2/01/2027 (Christophe) : « Partagez l'application » envoie le lien de l'appli Lille et son slogan (pas le guide général)
p = rep(p, '</head>', '<script>window.ITA_PARTAGE={url:"https://lille.metropoleintheair.com/",titre:"MetropoleInTheAir-Lille",texte:{fr:"Toute Votre Commune, Toute La Métropole… dans Votre Poche : Sorties, Services, Transports en Direct… et Pas Que !",en:"All Your Town, The Whole Metropolis… in Your Pocket: Outings, Services, Live Transport… and More!",nl:"Heel Uw Gemeente, De Hele Metropool… in Uw Zak: Uitjes, Diensten, Live Vervoer… en Meer!",de:"Ihre Ganze Gemeinde, Die Ganze Metropole… in Ihrer Tasche: Ausgehen, Dienste, Verkehr Live… und Mehr!",es:"Todo Su Municipio, Toda La Metrópolis… en Su Bolsillo: Salidas, Servicios, Transporte en Directo… ¡y Más!"}}</script></head>')
p = rep(p, '</body>', '<script src="https://app.metropoleintheair.com/data/tchat/tchat.js?v=7" data-ville="lille" data-nom="la métropole lilloise" defer></script></body>')
for f in ('guide-data.js', 'haut.js', 'recherche_haut.js', 'recherche_tout.js', 'jour_nuit.js', 'jour_ville.js'):  # numéro de version : un fichier modifié n'est jamais repris du cache
    p = rep(p, f'src="{f}"', f'src="{f}?v={hashlib.sha1((O / f).read_bytes()).hexdigest()[:8]}"')
p = rep(p, 'data-site="2" data-nom="metropole" data-guide="villes"', 'data-site="3" data-nom="lille" data-guide="lille"')  # mesure Matomo : site propre à Lille
(O / 'index.html').write_text(p, encoding='utf-8')
m = json.loads(lire('manifest.json')); m.update(name='MetropoleInTheAir-Lille', short_name='InTheAir-Lille', description='Toute Votre Commune, Toute La Métropole… dans Votre Poche : Sorties, Services, Transports en Direct… et Pas Que !', theme_color='#7a1633', id='/lille/')
(O / 'manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
v = hashlib.sha1(b''.join((O / f).read_bytes() for f in ('index.html', 'haut.js', 'recherche_haut.js', 'recherche_tout.js', 'jour_nuit.js', 'jour_ville.js'))).hexdigest()[:8]
(O / 'sw.js').write_text((S / 'sw.js').read_text(encoding='utf-8').replace('@@V@@', v), encoding='utf-8')
print('lille/ :', {f.name: f.stat().st_size for f in O.iterdir()})
