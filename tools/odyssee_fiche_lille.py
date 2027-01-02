#!/usr/bin/env python3
"""Fiche pratique d'Odyssée pour MetropoleInTheAir-Lille (2/01/2027, demande de Christophe :
« tout ce que tu peux apprendre à Odyssée pour qu'elle réponde avec précision »).

Écrit lille/odyssee.txt à partir des données de l'appli. Le serveur du tchat (réglage « fiche ») la lit
toutes les 30 minutes et l'ajoute aux données d'Odyssée. Aucune donnée personnelle, aucune note ni avis.
Lancé par tools/lille_build.py (3 fois par jour)."""
import json, re
from pathlib import Path

R = Path(__file__).resolve().parent.parent
D = R / 'data'


def lit(p, defaut=None):
    try:
        return json.loads((R / p).read_text(encoding='utf-8'))
    except Exception:
        return defaut


def js_tab(nom, texte):
    """Lit un tableau JavaScript simple « var NOM=[...]; » de lille/maville.js."""
    m = re.search(r'var ' + nom + r'=(\[.*?\]);', texte, re.S)
    if not m:
        return []
    s = re.sub(r'IOS\?("[^"]*"):("[^"]*")', r'\2', m.group(1))  # iléwatt : on garde le lien Android
    s = s.replace("'", '"')
    try:
        return json.loads(s)
    except Exception:
        out = []
        for x in re.findall(r'\[([^\[\]]+)\]', m.group(1)):
            parts = re.findall(r'"([^"]*)"|\'((?:[^\'\\]|\\.)*)\'', x)
            out.append([a or b for a, b in parts])
        return out


L = []
a = L.append

a("## FICHE PRATIQUE DE L'APPLI (à jour, tirée de l'appli elle-même)")
a("""COMMENT RÉPONDRE AVEC CETTE FICHE
- Services, démarches, déchets, transports, culture, sport : réponds avec les noms et les liens officiels ci-dessous, tels quels. Ne fabrique jamais un lien ou un numéro.
- Quand une commune est citée, privilégie ce qui est dans cette commune, puis dans les communes voisines.
- Pour l'état en direct (prochains métros et bus, qualité de l'air du jour, bornes libres), renvoie vers la rubrique de l'appli qui l'affiche.
- Tu ne peux pas faire de démarche à la place de quelqu'un : donne le bon lien.
- L'appli est indépendante : elle n'est éditée ni par la Métropole Européenne de Lille ni par une commune.""")

a("""
### L'APPLI, RUBRIQUE PAR RUBRIQUE
- « Où ? » (en haut) : toute la métropole, un des 8 territoires, puis une commune du territoire. Tout le reste suit ce choix : la commune d'abord, puis les communes voisines (6 km).
- Le jour / La nuit : La nuit regroupe les soirées, concerts et sorties du soir.
- L'Agenda : les rendez-vous jour par jour sur 30 jours, puis les grands rendez-vous de l'année mois par mois. Filtres dans « Plus de choix » : jour, moment, type, gratuit, en famille, sans barrière de langue.
- En cours : expositions et animations qui durent plusieurs jours.
- Géolocalisation : le plan des lieux de sortie des 30 prochains jours.
- Sport et loisirs : piscines, patinoires, escalade, golf, équitation, tennis et padel, bowling, nature… avec la distance depuis la commune choisie.
- Où manger / Où dormir : notre sélection de restaurants et d'hôtels.
- Ma ville (quand une commune est choisie) : métro, tram et bus en temps réel (chercher un arrêt ou « Autour de moi »), services utiles sur une carte (mairies, pharmacies, La Poste, police, hôpitaux, bibliothèques, toilettes, déchèteries, bornes de recharge, V'Lille, parkings), signaler un problème (bientôt, avec les mairies partenaires), actualités de la MEL, démarches, déchets, culture, autres applis.
- Environnement (quand une commune est choisie) : qualité de l'air du jour et de demain pour la commune (Atmo Hauts-de-France), déchets et tri, sorties nature et réparation, se déplacer autrement, énergie et logement.
- Mes envies : choisir ses centres d'intérêt pour des idées de sorties.
- Profils à la première ouverture : Habitant (choisit sa commune), Touriste, Noctambule. On peut changer avec le bouton en bas de l'écran.
- 5 langues : français, anglais, néerlandais, allemand, espagnol. Gratuit, sans inscription, sans pub. On peut l'installer sur le téléphone (bouton « Partagez l'application » pour l'envoyer à quelqu'un).""")

# Territoires
T = lit('tools/lille/territoires.json', {}) or {}
if T:
    a("\n### LES 8 TERRITOIRES DE LA MÉTROPOLE ET LEURS COMMUNES (95 communes)")
    for k, t in T.items():
        a(f"- {t.get('n','')} : {t.get('c','')}")

# Ma ville : démarches, culture, applis (lus dans lille/maville.js pour rester identiques à l'appli)
mv = (R / 'lille' / 'maville.js').read_text(encoding='utf-8') if (R / 'lille' / 'maville.js').exists() else ''
for nom, titre in (('DEM', 'DÉMARCHES (liens officiels)'), ('CUL', 'CULTURE'), ('APPS', 'AUTRES APPLIS UTILES')):
    tab = js_tab(nom, mv)
    if tab:
        a(f"\n### {titre}")
        for x in tab:
            if len(x) >= 3 and 'iléwatt' in x[1]:
                a(f"- {x[1]} : Android https://play.google.com/store/search?q=il%C3%A9watt&c=apps ; iPhone https://apps.apple.com/fr/app/il%C3%A9watt/id6478115359")
            elif len(x) >= 3:
                a(f"- {x[1]} : {x[2]}")

# Déchets, mobilité, énergie (réglages de l'Environnement)
du = lit('data/durable/mel.json', {}) or {}
for cle, titre in (('dechets', 'DÉCHETS ET TRI'), ('mobilite', 'SE DÉPLACER'), ('energie', 'ÉNERGIE ET LOGEMENT')):
    if du.get(cle):
        a(f"\n### {titre}")
        for x in du[cle]:
            lib = x[1].get('fr', '') if isinstance(x[1], dict) else x[1]
            a(f"- {lib} : {x[2]}")
a("- Numéro déchets de la MEL (appel gratuit) : 0 800 711 771")
a("- Métro, tram et bus ilévia : horaires en temps réel dans Ma ville > Métro, tram et bus (on cherche son arrêt).")

# Actualités MEL
an = lit('lille/annonces-mel.json', {}) or {}
if an.get('actus'):
    a("\n### DERNIÈRES ACTUALITÉS DE LA MEL (titres)")
    for x in an['actus']:
        a(f"- {x.get('date','')} · {x.get('titre','')} : {x.get('lien','')}")

# Restaurants des communes (en plus de la sélection du guide déjà fournie)
sel = lit('data/selection/mel_communes.json', {}) or {}
C = {}
g = (R / 'lille' / 'guide-data.js')
if g.exists():
    try:
        s = g.read_text(encoding='utf-8')
        G, _ = json.JSONDecoder().raw_decode(s[s.index('{'):])
        C = {k: v[0] for k, v in (G.get('C') or {}).items()}
        a("\n### RESTAURANTS PAR COMMUNE (notre sélection ; jours d'ouverture non fournis)")
        for k, lst in sorted((G.get('R') or {}).items(), key=lambda kv: C.get(kv[0], kv[0])):
            for r in lst:
                a(f"- [{C.get(k, k)}] {r[0]} – {r[1]} – {r[2]}")
    except Exception as e:
        print('guide-data', e)
if not C and sel.get('communes'):
    a("\n### RESTAURANTS PAR COMMUNE (notre sélection ; jours d'ouverture non fournis)")
    for k, lst in sel['communes'].items():
        for r in lst:
            a(f"- [{k}] {r.get('n','')} – {r.get('a','')} – {r.get('fr','')}")
if sel.get('communes_sans_adresse'):
    a("Communes sans adresse retenue pour l'instant : proposer les communes voisines.")

# Sport et loisirs
sp = lit('data/sport/lille.json', {}) or {}
CAT = {'piscine': 'piscine', 'raquettes': 'tennis/padel/squash', 'golf': 'golf', 'glisse': 'patinoire/skate/roller', 'escalade': 'escalade/accrobranche',
       'nautique': 'activités nautiques', 'equitation': 'équitation', 'nature': 'randonnée/parcours', 'loisirs': 'bowling/karting/loisirs'}
if sp.get('lieux'):
    a("\n### SPORT ET LOISIRS (équipements ouverts au public ; horaires à vérifier)")
    for x in sorted(sp['lieux'], key=lambda x: (x.get('c', ''), x.get('n', ''))):
        cats = '/'.join(CAT.get(c, c) for c in x.get('cat', []))
        a(f"- [{x.get('c','')}] {x.get('n','')} ({cats}) – {x.get('a','')}" + (f" – {x['u']}" if x.get('u') else ''))

# Services essentiels : mairies, déchèteries, hôpitaux, police (le reste est sur la carte de Ma ville)
sv = lit('data/services/mel.json', {}) or {}
NOMS = {'mairie': 'MAIRIES', 'decheterie': 'DÉCHÈTERIES', 'sante': 'HÔPITAUX ET CLINIQUES', 'police': 'POLICE'}
if sv.get('lieux'):
    for typ, titre in NOMS.items():
        l = [x for x in sv['lieux'] if x[0] == typ]
        if not l:
            continue
        a(f"\n### {titre} (OpenStreetMap ; horaires à vérifier)")
        vus = set()
        for x in sorted(l, key=lambda x: (x[11] if len(x) > 11 else '', x[1] or '')):
            com = x[11] if len(x) > 11 else ''
            cle = (x[1], com)
            if cle in vus or not x[1]:
                continue
            vus.add(cle)
            bits = [f"[{com}] {x[1]}"]
            if x[4]:
                bits.append(x[4])
            if x[6]:
                bits.append('horaires : ' + x[6])
            if x[7]:
                bits.append('tél. ' + x[7])
            a('- ' + ' – '.join(bits))
    a("Pharmacies, La Poste, bibliothèques, toilettes, parkings, V'Lille, bornes de recharge : carte dans Ma ville > Services utiles.")

out = R / 'lille' / 'odyssee.txt'
txt = '\n'.join(L) + '\n'
out.write_text(txt, encoding='utf-8')
print('fiche Odyssée :', len(txt), 'caractères,', len(L), 'lignes')
