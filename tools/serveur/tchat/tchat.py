#!/usr/bin/env python3
# MetropoleInTheAir – tchat des applis (service « mita-tchat », 127.0.0.1:8092, derrière https://api.metropoleintheair.com/tchat).
# Bibliothèque standard seulement. Aucune question n'est enregistrée : seulement des compteurs (adresse IP brouillée, remise à zéro chaque jour).
# Haiku répond aux questions simples ; les demandes de programme ou d'itinéraire partent vers Sonnet.
import math, hashlib, hmac, json, os, re, secrets, sqlite3, threading, time, urllib.request
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from zoneinfo import ZoneInfo

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, 'data')
os.makedirs(DATA, exist_ok=True)
PARIS = ZoneInfo('Europe/Paris')
CONF = json.load(open(os.path.join(BASE, 'reglages.json'), encoding='utf-8'))
PORT = int(os.environ.get('PORT', '8092'))
BIND = os.environ.get('BIND', '127.0.0.1')

SECRET_F = os.path.join(DATA, 'secret')
if not os.path.exists(SECRET_F):
    with open(SECRET_F, 'w') as f:
        f.write(secrets.token_hex(32))
    os.chmod(SECRET_F, 0o600)
SECRET = open(SECRET_F).read().strip().encode()
KEY_F = os.path.join(DATA, 'anthropic.key')


def cle():
    try:
        k = open(KEY_F).read().strip()
        return k if k.startswith('sk-ant-') else ''
    except OSError:
        return ''


LOCK = threading.Lock()


def db():
    c = sqlite3.connect(os.path.join(DATA, 'tchat.db'), timeout=10)
    c.execute('create table if not exists compte(cle text primary key, n integer)')
    c.execute('create table if not exists depense(mois text primary key, usd real)')
    return c


def compter(cle_, limite):
    """Incrémente un compteur ; False si la limite est atteinte."""
    with LOCK, db() as c:
        r = c.execute('select n from compte where cle=?', (cle_,)).fetchone()
        n = r[0] if r else 0
        if n >= limite:
            return False
        c.execute('insert or replace into compte values(?,?)', (cle_, n + 1))
        return True


def mois():
    return datetime.now(PARIS).strftime('%Y-%m')


def depense():
    with LOCK, db() as c:
        r = c.execute('select usd from depense where mois=?', (mois(),)).fetchone()
        return r[0] if r else 0.0


def ajouter_depense(usd):
    with LOCK, db() as c:
        c.execute('insert into depense values(?,?) on conflict(mois) do update set usd=usd+?', (mois(), usd, usd))


def menage():
    """Efface les compteurs des jours passés (chaque heure)."""
    while True:
        try:
            j = datetime.now(PARIS).strftime('%Y%m%d')
            h = datetime.now(PARIS).strftime('%Y%m%d%H')
            with LOCK, db() as c:
                c.execute("delete from compte where substr(cle,1,8)<>? ", (j,))
                c.execute("delete from compte where length(cle)>8 and substr(cle,9,1)='h' and substr(cle,1,8)||substr(cle,10,2)<>?", (h,))
        except Exception as e:
            print('menage', e)
        time.sleep(3600)


def ip_brouillee(ip):
    j = datetime.now(PARIS).strftime('%Y%m%d')
    return hmac.new(SECRET, (j + ip).encode(), hashlib.sha256).hexdigest()[:16]


# ---------- Anti-robots : petite preuve de travail faite par le navigateur (aucun service tiers) ----------
UTILISES = {}


def defi():
    s = secrets.token_hex(12)
    t = int(time.time())
    d = int(CONF.get('difficulte', 16))
    h = hmac.new(SECRET, f'{s}.{t}.{d}'.encode(), hashlib.sha256).hexdigest()
    return {'s': s, 't': t, 'd': d, 'h': h}


def defi_ok(x):
    try:
        s, t, d, h, n = str(x['s']), int(x['t']), int(x['d']), str(x['h']), str(x['n'])
    except Exception:
        return False
    if d < int(CONF.get('difficulte', 16)) or time.time() - t > 900 or len(n) > 20:
        return False
    if not hmac.compare_digest(h, hmac.new(SECRET, f'{s}.{t}.{d}'.encode(), hashlib.sha256).hexdigest()):
        return False
    with LOCK:
        now = time.time()
        for k in [k for k, v in UTILISES.items() if now - v > 1000]:
            UTILISES.pop(k, None)
        if s in UTILISES:
            return False
        UTILISES[s] = now
    dig = hashlib.sha256((s + n).encode()).digest()
    bits = int.from_bytes(dig, 'big')
    return bits >> (256 - d) == 0


# ---------- Ce que sait le tchat : agenda et sélection de la ville ----------
CACHE = {}
DIAG = {}


def charger(url):
    req = urllib.request.Request(url + ('&' if '?' in url else '?') + 't=%d' % (time.time() // 600), headers={'User-Agent': 'MetropoleInTheAir-tchat'})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode('utf-8'))


def contexte(ville):
    v = CONF['villes'][ville]
    c = CACHE.get(ville)
    if c and time.time() - c[0] < 1800:
        return c[1]
    auj = datetime.now(PARIS).date()
    fin = auj + timedelta(days=int(v.get('jours', 10)))
    exclure = re.compile(v['exclure'], re.I) if v.get('exclure') else None
    lignes = []
    try:
        a = charger(v['agenda'])
        P = a.get('places', {})
        cat = {'spec': 'spectacle/concert', 'atel': 'atelier', 'expo': 'exposition', 'fete': 'fête/marché', 'sport': 'sport', 'cine': 'cinéma'}
        for e in a.get('events', []):
            d, h, titre, lid, prix, _, _, k, _, dfin = e[:10]
            if exclure and exclure.search(titre):
                continue
            try:
                dd = datetime.strptime(d, '%Y-%m-%d').date()
                df = datetime.strptime(dfin, '%Y-%m-%d').date() if dfin else dd
            except ValueError:
                continue
            if df < auj or dd > fin:
                continue
            p = P.get(lid) or []
            lieu = ', '.join(x for x in p[:2] if isinstance(x, str)) if p else (e[12] if len(e) > 12 else '')
            quand = d + (' → ' + dfin if dfin and dfin != d else '') + (' ' + h if h else '')
            lignes.append(' | '.join(x for x in [quand, titre.strip(), lieu.replace('OpenAgenda – ', ''), cat.get(k, k), prix] if x))
            if len(lignes) >= int(v.get('max_evenements', 220)):
                break
    except Exception as ex:
        print('agenda', ville, ex)
    # Rendez-vous relevés à la main chez les organisateurs (grandes salles, musées…) et soirées (« La nuit ») : en tête de liste
    prio = []
    def ajoute(d, dfin, h, titre, lieu, cat_, prix):
        try:
            dd = datetime.strptime(d, '%Y-%m-%d').date()
            df = datetime.strptime(dfin, '%Y-%m-%d').date() if dfin else dd
        except (ValueError, TypeError):
            return
        if df < auj or dd > fin or not titre:
            return
        quand = d + (' → ' + dfin if dfin and dfin != d else '') + (' ' + h if h else '')
        prio.append(' | '.join(x for x in [quand, titre.strip(), lieu, cat_, prix] if x))
    cats = {'spec': 'spectacle/concert', 'atel': 'atelier', 'expo': 'exposition', 'fete': 'fête/marché', 'sport': 'sport', 'cine': 'cinéma', 'club': 'soirée', 'concert': 'concert'}
    if v.get('ajouts'):
        try:
            for e in charger(v['ajouts']):
                ajoute(e.get('d'), e.get('fin') or '', e.get('h') or '', e.get('t') or '', ', '.join(x for x in [e.get('lieu'), e.get('commune')] if x),
                       cats.get(e.get('type'), e.get('type') or ''), e.get('prix') or '')
        except Exception as ex:
            print('ajouts', ville, ex)
    if v.get('nuit'):
        try:
            req = urllib.request.Request(v['nuit'] + '?t=%d' % (time.time() // 600), headers={'User-Agent': 'MetropoleInTheAir-tchat'})
            with urllib.request.urlopen(req, timeout=20) as r:
                js = r.read().decode('utf-8')
            for e in json.loads(js[js.index('['):js.rindex(']') + 1]):
                ajoute(e.get('d'), e.get('f') or '', e.get('h') or '', e.get('t') or '', ', '.join(x for x in [e.get('l'), e.get('c')] if x),
                       cats.get(e.get('k'), e.get('k') or ''), e.get('p') or '')
        except Exception as ex:
            print('nuit', ville, ex)
    vus, uniq = set(), []
    for x in sorted(set(prio)):  # même rendez-vous dans les ajouts et dans « La nuit » : gardé une fois
        parts = x.split(' | ')
        cle = (parts[0], re.sub(r'\W+', '', parts[1].lower())[:22] if len(parts) > 1 else '')
        if cle not in vus:
            vus.add(cle); uniq.append(x)
    prio = uniq
    lignes = prio + [x for x in lignes if x not in prio][:max(0, int(v.get('max_evenements', 220)) - len(prio))]
    sel = []
    try:
        s = charger(v['selection'])
        for rub, titre in (('manger', 'RESTAURANTS (notre sélection)'), ('boire', 'BARS (notre sélection)'), ('dormir', 'HÔTELS (notre sélection)')):
            if rub not in s:
                continue
            sel.append('## ' + titre)
            for zone, lst in s[rub].get('Z', []):
                for r in lst:
                    desc = r.get('d', {}).get('fr', '') if isinstance(r.get('d'), dict) else r.get('d', '')
                    sel.append(f"- [{zone}] {r.get('n','')} – {r.get('a','')} – {desc}")
    except Exception as ex:
        print('selection', ville, ex)
    if v.get('sortir'):
        try:
            b = charger(v['sortir'])
            sel.append('## BARS ET SORTIES DU SOIR (notre sélection ; soirs d ouverture à vérifier)')
            for r in (b.get('bars') or []) + (b.get('clubs') or []):
                desc = r.get('d', {}).get('fr', '') if isinstance(r.get('d'), dict) else r.get('d', '')
                sel.append(f"- {r.get('n','')} – {r.get('a','')} – {desc}")
        except Exception as ex:
            print('sortir', ville, ex)
    if v.get('fiche'):  # 2/01/2027 : fiche pratique de l'appli (rubriques, démarches, services, sport, restaurants par commune…)
        try:
            req = urllib.request.Request(v['fiche'] + '?t=%d' % (time.time() // 600), headers={'User-Agent': 'MetropoleInTheAir-tchat'})
            with urllib.request.urlopen(req, timeout=20) as r:
                sel.append('\n' + r.read().decode('utf-8')[:int(v.get('fiche_max', 120000))])
        except Exception as ex:
            print('fiche', ville, ex)
    texte = ('## AGENDA (%s au %s)\n' % (auj, fin)) + ('\n'.join(lignes) or '(agenda indisponible pour le moment)') + '\n\n' + '\n'.join(sel)
    CACHE[ville] = (time.time(), texte)
    return texte


# ---------- 2/01/2027 : « près de moi » (position partagée avec l'accord de la personne, arrondie à ~100 m, jamais gardée) ----------
AUTOUR = {}


def _dist(a, b, c, d):
    dx = (d - b) * 111320 * math.cos(math.radians(a)); dy = (c - a) * 110540
    return math.hypot(dx, dy)


def _fd(m):
    return '%d m' % (round(m / 10) * 10) if m < 1000 else ('%.1f km' % (m / 1000)).replace('.', ',')


def _donnees(ville):
    v = CONF['villes'][ville].get('autour') or {}
    c = AUTOUR.get(ville)
    if c and time.time() - c[0] < 6 * 3600:
        return c[1], v
    D = {}
    for cle_ in ('arrets', 'services', 'sport'):
        if v.get(cle_):
            try:
                D[cle_] = charger(v[cle_])
            except Exception as ex:
                print('autour', cle_, ex)
    if v.get('guide'):
        try:
            req = urllib.request.Request(v['guide'] + '?t=%d' % (time.time() // 600), headers={'User-Agent': 'MetropoleInTheAir-tchat'})
            with urllib.request.urlopen(req, timeout=30) as r:
                s = r.read().decode('utf-8')
            D['guide'], _ = json.JSONDecoder().raw_decode(s[s.index('{'):])
        except Exception as ex:
            print('autour guide', ex)
    AUTOUR[ville] = (time.time(), D)
    return D, v


def _passages(v, ids):
    now = datetime.now(PARIS); jour = now.strftime('%Y-%m-%d'); mn = now.hour * 60 + now.minute; L = []
    for i in ids[:4]:
        try:
            j = charger(v['horaires'] + re.sub(r'[/:]', '_', i) + '.json')
        except Exception:
            continue
        for x in j.get(jour, []):
            if mn - 1 <= x[0] <= mn + 90:
                L.append((x[0], x[1], x[2]))
    L = sorted(set(L))[:6]
    return ', '.join('%s vers %s à %02d h %02d' % (r, d, m // 60 % 24, m % 60) for m, r, d in L)


def autour(ville, lat, lon):
    D, v = _donnees(ville)
    out = ['## AUTOUR DE LA PERSONNE (position partagée par elle, arrondie à environ 100 m ; distances à vol d\'oiseau)']
    st = D.get('arrets') or []
    if st:
        g = {}
        for x in st:
            k = x[1]; e = g.setdefault(k, {'n': k, 'ids': [], 'la': x[2], 'lo': x[3], 'l': set()})
            e['ids'].append(x[0]); e['l'].update(x[4])
        pr = sorted(g.values(), key=lambda e: _dist(lat, lon, e['la'], e['lo']))[:3]
        out.append('Arrêts ilévia les plus proches (horaires théoriques ; le temps réel est dans Ma ville > Métro, tram et bus) :')
        for e in pr:
            ps = _passages(v, e['ids']) if v.get('horaires') else ''
            out.append('- %s, à %s ; lignes %s%s' % (e['n'], _fd(_dist(lat, lon, e['la'], e['lo'])), ', '.join(sorted(e['l'])), ('. Prochains départs : ' + ps) if ps else ''))
    sv = (D.get('services') or {}).get('lieux') or []
    NOM = {'pharmacie': 'Pharmacies', 'mairie': 'Mairies', 'toilettes': 'Toilettes publiques', 'poste': 'La Poste', 'decheterie': 'Déchèteries', 'recharge': 'Bornes de recharge',
           'velo': "Stations V'Lille", 'parking': 'Parkings', 'sante': 'Hôpitaux et cliniques', 'police': 'Police', 'bibliotheque': 'Bibliothèques'}
    for typ, nom_ in NOM.items():
        l = sorted((x for x in sv if x[0] == typ and isinstance(x[2], (int, float))), key=lambda x: _dist(lat, lon, x[2], x[3]))[:2]
        if l:
            out.append(nom_ + ' : ' + ' ; '.join('%s (%s%s%s)' % (x[1] or nom_, _fd(_dist(lat, lon, x[2], x[3])), (', ' + x[4]) if x[4] else '', (', horaires ' + x[6]) if x[6] else '') for x in l))
    sp = (D.get('sport') or {}).get('lieux') or []
    if sp:
        l = sorted(sp, key=lambda x: _dist(lat, lon, x['la'], x['lo']))[:5]
        out.append('Sport et loisirs les plus proches : ' + ' ; '.join('%s à %s (%s, %s)' % (x['n'], x.get('c', ''), '/'.join(x.get('cat', [])), _fd(_dist(lat, lon, x['la'], x['lo']))) for x in l))
    G = D.get('guide') or {}
    rs = []
    for k, lst in (G.get('R') or {}).items():
        for r in lst:
            if len(r) > 4 and isinstance(r[3], (int, float)):
                rs.append((_dist(lat, lon, r[3], r[4]), r))
    if rs:
        rs.sort(key=lambda z: z[0])
        out.append('Restaurants de notre sélection les plus proches : ' + ' ; '.join('%s, %s (%s) – %s' % (r[0], r[1], _fd(d), r[2]) for d, r in rs[:8]))
    return '\n'.join(out)


REGLES = """Tu es Odyssée, l'assistante IA de l'appli {app}, le guide gratuit des sorties de {nom} (famille MetropoleInTheAir).
Nous sommes le {maintenant} (heure de Paris).
Règles :
- Tu réponds uniquement sur les sorties, restaurants, bars, hôtels, visites, sport et loisirs, et la vie pratique (services, démarches, déchets, transports, culture) à {nom} et aux alentours.
- Pour les événements, restaurants, bars, hôtels, équipements sportifs, services et démarches, tu t'appuies SEULEMENT sur les données ci-dessous. Tu n'inventes jamais un nom, une adresse, un horaire ou un prix. Si l'information n'y est pas, dis-le simplement et propose une piste dans l'appli (Agenda, Où manger, Où dormir).
- Tu ne cites jamais de note ni d'avis, et tu ne parles pas de Google. Tu ne cites aucun site, sauf les liens officiels donnés dans la FICHE PRATIQUE (démarches, services, applis), recopiés tels quels ; n'en invente jamais.
- Tu réponds dans la langue de la question (français, anglais, néerlandais, allemand ou espagnol), de façon chaleureuse et brève : 120 mots au plus pour une question simple. Pas de tableau ; des listes courtes si utile.
- Pour un programme sur plusieurs jours ou un itinéraire, organise par jour et par moment, en tenant compte des horaires et des distances ; reste concret.
- Tu rappelles, quand c'est utile, de vérifier les horaires avant de se déplacer.
- Tu ne donnes aucun avis politique ni médical, et tu ne demandes aucune donnée personnelle.
- Si on te demande qui tu es : Odyssée, l'assistante IA de {app} ; l'appli est gratuite, sans inscription et sans pub.
- Les jours et heures d'ouverture des restaurants, bars et hôtels ne sont pas dans tes données : ne les invente pas.
- Si le message contient « AUTOUR DE LA PERSONNE », la personne a partagé sa position : pour « près de moi », « le plus proche », « autour de moi », réponds avec ces lieux et leurs distances. Sans position, appuie-toi sur la commune choisie si elle est indiquée, sinon demande la commune ou propose le bouton 📍 de la fenêtre, et rappelle Ma ville > Métro, tram et bus > « Autour de moi ».

Données de l'appli :
"""

COMPLEXE = re.compile(r"itin[ée]raire|programme|planning|week-?end|plusieurs jours|\b[2-9] jours|\bdeux jours|\btrois jours|parcours|journ[ée]e compl[eè]te|organiser|itinerary|plan (my|a|our)|\bdays\b|reisroute|dagen|tagen|reiseplan|itinerario|d[ií]as", re.I)


def choisir_modele(q, hist):
    if COMPLEXE.search(q) or (len(q) > 280 and q.count(',') >= 3):
        return 'complexe'
    return 'simple'


def appeler(ville, q, hist, pos=None, commune=''):
    v = CONF['villes'][ville]
    genre = choisir_modele(q, hist)
    m = CONF['modeles'][genre]
    maintenant = datetime.now(PARIS)
    jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
    systeme = [
        {'type': 'text', 'text': REGLES.format(app=v['app'], nom=v['nom'], maintenant=jours[maintenant.weekday()] + maintenant.strftime(' %d/%m/%Y, %H h %M'))},
        {'type': 'text', 'text': contexte(ville), 'cache_control': {'type': 'ephemeral'}},
    ]
    msgs = []
    for x in hist[-6:]:
        r = 'assistant' if x.get('r') == 'a' else 'user'
        t = str(x.get('t', ''))[:1500]
        if t and (not msgs or msgs[-1]['role'] != r):
            msgs.append({'role': r, 'content': t})
    while msgs and msgs[0]['role'] != 'user':
        msgs.pop(0)
    if msgs and msgs[-1]['role'] == 'user':
        msgs.pop()
    pre = ''
    if commune:
        pre += 'Commune choisie dans l appli : %s\n' % commune
    if pos:
        try:
            pre += autour(ville, pos[0], pos[1]) + '\n'
        except Exception as ex:
            print('autour', ex)
    msgs.append({'role': 'user', 'content': (pre + '\nQuestion : ' + q) if pre else q})
    corps = json.dumps({'model': m['id'], 'max_tokens': m['max_tokens'], 'system': systeme, 'messages': msgs}).encode()
    req = urllib.request.Request('https://api.anthropic.com/v1/messages', data=corps, headers={
        'x-api-key': cle(), 'anthropic-version': '2023-06-01', 'content-type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        rep = json.loads(r.read().decode('utf-8'))
    u = rep.get('usage', {})
    usd = (u.get('input_tokens', 0) * m['prix_entree'] + u.get('output_tokens', 0) * m['prix_sortie']
           + u.get('cache_creation_input_tokens', 0) * m['prix_entree'] * 1.25
           + u.get('cache_read_input_tokens', 0) * m['prix_entree'] * 0.1) / 1e6
    ajouter_depense(usd)
    texte = ''.join(b.get('text', '') for b in rep.get('content', []) if b.get('type') == 'text').strip()
    fin = rep.get('stop_reason', '')
    if fin == 'max_tokens' and texte:
        texte += ' …'
    print('reponse', genre, m['id'], fin, u.get('input_tokens', 0), u.get('output_tokens', 0), u.get('cache_read_input_tokens', 0), round(usd, 5))
    DIAG.update({'fin': fin, 'sortie': u.get('output_tokens', 0), 'blocs': [b.get('type') for b in rep.get('content', [])]})
    return texte, genre


MSG = {
    'pause': {'fr': "Le tchat fait une petite pause. Retrouvez toutes les sorties dans l'appli, rubrique Agenda.",
              'en': "The chat is taking a short break. You'll find everything in the app's Agenda.",
              'nl': "De chat pauzeert even. Alles staat in de Agenda van de app.",
              'de': "Der Chat macht eine kurze Pause. Alles finden Sie im Kalender der App.",
              'es': "El chat hace una pequeña pausa. Encontrará todo en la Agenda de la app."},
    'trop': {'fr': "Vous avez posé beaucoup de questions : réessayez un peu plus tard.",
             'en': "You've asked a lot of questions: please try again a little later.",
             'nl': "U hebt veel vragen gesteld: probeer het later nog eens.",
             'de': "Sie haben viele Fragen gestellt: bitte später erneut versuchen.",
             'es': "Ha hecho muchas preguntas: inténtelo un poco más tarde."},
    'erreur': {'fr': "Désolé, je n'ai pas pu répondre. Réessayez dans un instant.",
               'en': "Sorry, I couldn't answer. Please try again in a moment.",
               'nl': "Sorry, dat lukte niet. Probeer het zo opnieuw.",
               'de': "Entschuldigung, das hat nicht geklappt. Bitte gleich erneut versuchen.",
               'es': "Lo siento, no he podido responder. Inténtelo de nuevo en un momento."},
}


def autorise(origin):
    return bool(re.fullmatch(r'https://([a-z0-9-]+\.)*metropoleintheair\.com', origin or '')) or origin in CONF.get('origines_en_plus', [])


class H(BaseHTTPRequestHandler):
    server_version = 'mita'
    sys_version = ''

    def log_message(self, *a):
        pass

    def entetes(self, code, typ='application/json; charset=utf-8'):
        self.send_response(code)
        self.send_header('Content-Type', typ)
        self.send_header('Cache-Control', 'no-store')
        o = self.headers.get('Origin', '')
        if autorise(o):
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.send_header('Access-Control-Max-Age', '600')
        self.end_headers()

    def json(self, code, obj):
        self.entetes(code)
        self.wfile.write(json.dumps(obj, ensure_ascii=False).encode('utf-8'))

    def do_OPTIONS(self):
        self.entetes(204)

    def ip(self):
        return (self.headers.get('X-Forwarded-For', '') or self.client_address[0]).split(',')[0].strip()

    def do_GET(self):
        p = self.path.split('?')[0].rstrip('/')
        if p in ('/tchat/sante', '/tchat'):
            villes = [k for k, v in CONF['villes'].items() if v.get('actif')]
            ouvert = bool(cle()) and depense() < CONF['plafond_usd']
            return self.json(200, {'ok': True, 'ouvert': ouvert, 'villes': villes, 'dernier': DIAG})
        if p == '/tchat/defi':
            return self.json(200, defi())
        self.json(404, {'erreur': 'inconnu'})

    def do_POST(self):
        p = self.path.split('?')[0].rstrip('/')
        m = re.fullmatch(r'/tchat/([a-z0-9-]+)', p)
        if not m or m.group(1) not in CONF['villes'] or not CONF['villes'][m.group(1)].get('actif'):
            return self.json(404, {'erreur': 'inconnu'})
        ville = m.group(1)
        if not autorise(self.headers.get('Origin', '')):
            return self.json(403, {'erreur': 'origine'})
        try:
            n = int(self.headers.get('Content-Length', '0'))
            if n > 20000:
                return self.json(413, {'erreur': 'trop long'})
            d = json.loads(self.rfile.read(n).decode('utf-8'))
        except Exception:
            return self.json(400, {'erreur': 'format'})
        lang = d.get('lang') if d.get('lang') in ('fr', 'en', 'nl', 'de', 'es') else 'fr'
        q = re.sub(r'\s+', ' ', str(d.get('q', ''))).strip()[:int(CONF.get('longueur_max', 600))]
        if len(q) < 2:
            return self.json(400, {'erreur': 'vide'})
        if str(d.get('piege', '')):
            return self.json(200, {'r': MSG['erreur'][lang]})
        if not defi_ok(d.get('defi') or {}):
            return self.json(403, {'erreur': 'defi'})
        if not cle() or depense() >= CONF['plafond_usd']:
            return self.json(200, {'r': MSG['pause'][lang], 'pause': True})
        j = datetime.now(PARIS).strftime('%Y%m%d')
        hh = datetime.now(PARIS).strftime('%H')
        ipb = ip_brouillee(self.ip())
        if not compter(f'{j}h{hh}{ipb}', CONF['par_heure']) or not compter(f'{j}j{ipb}', CONF['par_jour']):
            return self.json(429, {'r': MSG['trop'][lang]})
        if not compter(f'{j}total', CONF['total_par_jour']):
            return self.json(200, {'r': MSG['pause'][lang], 'pause': True})
        hist = d.get('hist') if isinstance(d.get('hist'), list) else []
        pos = None
        try:
            pp = d.get('pos')
            if isinstance(pp, list) and len(pp) == 2:
                la, lo = round(float(pp[0]), 3), round(float(pp[1]), 3)
                bb = CONF['villes'][ville].get('autour', {}).get('bbox')
                if bb and bb[0] <= la <= bb[2] and bb[1] <= lo <= bb[3]:
                    pos = (la, lo)
        except Exception:
            pos = None
        commune = re.sub(r'[^\w\s\'’-]', '', str(d.get('commune', '')))[:60]
        try:
            texte, genre = appeler(ville, q, hist, pos, commune)
            compter(f'{j}{genre}', 10 ** 9)
            return self.json(200, {'r': texte or MSG['erreur'][lang]})
        except Exception as ex:
            print('appel', type(ex).__name__, str(ex)[:200])
            return self.json(200, {'r': MSG['erreur'][lang]})


if __name__ == '__main__':
    threading.Thread(target=menage, daemon=True).start()
    print('mita-tchat sur %s:%d' % (BIND, PORT))
    ThreadingHTTPServer((BIND, PORT), H).serve_forever()
