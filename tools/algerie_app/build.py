# Appli AlgérieInTheAir (Christophe, 31/12/2026, 12 h 45 : « une appli… avec le même look »).
# algerie/index.html = copie de l'accueil du guide (index.html), réglée sur l'édition Algérie,
# avec son propre manifest, ses icônes et son service worker (portée /algerie/).
# Refaite automatiquement à chaque changement de index.html (action « Appli Algérie »).
import os, re, sys
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

HEAD = '''<base href="/">
<script>/* AlgérieInTheAir : toujours l'édition Algérie, à l'adresse /algerie/ ; le choix de ville du guide MetropoleInTheAir est rendu à la fermeture */
(function(){try{var K=['ita-metro','ita-famille'],S={};K.forEach(function(k){var v=localStorage.getItem(k);if(v&&v!=='algerie'&&v!=='dz')S[k]=v});
var r=function(){K.forEach(function(k){try{if(S[k])localStorage.setItem(k,S[k])}catch(e){}})};addEventListener('pagehide',r);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')r()});
var q=new URLSearchParams(location.search);if(q.get('m')!=='algerie'||location.pathname!=='/algerie/'){q.set('m','algerie');history.replaceState(null,'','/algerie/?'+q+location.hash)}}catch(e){}})();</script>'''

OG = '''<meta property="og:type" content="website">
<meta property="og:site_name" content="AlgérieInTheAir">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="AlgérieInTheAir">
<meta property="og:description" content="Neuf grandes régions, de la Méditerranée au Sahara. Gratuit, sans inscription, en 5 langues.">
<meta property="og:url" content="https://algerie.pays.metropoleintheair.com/">
<meta property="og:image" content="https://app.metropoleintheair.com/algerie/og.jpg?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="AlgérieInTheAir – désert, photo Esprit nomade">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://app.metropoleintheair.com/algerie/og.jpg?v=2">
<link rel="canonical" href="https://app.metropoleintheair.com/algerie/">'''

def rep(s, old, new, count=1):
    if old not in s:
        sys.exit('motif introuvable dans index.html : ' + old[:60])
    return s.replace(old, new, count)

s = rep(src, '<meta charset="utf-8">', '<meta charset="utf-8">\n' + HEAD)
s = re.sub(r'<title>[^<]*</title>', '<title>AlgérieInTheAir – l\'air du temps en Algérie</title>', s, count=1)
# retirer l'aperçu hérité de MetropoleInTheAir (og:* et twitter:* de index.html)
s = re.sub(r'<meta (?:property="og:[^"]*"|name="twitter:[^"]*") content="[^"]*">\n?', '', s)
s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Neuf grandes régions, de la Méditerranée au Sahara. Gratuit, sans inscription, en 5 langues.">\n' + OG, s, count=1)
s = rep(s, '<link rel="manifest" href="manifest.json">', '<link rel="manifest" href="/algerie/manifest.json">')
s = rep(s, 'href="favicon-32.png"', 'href="/algerie/favicon-32.png"')
s = s.replace('apple-touch-icon.png', '/algerie/apple-touch-icon.png')
s = rep(s, '<meta name="apple-mobile-web-app-title" content="InTheAir">', '<meta name="apple-mobile-web-app-title" content="AlgérieInTheAir">')
s = rep(s, "navigator.serviceWorker.register('sw.js')", "navigator.serviceWorker.register('/algerie/sw.js',{scope:'/algerie/'})")
s = re.sub(r'<script defer src="[^"]*/data/mesure\.js[^>]*></script>', '', s)  # mesure Matomo propre à MetropoleInTheAir
s = rep(s, "'ita-inst-x'", "'ita-inst-x-dz'", 2)
# invitation à installer : nom de l'appli
s = re.sub(r'(var TX=\{.*?\};)', lambda m: m.group(1).replace('MetropoleInTheAir', 'AlgérieInTheAir'), s, count=1, flags=re.S)
s = '<!-- FICHIER FABRIQUÉ par tools/algerie_app/build.py à partir de index.html : ne pas modifier à la main -->\n' + s
open(os.path.join(ROOT, 'algerie', 'index.html'), 'w', encoding='utf-8').write(s)
print('algerie/index.html', len(s))
