"""Repérage, 2e passage (28/12/2026, demande de Christophe : « complète les manques ») : pour chaque mairie de la MEL,
lit la page d'accueil ET la page des mentions légales / crédits pour trouver qui a conçu, développé et héberge le site,
et relève les liens vers les magasins d'applis (App Store, Google Play) pour connaître l'appli et son éditeur. Lecture seule."""
import json, os, re, ssl, urllib.parse, urllib.request, html as H
from concurrent.futures import ThreadPoolExecutor
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
COM = json.load(open(os.path.join(R, 'tools', 'communes_mel.json'), encoding='utf-8'))
UAS = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
       'Mozilla/5.0 (repérage MetropoleInTheAir ; contact@metropoleintheair.com)']
CTX = ssl.create_default_context(); CTX.check_hostname = False; CTX.verify_mode = ssl.CERT_NONE


def get(u, n=800000):
    err = ''
    for ua in UAS:
        try:
            q = urllib.request.Request(u, headers={'User-Agent': ua, 'Accept-Language': 'fr-FR,fr;q=0.9', 'Accept': 'text/html,*/*'})
            with urllib.request.urlopen(q, timeout=40, context=CTX) as r:
                return r.geturl(), r.read(n).decode('utf-8', 'replace')
        except Exception as e:
            err = str(e)[:100]
    return None, 'ERR ' + err


def texte(h):
    h = re.sub(r'(?is)<(script|style|noscript)[^>]*>.*?</\1>', ' ', h)
    return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', h)))


def site_annuaire(insee):
    q = urllib.parse.quote('code_insee_commune="%s" and pivot like "mairie"' % insee)
    _, t = get('https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records?where=%s&limit=5' % q, 2000000)
    try:
        for rec in json.loads(t).get('results', []):
            s = rec.get('site_internet')
            if isinstance(s, str):
                try: s = json.loads(s)
                except Exception: s = [{'valeur': s}]
            for x in s or []:
                v = x.get('valeur') if isinstance(x, dict) else x
                if v and v.startswith('http'):
                    return v
    except Exception:
        pass
    return None


MOTS = r'(?:r[ée]alis[ée]e?s?|r[ée]alisation|conception|con[çc]u|d[ée]velopp[ée]e?s?|d[ée]veloppement|cr[ée]ation|cr[ée][ée]e?|propuls[ée]|design|webmaster|agence|prestataire|h[ée]bergement|h[ée]berg[ée]e?|h[ée]bergeur|[ée]diteur du site|site [ée]dit[ée])'


def extraits(t):
    out = []
    for m in re.finditer(MOTS, t, re.I):
        s = t[max(0, m.start() - 40): m.end() + 140].strip()
        if not any(s[:60] in o for o in out):
            out.append(s)
        if len(out) >= 8:
            break
    return out


def analyse(c):
    url = site_annuaire(c['insee'])
    o = {'commune': c['nom'], 'insee': c['insee'], 'site': url}
    if not url:
        return o
    fin, h = get(url)
    if not fin:
        # deuxième essai : sans www / avec www
        u2 = url.replace('://www.', '://') if '://www.' in url else url.replace('://', '://www.')
        fin, h = get(u2)
    o['ok'] = bool(fin)
    if not fin:
        o['erreur'] = h; return o
    base = fin
    o['stores'] = sorted(set(re.findall(r'(?:apps\.apple\.com/[^"\'\s<>]+|play\.google\.com/store/apps/details\?id=[A-Za-z0-9._]+)', h)))[:6]
    o['applis_mots'] = sorted(set(m.lower() for m in re.findall(r'(intramuros|panneaupocket|illiwap|cityall|neocity|lumiplan|mymairie|ma mairie en poche|ma collectivit[ée] en poche|my ?commune|mel et vous|tellmycity|thelma|moncommerce|citykomi|appli(?:cation)? (?:mobile )?de la ville)', h, re.I)))
    pied = texte(h[-60000:])
    o['credits_accueil'] = extraits(pied)[:4]
    liens = re.findall(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', h, re.I | re.S)
    cand = [u for u, t in liens if re.search(r'mentions|cr[ée]dits|legal|l[ée]gales', u + ' ' + texte(t), re.I)]
    o['mentions'] = ''
    for u in cand[:2]:
        mu = urllib.parse.urljoin(base, u)
        f2, h2 = get(mu)
        if f2:
            o['mentions'] = f2
            o['credits_mentions'] = extraits(texte(h2))
            break
    return o


with ThreadPoolExecutor(8) as ex:
    res = list(ex.map(analyse, COM))
for o in res:
    print('SITE2 ' + json.dumps(o, ensure_ascii=False))
