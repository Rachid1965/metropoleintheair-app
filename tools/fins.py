#!/usr/bin/env python3
"""Dates de fin des rubriques « En ce moment » (K), « Expositions » (X) et temps forts (TF), demande de Christophe du 20/12/2026.
La date lisible (« jusqu'au 27/12 ») est aussi rangée en AAAA-MM-JJ : K[8], X[4], TF[5]. Le guide retire l'élément le lendemain (FILTRE).
Lancé par guide_build.py : complète les éléments sans date et suit un texte modifié. Sans date reconnue : '' (l'élément reste affiché)."""
import datetime as dt, json, os, re
POS = {'K': (8, 2), 'X': (4, 2), 'TF': (5, 3)}  # rubrique : (case de la date, case du texte)
MO = {m: i + 1 for i, m in enumerate('janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split())}
JJ = r"(\d{1,2})(?:er)?(?:/(\d{1,2})(?:/(20\d\d))?| (" + '|'.join(MO) + r")(?: (20\d\d))?)"
MOTIF = r"(jusqu'au|jusqu’au|\bau|[–-]|et)?\s*\b" + JJ
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
def fin(t, ref):
    t = re.sub(r"(?:ferm[ée]|sauf|relâche)[^·]*", '', t)
    d = []
    for m in re.finditer(MOTIF, t):
        j, mo, a = int(m[2]), int(m[3] or MO.get(m[5], 0)), m[4] or m[6]
        try:
            x = dt.date(int(a) if a else ref.year, mo, j)
            if not a and x < ref - dt.timedelta(60): x = dt.date(ref.year + 1, mo, j)
        except ValueError: continue
        d.append((bool(m[1]) and m[1] != 'et', x))
    if not d: return ''
    if re.search(r"\b(?:dès|depuis|à partir d\w*)\s+(?:le\s+)?(?:[a-z]+\s+)?" + JJ, t) and not any(b for b, _ in d): return ''
    return max([x for b, x in d if b] or [x for _, x in d]).isoformat()  # « du … au … » : seule la date de fin compte
def jours(t, f):
    """Vrai si f est toujours une date de fin écrite dans le texte."""
    a, mo, j = map(int, f.split('-'))
    L = [(bool(m[1]) and m[1] != 'et', int(m[2]), int(m[3] or MO.get(m[5], 0))) for m in re.finditer(MOTIF, t)]
    return any((x[1], x[2]) == (j, mo) for x in ([x for x in L if x[0]] or L))
def completer(chemin, g):
    """Met à jour g et le fichier (une ligne par élément) ; renvoie les éléments sans date de fin."""
    s = chemin.read_text(encoding='utf-8'); s0 = s; sans = []
    for k, (i, it) in POS.items():
        for e in g.get(k) or []:
            av = J(e); f = e[i] if len(e) > i else None
            if f and jours(str(e[it]), f): pass  # date déjà rangée et toujours écrite dans le texte : on n'y touche plus
            else:
                n = fin(str(e[it]), dt.date.today())
                f = n or f or ''
            if not f: sans.append((k, e[0] if k != 'TF' else e[1]))
            while len(e) < i: e.append(0)
            if len(e) == i: e.append(f)
            else: e[i] = f
            if J(e) != av:
                if s.count(av) == 1: s = s.replace(av, J(e))
                else: print('ATTENTION fins.py : ligne non retrouvée dans', chemin.name, ':', av[:80])
    if s != s0 and not os.environ.get('GITHUB_ACTIONS'): json.loads(s); chemin.write_text(s, encoding='utf-8')
    return sans
# exécuté à l'ouverture de la page, avant le guide : retire ce qui est terminé
FILTRE = "(function(){var G=window.ITA_G,x=new Date(),t=x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2),Q={K:8,X:4,TF:5};function f(d){for(var k in Q)if(d&&d[k])d[k]=d[k].filter(function(e){return !e[Q[k]]||e[Q[k]]>=t})}f(G);for(var m in G.DS)f(G.DS[m])})();\n"
