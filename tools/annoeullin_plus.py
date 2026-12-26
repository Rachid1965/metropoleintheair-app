"""Fabrique <annoeullin-app>/ma-ville/, servi sur https://annoeullin.metropoleintheair.com/ma-ville/ (démo « Ma ville » d'Annœullin) : appli AnnoeullinInTheAir + module Ma ville de la démo de Dunkerque, adapté.
Usage : python3 tools/annoeullin_plus.py <dossier annoeullin-app>"""
import json, os, re, shutil, sys
S = sys.argv[1].rstrip('/'); D = S + '/ma-ville'; os.makedirs(D, exist_ok=True)
for f in os.listdir(S):
    if f.endswith(('.png', '.svg', '.js', '.json')) and f != 'sw.js': shutil.copy(f'{S}/{f}', D)
def R(s, a, b, n=1):
    assert s.count(a) >= n, a[:90]; return s.replace(a, b)
VJ, VS = 16, 'v16'
# --- page
h = open(S + '/index.html').read()
h = re.sub(r'<script>window\.ITA_A11Y=\{[^<]*</script>\n?<script src="https://app\.metropoleintheair\.com/data/a11y/a11y\.js[^"]*" defer></script>\n?', '', h)
h = R(h, '<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">')
h = re.sub(r"(var h=location\.hostname\.split\('\.'\)\[0\],)k=[^;]*?,m='navigateur'", r"\1k='annoeullin-plus',m='navigateur'", h)
assert "k='annoeullin-plus'" in h
h = R(h, '</body>', f'''<script>(function(){{var f="complete";try{{var q=new URLSearchParams(location.search).get("formule");if(q==="ville"||q==="complete"){{sessionStorage.setItem("mva_formule",q)}}f=sessionStorage.getItem("mva_formule")||f}}catch(e){{}}window.MV_FORMULE=f}})()</script>
<script src="maville.js?v={VJ}" defer></script>
</body>''')
h = R(h, '<script src="maville.js?v=', '<script src="notif.js?v=2" defer></script>\n<script src="maville.js?v=')
h = R(h, '<script src="notif.js?v=2" defer></script>', '<script>window.ITA_A11Y={app:"annoeullin",nom:"AnnoeullinInTheAir – Ma ville"}</script>\n<script src="https://app.metropoleintheair.com/data/a11y/a11y.js?v=2" defer></script>\n<script src="notif.js?v=2" defer></script>')
# le service worker est enregistré par OneSignal (même fichier sw.js, avec ses paramètres) : l'appli ne l'enregistre pas elle-même
h = R(h, "navigator.serviceWorker.register('sw.js',{scope:'./'}).then(reg=>", "navigator.serviceWorker.getRegistration('./').then(r=>r||Promise.reject('pas encore de service worker')).then(reg=>")
# démo « Ma ville » : beffroi dessiné à la place du blason (le blason viendra avec l'accord de la ville)
h = R(h, """src="https://upload.wikimedia.org/wikipedia/commons/b/b7/Blason_Annoeullin_59.svg" alt="Blason d'Annœullin" onerror="this.onerror=null;this.src='blason.svg'\"""", 'src="beffroi.svg" alt="Beffroi d\'Annœullin"')
h, _n = re.subn(r'<div>Blason : Manassas,.*?</a>\. Beffroi : dessin original MetropoleInTheAir\.</div>', '<div>Beffroi : dessin original MetropoleInTheAir.</div>', h); assert _n == 1
h = R(h, '"Blason : Manassas,":["Coat of arms', '"Beffroi : dessin original MetropoleInTheAir.":["Belfry: original drawing by MetropoleInTheAir.","Belfort: eigen tekening van MetropoleInTheAir."],"Blason : Manassas,":["Coat of arms')
h = R(h, '"Blason : Manassas,":["Wappen', '"Beffroi : dessin original MetropoleInTheAir.":["Belfried: eigene Zeichnung von MetropoleInTheAir.","Torre: dibujo original de MetropoleInTheAir."],"Blason : Manassas,":["Wappen')
# démo « Ma ville » : pas de « Ventes privées » (rubrique, type d'événement, pop-up d'annonce) ; l'appli publique les garde
h = R(h, '<details class="sec vp" id="ventes"', '<style>#ventes{display:none!important}</style>\n <details class="sec vp" id="ventes"')
h = R(h, '<option value="vp">Ventes privées</option>', '')
h = R(h, "if(!a||!a.actif||!a.id)return;", "if(!a||!a.actif||!a.id||/^vp/.test(a.id))return;")
open(D + '/index.html', 'w').write(h)
# --- notifications : appli OneSignal propre à Annœullin
o = open('dunkerque-plus/notif.js').read()
o = R(o, '31508742-3c0b-44d1-b0d6-670c772b4aa6', 'f5a141d4-6afa-46b7-a5ba-00f412d9aa22')
o = o.replace('dunkerque-plus/sw.js', 'ma-ville/sw.js').replace('/dunkerque-plus/', '/ma-ville/').replace('Dunkerque', 'Annœullin')
assert 'dunkerque' not in o and 'unkerque' not in o
open(D + '/notif.js', 'w').write(o)
s = "try{importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js')}catch(e){}\n" + open(S + '/sw.js').read()
s = re.sub(r"const V='aac-v\d+'.*", f"const V='aap-{VS}';const CORE=['./','./index.html','./config.js','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png','./beffroi.svg','./ajouts.json','./maville.js','./notif.js'];", s, count=1).replace("'aac-'", "'aap-'").replace('live|ajouts|annonces|selection', 'live|ajouts|annonces|selection|transport|services')
s = R(s, r"/^\/(cadeau|ma-ville)(\/|$)/.test", r"/\/cadeau(\/|$)/.test")  # l'exclusion de ma-ville ne vaut que pour l'appli publique
assert "startsWith('aap-')" in s and s.count('const CORE') == 1
open(D + '/sw.js', 'w').write(s)
m = json.load(open(S + '/manifest.json')); m['name'] = 'AnnoeullinInTheAir – Ma ville (démo)'
json.dump(m, open(D + '/manifest.json', 'w'), ensure_ascii=False, indent=1)
# --- module Ma ville
v = open('dunkerque-plus/maville.js').read()
v = R(v, 'démo InTheAir pour Dunkerque', 'démo InTheAir pour Annœullin (fabriqué par tools/annoeullin_plus.py à partir de dunkerque-plus/maville.js)')
v = R(v, "/data/transport/dunkerque'", "/data/transport/annoeullin'").replace("RT='https://gtfs.bus-tracker.fr/gtfs-rt/dunkerque/'", "RT='https://proxy.transport.data.gouv.fr/resource/ilevia-lille-gtfs-rt'")
v = R(v, 'data/annonces/dunkerque-plus.json', 'data/annonces/annoeullin-plus.json')
v = re.sub(r"var GAS='[^']*';/\*.*?\*/", "var GAS='https://script.google.com/macros/s/AKfycbyl0OyBj4_U3AbMJtK2hViBZWT2fhtJJaZS9l0LQv3qZV657fevkI1XLsVDm6p9gkRf/exec';/* tableau Google d'Annœullin (ne jamais pointer vers celui de Dunkerque) */", v)
v = R(v, '/data/services/dunkerque.json', '/data/services/annoeullin.json').replace('[51.0343,2.3768]', '[50.5313,2.9340]').replace("'mv_mode'", "'mva_mode'").replace("'mv_vote_'", "'mva_vote_'").replace('dunkerque-plus', 'annoeullin-plus').replace('#eaf5f8', '#fdf6e6').replace('#eef4f6', '#f6efe6')
def D5(k, l):  # remplace une ligne de textes en 5 langues
    global v
    v, n = re.subn(r"(?m)^ " + k + r":\[.*\],?$", lambda _: ' ' + k + ':' + json.dumps(l, ensure_ascii=False) + ',', v); assert n == 1, k
D5('gratuit', ['Arrêts ilévia à Annœullin et autour : Don, Sainghin, Bauvin, Provin, Seclin…', 'ilévia stops in Annœullin and nearby: Don, Sainghin, Bauvin, Provin, Seclin…', 'ilévia-haltes in Annœullin en omgeving: Don, Sainghin, Bauvin, Provin, Seclin…', 'ilévia-Haltestellen in Annœullin und Umgebung: Don, Sainghin, Bauvin, Provin, Seclin…', 'Paradas ilévia en Annœullin y alrededores: Don, Sainghin, Bauvin, Provin, Seclin…'])
D5('cherche', ["Nom de l'arrêt (ex. : Annœullin, Gare…)", 'Stop name (e.g. Annœullin, Gare…)', 'Naam van de halte (bv. Annœullin, Gare…)', 'Haltestelle (z. B. Annœullin, Gare…)', 'Nombre de la parada (p. ej. Annœullin, Gare…)'])
D5('src', ['Horaires et temps réel : ilévia – Métropole européenne de Lille (données ouvertes).', 'Timetables and live data: ilévia – Lille European Metropolis (open data).', 'Dienstregeling en live: ilévia – Métropole européenne de Lille (open data).', 'Fahrpläne und Echtzeit: ilévia – Métropole européenne de Lille (offene Daten).', 'Horarios y tiempo real: ilévia – Métropole européenne de Lille (datos abiertos).'])
D5('cud', ['Ou directement sur le site de la mairie ↗', 'Or directly on the town hall website ↗', 'Of rechtstreeks op de site van het gemeentehuis ↗', 'Oder direkt auf der Website des Rathauses ↗', 'O directamente en la web del ayuntamiento ↗'])
D5('demo', ['Démo : le signalement arrive chez InTheAir. En service, il irait directement à la mairie.', 'Demo: the report goes to InTheAir. In service, it would go straight to the town hall.', 'Demo: de melding gaat naar InTheAir. In gebruik gaat ze rechtstreeks naar het gemeentehuis.', 'Demo: Die Meldung geht an InTheAir. Im Betrieb ginge sie direkt ans Rathaus.', 'Demo: el aviso llega a InTheAir. En servicio, iría directamente al ayuntamiento.'])
v = R(v, " fermer:['Fermer'", " mai:['La mairie','Town hall','Gemeentehuis','Rathaus','El ayuntamiento'],\n fermer:['Fermer'")
SIG = 'https://demarchesenligne.annoeullin.fr/nous-signaler-un-probleme-0'
v = v.replace('https://signalements.cud.fr/', SIG).replace('>signalements.cud.fr<', '>site de la mairie<').replace('[Démo Dunkerque]', '[Démo Annœullin]').replace('DunkerqueInTheAir (démo Ma ville)', 'AnnoeullinInTheAir (démo Ma ville)')
J = lambda x: json.dumps(x, ensure_ascii=False)
v, n = re.subn(r'(?m)^var DEM=.*$', lambda _: 'var DEM=' + J([
 ['👤', 'Mon compte et mes démarches (mairie)', 'https://demarchesenligne.annoeullin.fr/'], ['🪪', "Carte d'identité et passeport", 'https://annoeullin.fr/carte-nationale-didentite-et-passeport'],
 ['👨‍👩‍👧', 'Portail famille', 'https://portalssl.agoraplus.fr/annoeullin/portail_display.home'], ['🍽️', 'Menus de la cantine', 'https://annoeullin.fr/restauration-scolaire'],
 ['🗑️', 'Jours de collecte des déchets (MEL)', 'https://www.lillemetropole.fr/ramassage-jours-heures-bacs-poubelles'], ['🛠️', 'Signaler un problème (site de la mairie)', SIG],
 ['🎟️', 'Billetterie de la ville', 'https://www.billetweb.fr/pro/annoeullin'], ['🗳️', 'Consultations citoyennes', 'https://annoeullin.fr/consultations-citoyenne'],
 ['✉️', 'Écrire à la mairie', 'https://annoeullin.fr/nous-contacter'], ['🇫🇷', 'Service-Public.fr (papiers, état civil…)', 'https://www.service-public.fr/']]) + ';\nvar MAI=' + J([
 ['🏛️', 'Accueil, état civil, élections', "Grand'Place", '03 20 90 41 41'], ['👮', 'Police municipale', '', '03 20 90 41 59'], ['🏗️', 'Urbanisme', '', '03 20 90 41 57'],
 ['🤝', 'CCAS', '', '03 20 90 41 55'], ['🧒', 'Jeunesse et enfance', '', '03 20 90 41 64'], ['🏠', 'Location de salles', '', '03 20 90 41 62'],
 ['🔧', 'Services techniques', '102 C route de Don', '03 20 90 41 20'], ['📚', 'Médiathèque François-Mitterrand', 'boulevard Léon-Blum', '03 20 16 15 90'],
 ['👶', "Petite enfance, Graines d'éveil", 'rue Françoise-Dolto', '03 20 85 45 36'], ['🗑️', 'Déchets (MEL, appel gratuit)', '', '0 800 711 771']]) + ';', v); assert n == 1
v, n = re.subn(r'(?m)^var APPS=.*$', lambda _: 'var APPS=' + J([
 ['🚌', 'ilévia – itinéraires et titres de transport', 'https://www.ilevia.fr/'], ['🚆', 'TER Hauts-de-France', 'https://www.ter.sncf.com/hauts-de-france'], ['🏙️', 'Métropole européenne de Lille', 'https://www.lillemetropole.fr/'], ['📘', "Page Facebook de la ville", 'https://www.facebook.com/Ville-dAnnoeullin-page-671498446288468/']]) + ';', v); assert n == 1
v = R(v, "[['bus','🚌'],['srv','📍'],['sig','🛠️'],['act','📰'],['son','🗳️'],['dem','📋'],['app','📲']]", "[['mai','☎️'],['dem','📋'],['sig','🛠️'],['act','📰']].concat(GAS?[['son','🗳️']]:[],[['bus','🚌'],['srv','📍'],['app','📲']])")
HO = ['Lundi à jeudi : 8 h 30 – 12 h et 13 h 30 – 17 h. Vendredi : 13 h 30 – 17 h. Samedi : 9 h 30 – 12 h (état civil et urbanisme, sauf vacances scolaires).', 'Monday to Thursday: 8.30 am – 12 pm and 1.30 – 5 pm. Friday: 1.30 – 5 pm. Saturday: 9.30 am – 12 pm (registry and planning, except school holidays).', 'Maandag tot donderdag: 8.30 – 12 u en 13.30 – 17 u. Vrijdag: 13.30 – 17 u. Zaterdag: 9.30 – 12 u (burgerlijke stand en stedenbouw, niet in schoolvakanties).', 'Montag bis Donnerstag: 8.30 – 12 Uhr und 13.30 – 17 Uhr. Freitag: 13.30 – 17 Uhr. Samstag: 9.30 – 12 Uhr (Standesamt und Bauamt, außer in den Schulferien).', 'De lunes a jueves: 8.30 – 12 h y 13.30 – 17 h. Viernes: 13.30 – 17 h. Sábado: 9.30 – 12 h (registro civil y urbanismo, salvo vacaciones escolares).']
v = R(v, " '<div class=\"mvP mvL\" id=\"mvP_app\">", " '<div class=\"mvP mvL\" id=\"mvP_mai\"><h4>🏛️ '+t('mai')+'</h4><div class=\"n\">🕒 '+esc(" + J(HO) + "[i])+'</div>'+MAI.map(function(x){return '<a href=\"tel:'+x[3].replace(/\\s/g,'')+'\"><span>'+x[0]+'</span><span style=\"font-size:14.5px\">'+esc(x[1])+(x[2]?'<br><small style=\"color:var(--muted)\">'+esc(x[2])+'</small>':'')+'</span><b style=\"margin-left:auto;white-space:nowrap\">'+x[3]+'</b></a>'}).join('')+'</div>'+\n '<div class=\"mvP mvL\" id=\"mvP_app\">")
v = R(v, '.mvL a:after{content:"↗"', '#maville>summary .c:empty{display:none}#maville>summary:after{margin-left:auto}#mvP_mai a:after{content:"📞"!important;margin-left:6px!important}.mvL a:after{content:"↗"')
v = R(v, "['sig','act','son','dem'].indexOf(cur)", "['sig','act','son','dem','mai'].indexOf(cur)")
v = R(v, "function norm(s){return String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()}", "function norm(s){return String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/œ/g,'oe')}")
reste = [v[max(0, x.start()-40):x.end()+40] for x in re.finditer(r"[Dd]unkerque(?!-plus/maville)|DK'?BUS|\bCUD\b|Malo", v)]
print('restes :', reste)
open(D + '/maville.js', 'w').write(v)
t = open('dunkerque-plus/stats.html').read().replace('DunkerqueInTheAir', 'AnnoeullinInTheAir').replace('Dunkerque<b>', 'Annoeullin<b>').replace('dunkerque-plus', 'annoeullin-plus').replace('#16414d', '#8f1220').replace('#2c7e9a', '#c0392b').replace('#ffda6f', '#f2c230').replace('#cfe3ea', '#f6dfe0')
open(D + '/stats.html', 'w').write(t)
