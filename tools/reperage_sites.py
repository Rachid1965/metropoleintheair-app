"""Repérage des sites des mairies de la MEL (28/12/2026, demande de Christophe) : qui les fabrique, avec quel outil,
et comment lire leur agenda automatiquement (RSS, iCal, OpenAgenda, applis de mairie). Lecture seule, rien n'est publié.
Adresse du site : Annuaire de l'administration (Service-Public / DILA, open data), sinon www.<commune>.fr à tester."""
import json, os, re, ssl, urllib.parse, urllib.request
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
COM = json.load(open(os.path.join(R, 'tools', 'communes_mel.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 (repérage MetropoleInTheAir ; contact@metropoleintheair.com)'}
CTX = ssl.create_default_context(); CTX.check_hostname = False; CTX.verify_mode = ssl.CERT_NONE


def get(u, n=600000):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25, context=CTX) as r:
            return r.geturl(), r.read(n).decode('utf-8', 'replace'), dict(r.headers)
    except Exception as e:
        return None, '', {'err': str(e)[:120]}


def site_annuaire(insee):
    q = urllib.parse.quote('code_insee_commune="%s" and pivot like "mairie"' % insee)
    u = 'https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records?where=%s&limit=5' % q
    _, t, _ = get(u, 2000000)
    try:
        for rec in json.loads(t).get('results', []):
            s = rec.get('site_internet')
            if isinstance(s, str):
                try: s = json.loads(s)
                except Exception: s = [{'valeur': s}]
            for x in s or []:
                v = x.get('valeur') if isinstance(x, dict) else x
                if v and v.startswith('http'):
                    return v, rec.get('nom')
    except Exception:
        pass
    return None, None


AGENCES = ['MGDIS', 'Inovagora', 'Stratis', 'Kosmos', 'E-magineurs', 'Neopse', 'Ville-data', 'Webadeo', 'Campagnol', 'Diwan', 'Cocktail', 'Proxima',
           'Kalimédia', 'Pixine', 'Axeptio', 'Wanaga', 'Agence Ponant', 'Tiz', 'Spirit', 'Lettres', 'ID-Ville', 'Ressources', 'Netapsys', 'Alliance',
           'Synapse', 'Imagina', 'Ouest Médias', 'Logipro', 'Agence Boréal', 'Cityall', 'IntraMuros', 'Panneaupocket', 'Illiwap', 'Neocity',
           'Mairie Digitale', 'e-collectivites', 'Kamoulox', 'Agence Lucie', 'Cuiicui', 'Vernalis', 'Studio', 'Lumiris', 'Agence Grand Nord']
CMS = [('WordPress', r'wp-content|wordpress'), ('Drupal', r'drupal|/sites/default/files'), ('Joomla', r'joomla'), ('TYPO3', r'typo3'),
       ('Wix', r'wix\.com|wixstatic'), ('Jimdo', r'jimdo'), ('Squarespace', r'squarespace'), ('Kosmos', r'kosmos'),
       ('Inovagora', r'inovagora'), ('Stratis', r'stratis'), ('MGDIS', r'mgdis'), ('Neopse', r'neopse'), ('Webflow', r'webflow'),
       ('CampagneWeb', r'campagne-?web'), ('e-monsite', r'e-monsite'), ('SPIP', r'spip')]


def analyse(c):
    url, nom = site_annuaire(c['insee'])
    src = 'annuaire'
    if not url:
        url, src = 'https://www.%s.fr/' % re.sub(r'[^a-z0-9-]', '', c['nom'].lower().replace(' ', '-').replace("'", '-')
                                                    .translate(str.maketrans('éèêëàâîïôöûüçœ', 'eeeeaaiioouuco'))), 'deviné'
    fin, h, hd = get(url)
    o = {'commune': c['nom'], 'insee': c['insee'], 'hab': c['hab'], 'site': fin or url, 'source_adresse': src, 'ok': bool(h)}
    if not h:
        o['erreur'] = hd.get('err'); return o
    low = h.lower()
    gen = re.findall(r'<meta[^>]+name=["\']generator["\'][^>]+content=["\']([^"\']+)', h, re.I)
    o['generator'] = gen[0][:60] if gen else ''
    o['cms'] = [n for n, p in CMS if re.search(p, low)]
    pied = low[-20000:]
    o['agence'] = sorted({a for a in AGENCES if a.lower() in pied})
    cred = re.findall(r'(?:réalis[ée]+|conception|conçu|développ[ée]+|propuls[ée]+|création)[^<]{0,12}(?:par|:)\s*(?:<[^>]+>\s*)*([^<]{2,50})', h[-30000:], re.I)
    o['credit'] = [x.strip() for x in cred][:3]
    o['rss'] = sorted(set(re.findall(r'<link[^>]+type=["\']application/(?:rss|atom)\+xml["\'][^>]*href=["\']([^"\']+)', h, re.I)))[:4]
    o['ical'] = bool(re.search(r'\.ics\b|ical|webcal:', low))
    o['openagenda'] = 'openagenda' in low
    o['applis'] = [n for n, p in [('PanneauPocket', 'panneaupocket'), ('IntraMuros', 'intramuros'), ('Illiwap', 'illiwap'), ('CityAll', 'cityall'),
                                  ('Neocity', 'neocity'), ('MEL et vous', 'mel et vous')] if p in low]
    ag = re.findall(r'href=["\']([^"\']*(?:agenda|evenement|événement|sortir)[^"\']*)', h, re.I)
    o['agenda'] = urllib.parse.urljoin(o['site'], ag[0]) if ag else ''
    if o['agenda'] and not o['rss']:
        _, ha, _ = get(o['agenda'])
        o['rss_agenda'] = sorted(set(re.findall(r'href=["\']([^"\']*(?:rss|feed|\.ics|ical)[^"\']*)', ha, re.I)))[:4]
        o['openagenda'] = o['openagenda'] or 'openagenda' in ha.lower()
    return o


from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(8) as ex:
    res = list(ex.map(analyse, COM))
for o in sorted(res, key=lambda x: -x['hab']):
    print('SITE ' + json.dumps(o, ensure_ascii=False))
