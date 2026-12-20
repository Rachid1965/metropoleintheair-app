#!/usr/bin/env python3
"""Repérage des festivals des éditions françaises (liste officielle du ministère de la Culture, data.gouv.fr, Licence Ouverte).

La liste date de 2019 (festivals ayant eu lieu en 2019, au moins deux éditions, plus d'une journée) et ne donne qu'une période,
pas de dates : ce fichier sert seulement de liste à vérifier par la tâche « 3 fois par jour » (site du festival → dates 2027 →
ajout aux temps forts / à l'agenda). Rien n'est affiché tel quel dans le guide.
Produit data/guide/_festivals_reperage.json : {"source":…, "editions": {edition: [[nom, commune, discipline, période, site, lat, lon], …]}}.
"""
import csv
import io
import json
import math
import urllib.request

URL = 'https://static.data.gouv.fr/resources/liste-des-festivals-en-france/20250827-132958/festivals-global-festivals-pl.csv'
CENTRES = {'lille': (50.64, 3.10, 14), 'lyon': (45.76, 4.85, 10), 'paris': (48.86, 2.345, 10), 'strasbourg': (48.58, 7.75, 9),
           'nantes': (47.215, -1.55, 9), 'toulouse': (43.60, 1.44, 9), 'bordeaux': (44.84, -0.575, 9),
           # 20/12/2026 : édition Montpellier et applis affiliées Limoges et Cornouaille (leurs ajouts vont dans data/ajouts/<cle>.json)
           'montpellier': (43.61, 3.877, 12), 'limoges': (45.83, 1.26, 18), 'cornouaille': (47.97, -4.25, 35)}


def dist(a, b, c, d):
    x = math.radians(d - b) * math.cos(math.radians((a + c) / 2))
    return math.hypot(x, math.radians(c - a)) * 6371


def main():
    req = urllib.request.Request(URL, headers={'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'})
    raw = urllib.request.urlopen(req, timeout=120).read().decode('utf-8-sig')
    rows = list(csv.reader(io.StringIO(raw), delimiter=';'))
    head, rows = rows[0], rows[1:]
    ix = {h.strip().lstrip('\ufeff'): i for i, h in enumerate(head)}
    # positions de secours (colonnes du fichier au 27/08/2025)
    for k, v in (('Nom du festival', 0), ('Commune principale de déroulement', 4), ('Site internet du festival', 14),
                 ('Discipline dominante', 18), ('Période principale de déroulement du festival', 25), ('Géocodage xy', 28)):
        ix.setdefault(k, v)
    g = ix['Géocodage xy']
    out = {k: [] for k in CENTRES}
    for r in rows:
        try:
            la, lo = [float(x) for x in r[g].split(',')]
        except (ValueError, IndexError):
            continue
        for k, (cla, clo, rad) in CENTRES.items():
            if dist(la, lo, cla, clo) <= rad:
                per = r[ix['Période principale de déroulement du festival']].split(' (')[0]
                out[k].append([r[ix['Nom du festival']].strip(), r[ix['Commune principale de déroulement']], r[ix['Discipline dominante']],
                               per, r[ix['Site internet du festival']].strip(), round(la, 5), round(lo, 5)])
                break
    for k in out:
        out[k].sort(key=lambda x: (x[3], x[0]))
    doc = {'source': "Liste des festivals en France – ministère de la Culture (France Festivals / Cepel / DEPS), data.gouv.fr, Licence Ouverte ; "
                     "recensement 2019, périodes seulement : à vérifier sur le site de chaque festival avant toute publication",
           'editions': out}
    with open('data/guide/_festivals_reperage.json', 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
    print({k: len(v) for k, v in out.items()})


if __name__ == '__main__':
    main()
