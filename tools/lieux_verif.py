#!/usr/bin/env python3
"""Contrôle des lieux du guide (data/guide/<édition>.json, clé P : {clé: [nom, quartier, lat, lon]}).

Demande de Christophe (21/12/2026) : « Il est important pour notre crédibilité de gérer ce genre de souci… en temps réel.
Cela doit être une de nos devises. » Un lieu mal placé sur la carte ou dans « Y aller » se corrige dès qu'il est repéré.

Pour chaque lieu, le nom est cherché dans OpenStreetMap (Photon, puis Nominatim en secours, une requête par seconde au plus),
autour du centre de son quartier (jamais autour du point déjà enregistré, pour ne pas se confirmer soi-même).
  - « ok »         : le point enregistré est à moins de 250 m du lieu trouvé ;
  - « corrigé »    : nom trouvé sans ambiguïté (nom très proche, même ville), à plus de 250 m : le point est remplacé
                     (l'ancien est gardé dans le rapport) ;
  - « à vérifier » : écart mais résultat incertain, ou lieu introuvable : un humain (ou la tâche planifiée) tranche.
Rapport : data/guide/_lieux_verif.json (mémoire : un lieu déjà vérifié et inchangé n'est pas recherché de nouveau).
Usage : python3 tools/lieux_verif.py [--corriger] [--max N] [--tout]
"""
import json, math, re, sys, time, unicodedata, urllib.parse, urllib.request, datetime
from pathlib import Path

D = Path(__file__).resolve().parent.parent / 'data' / 'guide'
RAP = D / '_lieux_verif.json'
UA = 'MetropoleInTheAir-lieux/1.0 (contact@metropoleintheair.com)'
CORRIGER = '--corriger' in sys.argv
TOUT = '--tout' in sys.argv
REVOIR = '--revoir' in sys.argv  # recherche de nouveau les lieux « à vérifier »
MAX = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 400
VILLE = {'lille': 'France', 'paris': 'Paris', 'londres': 'London', 'bruxelles': 'Bruxelles', 'lyon': 'Lyon', 'strasbourg': 'Strasbourg',
         'nantes': 'Nantes', 'toulouse': 'Toulouse', 'bordeaux': 'Bordeaux', 'montpellier': 'Montpellier', 'newyork': 'New York'}
MOTS_VIDES = set('le la les l de du des d et a au aux en the of and salle theatre théâtre espace centre center centre culturel'.split())


def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('œ', 'oe').replace('&', ' et ')
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def mots(s):
    return {m for m in norm(s).split() if m not in MOTS_VIDES and len(m) > 1}


def proche(a, b):
    """Part des mots significatifs du nom enregistré retrouvés dans le nom OSM (et inversement)."""
    A, B = mots(a), mots(b)
    if not A or not B: return 0.0
    c = len(A & B)
    return min(c / len(A), c / len(B)) if c else 0.0


GENERIQUES = set('conservatoire place gymnase mediatheque bibliotheque eglise temple chapelle parc jardin stade piscine mairie hotel ville marche halle halles auditorium cinema musee gare port plage parvis square esplanade grand grande nouveau'.split())


def variantes(nom):
    """Formes du nom à essayer, de la plus complète à la plus courte."""
    v = [nom]
    for coupe in (r'\s*\(.*?\)', r'\s+[–—-]\s+.*$', r',.*$', r'^.*?\s+[–—-]\s+'):
        x = re.sub(coupe, '', nom).strip()
        if x and x not in v and len(mots(x)) >= 1:
            v.append(x)
    return v


def generique(nom):
    """Nom fait seulement de mots courants (« Conservatoire », « Place des Martyrs… ») : homonymes fréquents d'une ville à l'autre."""
    m = mots(nom)
    return not m or all(x in GENERIQUES or x.isdigit() for x in m) or (len(m) <= 2 and len(m & GENERIQUES) >= 1 and len(norm(nom)) < 14)


def meme_ville(ed, c0, cand):
    """Éditions faites de communes (Lille, Montpellier) : la commune OSM doit être celle du quartier."""
    if ed not in ('lille', 'montpellier') or not cand[3]: return True
    return norm(c0[0]) in norm(cand[3]) or norm(cand[3]) in norm(c0[0])


def dist(a, b, c, d):
    p = math.pi / 180
    h = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 6371000 * 2 * math.asin(math.sqrt(h))


_dern = [0.0]


def get(url):
    attente = 1.1 - (time.time() - _dern[0])
    if attente > 0: time.sleep(attente)
    _dern[0] = time.time()
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'fr'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode('utf-8'))


def requete(nom):
    q = re.sub(r'\s*[–—-]\s*', ' ', nom)
    q = re.sub(r'[()]', ' ', q)
    return re.sub(r'\s+', ' ', q).strip()


def chercher(nom, lat0, lon0, ville):
    """Candidats OSM [(nom, lat, lon, ville, source)] autour du centre du quartier."""
    out = []
    try:
        u = 'https://photon.komoot.io/api/?' + urllib.parse.urlencode({'q': requete(nom), 'lat': lat0, 'lon': lon0, 'limit': 5, 'location_bias_scale': 0.5})
        for f in get(u).get('features', []):
            p, (lo, la) = f['properties'], f['geometry']['coordinates']
            out.append((p.get('name') or '', la, lo, p.get('city') or p.get('county') or '', 'photon'))
    except Exception as e:
        print('  photon :', e)
    if not any(proche(nom, c[0]) >= 0.6 for c in out):
        try:
            vb = '%f,%f,%f,%f' % (lon0 - 0.25, lat0 + 0.18, lon0 + 0.25, lat0 - 0.18)
            u = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': requete(nom) + ', ' + ville, 'format': 'jsonv2', 'limit': 5, 'viewbox': vb, 'bounded': 1})
            for r in get(u):
                out.append((r.get('name') or r.get('display_name', '').split(',')[0], float(r['lat']), float(r['lon']), '', 'nominatim'))
        except Exception as e:
            print('  nominatim :', e)
    return out


def place_txt(t, k, la, lo):
    """Remplace les coordonnées du lieu k dans la clé P du texte JSON, sans toucher au reste."""
    i = t.index('"P":')
    m = re.compile(r'("%s"\s*:\s*\[\s*"(?:[^"\\]|\\.)*"\s*,\s*"[^"]*"\s*,\s*)(-?[\d.]+)(\s*,\s*)(-?[\d.]+)' % re.escape(k)).search(t, i)
    if not m: raise ValueError('lieu introuvable dans le fichier : ' + k)
    return t[:m.start(2)] + repr(la) + m.group(3) + repr(lo) + t[m.end(4):]


def main():
    rap = json.loads(RAP.read_text('utf-8')) if RAP.exists() else {}
    faits = modifs = 0
    resume = {'ok': 0, 'corrigé': 0, 'à vérifier': 0}
    for f in sorted(D.glob('*.json')):
        ed = f.stem
        if ed.startswith('_') or ed in ('trad', 'st'): continue
        d = json.loads(f.read_text('utf-8'))
        P, C = d.get('P') or {}, d.get('C') or {}
        R = rap.setdefault(ed, {})
        change = []
        for k, v in P.items():
            if not (isinstance(v, list) and len(v) >= 4 and isinstance(v[2], (int, float)) and isinstance(v[3], (int, float))): continue
            nom, q, la, lo = v[0], v[1], float(v[2]), float(v[3])
            sig = '%s|%.5f|%.5f' % (nom, la, lo)
            old = R.get(k)
            if old and old.get('sig') == sig and not TOUT and not (REVOIR and old.get('etat') == 'à vérifier' and not old.get('raison', '').startswith('vérifié')):
                resume[old['etat']] = resume.get(old['etat'], 0) + 1
                continue
            if faits >= MAX: continue
            faits += 1
            c0 = C.get(q)
            lat0, lon0 = (c0[1], c0[2]) if isinstance(c0, list) and len(c0) >= 3 else (la, lo)
            ville = (c0[0] if ed in ('lille', 'montpellier') and isinstance(c0, list) else VILLE.get(ed, ''))
            cands, best = [], None
            for v_nom in variantes(nom):  # « Le Bikini (Ramonville-Saint-Agne) » → « Le Bikini », « TnBA – Théâtre… » → « TnBA »…
                cands = [c for c in chercher(v_nom, lat0, lon0, ville) if dist(lat0, lon0, c[1], c[2]) < 25000]
                best = max(cands, key=lambda c: (proche(v_nom, c[0]), -dist(la, lo, c[1], c[2])), default=None)
                if best and proche(v_nom, best[0]) >= 0.5:
                    nom_q = v_nom
                    break
            else:
                nom_q = nom
            nom_eval = nom_q
            e = {'nom': nom, 'quartier': q, 'point': [la, lo], 'vu': datetime.date.today().isoformat()}
            if best and proche(nom_eval, best[0]) >= 0.5:
                ecart = dist(la, lo, best[1], best[2])
                e.update(osm=[best[0], round(best[1], 6), round(best[2], 6), best[4], best[3]], ecart_m=round(ecart), score=round(proche(nom_eval, best[0]), 2))
                autres = [c for c in cands if proche(nom_eval, c[0]) >= 0.5 and dist(best[1], best[2], c[1], c[2]) > 400]
                if ecart <= 250:
                    e['etat'] = 'ok'
                elif proche(nom_eval, best[0]) >= 0.8 and not autres and ecart < 3000 and not generique(nom_eval) and meme_ville(ed, c0, best):
                    e['etat'] = 'corrigé'
                    if CORRIGER:
                        e['ancien'] = [la, lo]
                        v[2], v[3] = round(best[1], 6), round(best[2], 6)
                        e['point'] = [v[2], v[3]]
                        change.append((k, v[2], v[3]))
                        modifs += 1
                else:
                    e['etat'] = 'à vérifier'
                    e['raison'] = ('plusieurs lieux possibles' if autres else 'nom trop courant' if generique(nom_eval) else
                                   'écart de plus de 3 km' if ecart >= 3000 else 'autre commune' if not meme_ville(ed, c0, best) else 'nom approchant seulement')
            else:
                e['etat'] = 'à vérifier'
                e['raison'] = 'introuvable dans OpenStreetMap'
                try:  # ce qu'il y a au point enregistré : aide à juger d'un coup d'œil (rue, commune)
                    r = get('https://photon.komoot.io/reverse?' + urllib.parse.urlencode({'lat': la, 'lon': lo, 'limit': 1})).get('features', [])
                    if r:
                        p = r[0]['properties']
                        e['au_point'] = ', '.join(x for x in (p.get('name'), ' '.join(y for y in (p.get('housenumber'), p.get('street')) if y), p.get('city') or p.get('county')) if x)
                        if ed in ('lille', 'montpellier') and isinstance(c0, list) and p.get('city') and norm(c0[0]) not in norm(p['city']) and norm(p['city']) not in norm(c0[0]):
                            e['raison'] = 'introuvable, et le point tombe dans une autre commune (%s)' % p['city']
                except Exception as x:
                    print('  reverse :', x)
            e['sig'] = '%s|%.5f|%.5f' % (nom, e['point'][0], e['point'][1])
            R[k] = e
            resume[e['etat']] += 1
            print('%-11s %-30s %-11s %s' % (ed, k[:30], e['etat'], ('%d m' % e['ecart_m']) if 'ecart_m' in e else e.get('raison', '')))
        for k in list(R):
            if k not in P: del R[k]
        if change:
            t = f.read_text('utf-8')  # mise en page du fichier conservée : seules les coordonnées changent
            for k, la, lo in change:
                t = place_txt(t, k, la, lo)
            json.loads(t)
            f.write_text(t, 'utf-8')
    RAP.write_text(json.dumps(rap, ensure_ascii=False, indent=1), 'utf-8')
    print('\nLieux contrôlés à ce passage : %d ; points corrigés : %d' % (faits, modifs))
    print('Bilan : ' + ', '.join('%s %d' % kv for kv in resume.items()))


if __name__ == '__main__':
    main()
