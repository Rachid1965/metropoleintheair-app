#!/usr/bin/env python3
"""Récupération automatique des rendez-vous DATAtourisme pour le guide MetropoleInTheAir.

Lancé par .github/workflows/live.yml (3 fois par jour). La clé API est lue dans la
variable d'environnement DATATOURISME_KEY (secret GitHub), jamais écrite dans le dépôt.

Produit data/live/<metro>.json :
  {"generated": ISO, "metro": "lille", "events": [ligne E…], "places": {clé: [nom, ville, lat, lon]},
   "st": {clé: [station, "m"|"t", minutes]}, "stats": {...}}
Chaque ligne E a le format du guide :
  [date ISO, "HH:MM", titre, clé lieu, prix, gratuit 0/1, famille 0/1, type, 1 (=DATAtourisme),
   date de fin ISO ou "", titre EN, titre NL, créateur de la fiche]
Données sous Licence Ouverte Etalab 2.0 : le guide cite DATAtourisme et l'organisme créateur.
"""
import seances
import datetime as dt
import hashlib
import json
import math
import os
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request

API = 'https://api.datatourisme.fr/v1/entertainmentAndEvent'
OUT = 'data/live'

# Métropoles traitées : centre, rayon, communes reconnues (nom normalisé -> clé de ville du guide)
METROS = {
    'lille': {
        'geo': '50.665,3.11,20km',
        'bbox': '50.50,2.85,50.76,3.30',
        'communes': {
            'lille': 'lille', 'lomme': 'lille', 'hellemmes': 'lille', 'hellemmes lille': 'lille',
            'roubaix': 'roubaix', 'tourcoing': 'tourcoing', 'villeneuve d ascq': 'vda',
            'croix': 'croix', 'marcq en baroeul': 'marcq', 'wattrelos': 'wattrelos',
            'lambersart': 'lambersart', 'annoeullin': 'annoeullin',
        },
    },
    # Saint-Chamond (Loire) : appli communale SaintChamondInTheAir, avec la vallée du Gier et Saint-Étienne
    'saintchamond': {
        'geo': '45.475,4.515,18km',
        'bbox': '45.38,4.33,45.58,4.70',
        'communes': {
            'saint chamond': 'saintchamond', 'izieux': 'saintchamond', 'st chamond': 'saintchamond',
            'saint etienne': 'saintetienne', 'rive de gier': 'rivedegier', 'lorette': 'lorette',
            'l horme': 'lhorme', 'la grand croix': 'grandcroix', 'saint paul en jarez': 'stpauljarez',
            'saint martin la plaine': 'stmartinplaine', 'saint jean bonnefonds': 'stjeanbonnefonds',
            'la valla en gier': 'vallaengier', 'doizieux': 'doizieux', 'farnay': 'farnay',
            'cellieu': 'cellieu', 'genilac': 'genilac', 'chagnon': 'chagnon', 'la talaudiere': 'talaudiere',
            'sorbiers': 'sorbiers', 'saint christo en jarez': 'stchristo', 'saint romain en jarez': 'stromainjarez',
            'tartaras': 'tartaras', 'chateauneuf': 'chateauneuf', 'pavezin': 'pavezin', 'sainte croix en jarez': 'stecroix',
            'la terrasse sur dorlay': 'terrassedorlay', 'saint priest en jarez': 'stpriestjarez', 'villars': 'villars',
            'la ricamarie': 'ricamarie', 'le chambon feugerolles': 'chambon', 'firminy': 'firminy',
            'roche la moliere': 'rochemoliere', 'planfoy': 'planfoy', 'rochetaillee': 'saintetienne',
            'saint genest lerpt': 'stgenestlerpt', 'pelussin': 'pelussin', 'givors': 'givors',
        },
    },
    # Montpellier : appli communale MontpellierInTheAir, avec les 31 communes de la métropole et le littoral proche
    'montpellier': {
        'geo': '43.6108,3.8767,19km',
        'bbox': '43.48,3.66,43.76,4.12',
        'communes': {
            'montpellier': 'montpellier', 'castelnau le lez': 'castelnau', 'le cres': 'lecres', 'saint jean de vedas': 'stjeandevedas',
            'juvignac': 'juvignac', 'lattes': 'lattes', 'maurin': 'lattes', 'perols': 'perols',
            'grabels': 'grabels', 'clapiers': 'clapiers', 'jacou': 'jacou', 'montferrier sur lez': 'montferrier',
            'laverune': 'laverune', 'saint georges d orques': 'stgeorges', 'fabregues': 'fabregues', 'pignan': 'pignan',
            'saussan': 'saussan', 'cournonterral': 'cournonterral', 'cournonsec': 'cournonsec', 'murviel les montpellier': 'murviel',
            'prades le lez': 'prades', 'villeneuve les maguelone': 'villeneuve', 'vendargues': 'vendargues', 'baillargues': 'baillargues',
            'castries': 'castries', 'saint bres': 'stbres', 'saint genies des mourgues': 'stgenies', 'saint drezery': 'stdrezery',
            'sussargues': 'sussargues', 'beaulieu': 'beaulieu', 'restinclieres': 'restinclieres', 'montaud': 'montaud',
            'palavas les flots': 'palavas', 'palavas': 'palavas', 'mauguio': 'mauguio', 'carnon': 'mauguio',
            'carnon plage': 'mauguio', 'la grande motte': 'grandemotte', 'saint gely du fesc': 'stgely', 'teyran': 'teyran',
            'saint clement de riviere': 'stclement', 'assas': 'assas',
        },
    },
    # Limoges : appli communale LimogesInTheAir, avec les 20 communes de Limoges Métropole et quelques bourgs proches
    'limoges': {
        'geo': '45.8336,1.2611,20km',
        'bbox': '45.66,1.02,46.00,1.52',
        'communes': {
            'limoges': 'limoges', 'aureil': 'aureil', 'boisseuil': 'boisseuil', 'bonnac la cote': 'bonnac', 'chaptelat': 'chaptelat',
            'condat sur vienne': 'condat', 'couzeix': 'couzeix', 'eyjeaux': 'eyjeaux', 'feytiat': 'feytiat', 'isle': 'isle',
            'le palais sur vienne': 'palais', 'le vigen': 'vigen', 'panazol': 'panazol', 'peyrilhac': 'peyrilhac',
            'rilhac rancon': 'rilhac', 'saint gence': 'stgence', 'saint just le martel': 'stjust', 'solignac': 'solignac',
            'verneuil sur vienne': 'verneuil', 'veyrac': 'veyrac', 'aixe sur vienne': 'aixe', 'ambazac': 'ambazac',
            'saint leonard de noblat': 'stleonard', 'nieul': 'nieul', 'saint priest taurion': 'stpriest', 'bosmie l aiguille': 'bosmie',
            'pierre buffiere': 'pierrebuffiere', 'saint yrieix sous aixe': 'styrieixaixe',
        },
    },
    # Dunkerque : appli communale DunkerqueInTheAir (20/12/2026) — Dunkerque et ses communes associées, la CUD, Bergues et le Westhoek proche
    'dunkerque': {
        'geo': '51.02,2.35,20km',
        'bbox': '50.90,2.05,51.10,2.62',
        'communes': {
            'dunkerque': 'dunkerque', 'malo les bains': 'dunkerque', 'rosendael': 'dunkerque', 'petite synthe': 'dunkerque',
            'saint pol sur mer': 'dunkerque', 'fort mardyck': 'dunkerque', 'mardyck': 'dunkerque', 'dunkirk': 'dunkerque',
            'coudekerque branche': 'coudekerque', 'grande synthe': 'grandesynthe', 'gravelines': 'gravelines', 'bray dunes': 'braydunes',
            'zuydcoote': 'zuydcoote', 'leffrinckoucke': 'leffrinckoucke', 'teteghem': 'teteghem', 'teteghem coudekerque village': 'teteghem',
            'coudekerque village': 'teteghem', 'ghyvelde': 'ghyvelde', 'les moeres': 'ghyvelde', 'cappelle la grande': 'cappelle',
            'armbouts cappel': 'armbouts', 'spycker': 'spycker', 'craywick': 'craywick', 'loon plage': 'loonplage',
            'grand fort philippe': 'grandfort', 'saint georges sur l aa': 'stgeorgesaa', 'bourbourg': 'bourbourg',
            'bergues': 'bergues', 'hoymille': 'hoymille', 'uxem': 'uxem', 'warhem': 'warhem', 'hondschoote': 'hondschoote',
            'socx': 'socx', 'quaedypre': 'quaedypre', 'bierne': 'bierne', 'coudekerque': 'coudekerque',
        },
    },
    # Niort : appli NiortInTheAir (21/12/2026) — Niort et Niort Agglo, Marais poitevin (Coulon, Arçais, Magné, Damvix, Maillezais), La Crèche
    'niort': {
        'geo': '46.3237,-0.4588,28km',
        'bbox': '46.15,-0.85,46.50,-0.15',
        'communes': {
            'niort': 'niort', 'aiffres': 'aiffres', 'amure': 'amure', 'arcais': 'arcais', 'beauvoir sur niort': 'beauvoirsurnio',
            'bessines': 'bessines', 'brulain': 'brulain', 'chauray': 'chauray', 'coulon': 'coulon', 'echire': 'echire',
            'epannes': 'epannes', 'fors': 'fors', 'frontenay rohan rohan': 'frontenayrohan', 'germond rouvre': 'germondrouvre', 'granzay gript': 'granzaygript',
            'juscorps': 'juscorps', 'la foye monjault': 'lafoyemonjault', 'la rochenard': 'larochenard', 'le bourdet': 'lebourdet', 'le vanneau irleau': 'levanneauirlea',
            'magne': 'magne', 'marigny': 'marigny', 'mauze sur le mignon': 'mauzesurlemign', 'prahecq': 'prahecq', 'prin deyrancon': 'prindeyrancon',
            'priaires': 'priaires', 'saint gelais': 'saintgelais', 'saint georges de rex': 'saintgeorgesde', 'saint hilaire la palud': 'sainthilairela', 'saint martin de bernegoue': 'saintmartindeb',
            'saint maxire': 'saintmaxire', 'saint remy': 'saintremy', 'saint romans des champs': 'saintromansdes', 'saint symphorien': 'saintsymphorie', 'sansais': 'sansais',
            'sciecq': 'sciecq', 'val du mignon': 'valdumignon', 'vallans': 'vallans', 'villiers en plaine': 'villiersenplai', 'vouille': 'vouille',
            'la creche': 'lacreche', 'cherveux': 'cherveux', 'champdeniers': 'champdeniers', 'benet': 'benet', 'damvix': 'damvix',
            'maillezais': 'maillezais', 'saint liguaire': 'niort', 'souche': 'niort', 'sainte pezenne': 'niort',
            'saint maixent l ecole': 'saintmaixentle',
            'coulonges sur l autize': 'coulongessurla',
            'marsais': 'marsais',
            'le mazeau': 'lemazeau',
            'azay le brule': 'azaylebrule',
            'sainte neomaye': 'sainteneomaye',
        },
    },
    # Bergerac : appli BergeracInTheAir (21/12/2026) — Bergerac et l'agglomération bergeracoise, Monbazillac, Lalinde, Eymet, Issigeac, Sainte-Foy-la-Grande
    'bergerac': {
        'geo': '44.8530,0.4839,26km',
        'bbox': '44.62,0.10,45.08,0.88',
        'communes': {
            'bergerac': 'bergerac', 'bouniagues': 'bouniagues', 'colombier': 'colombier', 'cours de pile': 'coursdepile', 'creysse': 'creysse',
            'cuneges': 'cuneges', 'le fleix': 'lefleix', 'fraisse': 'fraisse', 'gageac et rouillac': 'gageacetrouill', 'gardonne': 'gardonne',
            'ginestet': 'ginestet', 'lamonzie montastruc': 'lamonziemontas', 'lamonzie saint martin': 'lamonziesaintm', 'lembras': 'lembras', 'mescoules': 'mescoules',
            'monbazillac': 'monbazillac', 'monestier': 'monestier', 'mouleydier': 'mouleydier', 'pomport': 'pomport', 'prigonrieux': 'prigonrieux',
            'queyssac': 'queyssac', 'ribagnac': 'ribagnac', 'rouffignac de sigoules': 'rouffignacdesi', 'saint georges blancaneix': 'saintgeorgesbl', 'saint germain et mons': 'saintgermainet',
            'saint laurent des vignes': 'saintlaurentde', 'saint nexans': 'saintnexans', 'saint pierre d eyraud': 'saintpierredey', 'saint sauveur': 'saintsauveur', 'sigoules et flaugeac': 'sigoulesetflau',
            'thenac': 'thenac', 'la force': 'laforce', 'lunas': 'lunas', 'saint gery': 'saintgery', 'les leches': 'lesleches',
            'razac de saussignac': 'razacdesaussig', 'saussignac': 'saussignac', 'lalinde': 'lalinde', 'eymet': 'eymet', 'issigeac': 'issigeac',
            'sainte foy la grande': 'saintefoylagra', 'port sainte foy et ponchapt': 'portsaintefoye', 'lanquais': 'lanquais', 'couze et saint front': 'couzeetsaintfr', 'beaumont du perigord': 'beaumontduperi',
            'villamblard': 'villamblard', 'mussidan': 'mussidan', 'saint capraise de lalinde': 'saintcapraised', 'verdon': 'verdon', 'faux': 'faux',
            'montcaret': 'montcaret', 'velines': 'velines', 'la madeleine': 'bergerac',
            'beaumontois en perigord': 'beaumontduperi',
            'pineuilh': 'pineuilh',
            'saint aubin de lanquais': 'saintaubindela',
            'conne de labarde': 'connedelabarde',
            'campsegret': 'campsegret',
        },
    },
    # Cannes : appli CannesInTheAir (21/12/2026) — Cannes, Le Cannet, Mougins, Vallauris, Mandelieu, Théoule, Antibes, Grasse et le pays grassois
    'cannes': {
        'geo': '43.5528,7.0174,17km',
        'bbox': '43.48,6.82,43.70,7.13',
        'communes': {
            'cannes': 'cannes', 'le cannet': 'lecannet', 'vallauris': 'vallauris', 'mougins': 'mougins', 'la roquette sur siagne': 'laroquettesurs',
            'antibes': 'antibes', 'valbonne': 'valbonne', 'mandelieu la napoule': 'mandelieulanap', 'mouans sartoux': 'mouanssartoux', 'pegomas': 'pegomas',
            'theoule sur mer': 'theoulesurmer', 'biot': 'biot', 'auribeau sur siagne': 'auribeausursia', 'opio': 'opio', 'villeneuve loubet': 'villeneuveloub',
            'chateauneuf grasse': 'chateauneufgra', 'grasse': 'grasse', 'tanneron': 'tanneron', 'roquefort les pins': 'roquefortlespi', 'peymeinade': 'peymeinade',
            'le rouret': 'lerouret', 'le tignet': 'letignet', 'golfe juan': 'vallauris', 'la napoule': 'mandelieulana', 'juan les pins': 'antibes',
            'la bocca': 'cannes', 'cannes la bocca': 'cannes', 'sophia antipolis': 'valbonne', 'plascassier': 'grasse', 'magagnosc': 'grasse',
        },
    },
    # Saint-Sardos (82) : appli SaintSardosInTheAir (21/12/2026) — Lomagne, Grand Sud Tarn-et-Garonne (Verdun, Grisolles, Montech), Castelsarrasin, Montauban, nord toulousain
    'saintsardos': {
        'geo': '43.9008,1.135,24km',
        'bbox': '43.68,0.83,44.12,1.43',
        'communes': {
            'saint sardos': 'saintsardos', 'mas grenier': 'masgrenier', 'comberouger': 'comberouger', 'montain': 'montain', 'bourret': 'bourret',
            'belbeze en lomagne': 'belbezeenlomag', 'larrazet': 'larrazet', 'bouillac': 'bouillac', 'vigueron': 'vigueron', 'labourgade': 'labourgade',
            'finhan': 'finhan', 'monbequi': 'monbequi', 'cordes tolosannes': 'cordestolosann', 'lafitte': 'lafitte', 'savenes': 'savenes',
            'serignac': 'serignac', 'verdun sur garonne': 'verdunsurgaron', 'garganvillar': 'garganvillar', 'beaupuy': 'beaupuy', 'beaumont de lomagne': 'beaumontdeloma',
            'escatalens': 'escatalens', 'montech': 'montech', 'escazeaux': 'escazeaux', 'bessens': 'bessens', 'le burgaud': 'leburgaud',
            'dieupentale': 'dieupentale', 'fajolles': 'fajolles', 'montbartier': 'montbartier', 'saint porquier': 'saintporquier', 'castelferrus': 'castelferrus',
            'angeville': 'angeville', 'garies': 'garies', 'bellesserre': 'bellesserre', 'lagraulet saint nicolas': 'lagrauletsaint', 'coutures': 'coutures',
            'canals': 'canals', 'aucamville': 'aucamville', 'saint cezert': 'saintcezert', 'saint aignan': 'saintaignan', 'auterive': 'auterive',
            'lacourt saint pierre': 'lacourtsaintpi', 'esparsac': 'esparsac', 'faudoas': 'faudoas', 'grisolles': 'grisolles', 'gensac': 'gensac',
            'saint arroumex': 'saintarroumex', 'cabanac seguenville': 'cabanacseguenv', 'drudas': 'drudas', 'campsas': 'campsas', 'bressols': 'bressols',
            'castelmayran': 'castelmayran', 'gimat': 'gimat', 'montbeton': 'montbeton', 'launac': 'launac', 'goas': 'goas',
            'castelsarrasin': 'castelsarrasin', 'labastide saint pierre': 'labastidesaint', 'la ville dieu du temple': 'lavilledieudut', 'le cause': 'lecause', 'fabas': 'fabas',
            'glatens': 'glatens', 'cox': 'cox', 'puyssegur': 'puyssegur', 'caumont': 'caumont', 'pelleport': 'pelleport',
            'lavit': 'lavit', 'lamothe cumont': 'lamothecumont', 'pompignan': 'pompignan', 'maumusson': 'maumusson', 'brignemont': 'brignemont',
            'marignac': 'marignac', 'grenade': 'grenade', 'ondes': 'ondes', 'cumont': 'cumont', 'saint rustice': 'saintrustice',
            'asques': 'asques', 'maubec': 'maubec', 'larra': 'larra', 'albefeuille lagarde': 'albefeuillelag', 'le pin': 'lepin',
            'fronton': 'fronton', 'saint nicolas de la grave': 'saintnicolasde', 'lareole': 'lareole', 'le gres': 'legres', 'avensac': 'avensac',
            'pessoulens': 'pessoulens', 'corbarieu': 'corbarieu', 'cadours': 'cadours', 'labastide du temple': 'labastidedutem', 'montgaillard': 'montgaillard',
            'castelnau d estretefonds': 'castelnaudestr', 'casteron': 'casteron', 'castera bouzet': 'casterabouzet', 'caubiac': 'caubiac', 'orgueil': 'orgueil',
            'les barthes': 'lesbarthes', 'balignac': 'balignac', 'barry d islemade': 'barrydislemade', 'puygaillard de lomagne': 'puygaillarddel', 'thil': 'thil',
            'sainte anne': 'sainteanne', 'sarrant': 'sarrant', 'bretx': 'bretx', 'ardizas': 'ardizas', 'meauzac': 'meauzac',
            'reynies': 'reynies', 'solomiac': 'solomiac', 'saint jean du bouzet': 'saintjeandubou', 'saint michel': 'saintmichel', 'montauban': 'montauban',
            'merles': 'merles',
        },
    },
    # Martigny (Valais, Suisse) : appli MartignyInTheAir (21/12/2026) — Martigny, plaine du Rhône (Fully, Saxon, Saillon, Leytron),
    # Saint-Maurice et Salvan, Entremont (Verbier, Champex). DATAtourisme ne couvre pas la Suisse : le fichier sert surtout de support aux ajouts manuels.
    'martigny': {
        'geo': '46.10,7.07,30km',
        'bbox': '45.98,6.90,46.25,7.32',
        'communes': {
            'martigny': 'martigny', 'fully': 'fully', 'saxon': 'saxon', 'saillon': 'saillon', 'leytron': 'leytron',
            'riddes': 'riddes', 'iserables': 'iserables', 'chamoson': 'chamoson', 'vernayaz': 'vernayaz', 'salvan': 'salvan',
            'finhaut': 'finhaut', 'evionnaz': 'evionnaz', 'collonges': 'collonges', 'dorenaz': 'dorenaz', 'saint maurice': 'saintmaurice',
            'massongex': 'massongex', 'mex': 'mex', 'verossaz': 'verossaz', 'martigny combe': 'martignycombe', 'bovernier': 'bovernier',
            'trient': 'trient', 'val de bagnes': 'valdebagnes', 'sembrancher': 'sembrancher', 'orsieres': 'orsieres', 'liddes': 'liddes',
            'bourg saint pierre': 'bourgsaintpier', 'martigny ville': 'martigny', 'martigny bourg': 'martigny', 'charrat': 'martigny', 'la batiaz': 'martigny',
            'martigny croix': 'martignycombe', 'ravoire': 'martignycombe', 'verbier': 'valdebagnes', 'le chable': 'valdebagnes', 'bagnes': 'valdebagnes',
            'lourtier': 'valdebagnes', 'vollèges': 'valdebagnes', 'volleges': 'valdebagnes', 'champex': 'orsieres', 'champex lac': 'orsieres',
            'la fouly': 'orsieres', 'praz de fort': 'orsieres', 'ovronnaz': 'leytron', 'les marecottes': 'salvan', 'les granges': 'salvan',
            'le chatelard': 'finhaut', 'branson': 'fully', 'mazembroz': 'fully',
        },
    },
    # Cornouaille (Finistère sud) : appli CornouailleInTheAir (20/12/2026) — Quimper et son agglomération, Cap Sizun (Audierne),
    # Douarnenez, Pays bigouden, Bénodet, Fouesnant, La Forêt-Fouesnant, Concarneau
    # Appli NantesInTheAir (22/12/2026, demande de Christophe) : Nantes Métropole (24 communes) + quelques voisines
    # Appli MulhouseInTheAir (22/12/2026, demande de Christophe) : Mulhouse Alsace Agglomération (39 communes) + Thann, Cernay, Guebwiller, Soultz, Ensisheim, Altkirch, Masevaux…
    'mulhouse': {
        'geo': '47.7467,7.3389,28km',
        'bbox': '47.55,6.97,47.95,7.60',
        'communes': {"jungholtz": "jungholtz", "kembs": "kembs", "wittersdorf": "wittersdorf", "uffholtz": "uffholtz", "sentheim": "sentheim", "guewenheim": "guewenheim", "saint louis": "saintlouis", "bourgfelden": "saintlouis", "neuweg": "saintlouis", "huningue": "huningue", "village neuf": "villageneuf", "blotzheim": "blotzheim", "mulhouse": "mulhouse", "dornach": "mulhouse", "bourtzwiller": "mulhouse", "kingersheim": "kingersheim", "wittenheim": "wittenheim", "illzach": "illzach", "ruelisheim": "ruelisheim", "ensisheim": "ensisheim", "pulversheim": "pulversheim", "ungersheim": "ungersheim", "bollwiller": "bollwiller", "feldkirch": "feldkirch", "staffelfelden": "staffelfelden", "battenheim": "battenheim", "baldersheim": "baldersheim", "berrwiller": "berrwiller", "hartmannswiller": "hartmannswille", "guebwiller": "guebwiller", "soultz haut rhin": "soultzhautrhin", "riedisheim": "riedisheim", "rixheim": "rixheim", "sausheim": "sausheim", "habsheim": "habsheim", "ottmarsheim": "ottmarsheim", "hombourg": "hombourg", "bantzenheim": "bantzenheim", "chalampe": "chalampe", "niffer": "niffer", "petit landau": "petitlandau", "eschentzwiller": "eschentzwiller", "zimmersheim": "zimmersheim", "dietwiller": "dietwiller", "brunstatt didenheim": "brunstattdiden", "zillisheim": "zillisheim", "flaxlanden": "flaxlanden", "bruebach": "bruebach", "steinbrunn le bas": "steinbrunnleba", "landser": "landser", "illfurth": "illfurth", "altkirch": "altkirch", "lutterbach": "lutterbach", "pfastatt": "pfastatt", "morschwiller le bas": "morschwillerle", "reiningue": "reiningue", "richwiller": "richwiller", "wittelsheim": "wittelsheim", "heimsbrunn": "heimsbrunn", "galfingue": "galfingue", "cernay": "cernay", "thann": "thann", "vieux thann": "vieuxthann", "wattwiller": "wattwiller", "masevaux niederbruck": "masevauxnieder", "brunstatt": "brunstattdiden", "didenheim": "brunstattdiden", "soultz": "soultzhautrhin", "soultz 68": "soultzhautrhin", "masevaux": "masevauxnieder"},
    },
    # Biarritz : appli BiarritzInTheAir (24/12/2026, demande de Christophe) — Biarritz, Anglet, Bayonne, côte basque jusqu'à Hendaye et villages proches
    'biarritz': {
        'geo': '43.4806,-1.5575,26km',
        'bbox': '43.25,-1.80,43.60,-1.35',
        'communes': {"biarritz": "biarritz", "anglet": "anglet", "bayonne": "bayonne", "boucau": "boucau", "tarnos": "tarnos", "ondres": "ondres", "saint pierre d irube": "saintpierredir", "mouguerre": "mouguerre", "lahonce": "lahonce", "villefranque": "villefranque", "bidart": "bidart", "guethary": "guethary", "saint jean de luz": "saintjeandeluz", "ciboure": "ciboure", "urrugne": "urrugne", "hendaye": "hendaye", "biriatou": "biriatou", "arbonne": "arbonne", "arcangues": "arcangues", "bassussarry": "bassussarry", "ahetze": "ahetze", "ustaritz": "ustaritz", "saint pee sur nivelle": "saintpeesurniv", "ascain": "ascain", "sare": "sare", "larressore": "larressore", "espelette": "espelette", "souraide": "souraide", "cambo les bains": "cambolesbains", "halsou": "halsou", "jatxou": "jatxou", "itxassou": "itxassou", "ainhoa": "ainhoa", "socoa": "ciboure", "hendaye plage": "hendaye", "st jean de luz": "saintjeandeluz", "st pee sur nivelle": "saintpeesurniv", "cambo": "cambolesbains"},
    },
    'nantesv': {
        'geo': '47.2184,-1.5536,24km',
        'bbox': '47.05,-1.85,47.40,-1.30',
        'communes': {"nantes": "nantes", "basse goulaine": "bassegoulaine", "bouaye": "bouaye", "bouguenais": "bouguenais", "brains": "brains", "carquefou": "carquefou", "coueron": "coueron", "indre": "indre", "la chapelle sur erdre": "lachapellesure", "la montagne": "lamontagne", "le pellerin": "lepellerin", "les sorinieres": "lessorinieres", "mauves sur loire": "mauvessurloire", "orvault": "orvault", "reze": "reze", "saint aignan grandlieu": "saintaignangra", "saint herblain": "saintherblain", "saint jean de boiseau": "saintjeandeboi", "saint leger les vignes": "saintlegerlesv", "saint sebastien sur loire": "saintsebastien", "sainte luce sur loire": "saintelucesurl", "sautron": "sautron", "thouare sur loire": "thouaresurloir", "vertou": "vertou", "treillieres": "treillieres", "suce sur erdre": "sucesurerdre", "haute goulaine": "hautegoulaine", "saint julien de concelles": "saintjuliendec", "la haie fouassiere": "lahaiefouassie", "grandchamp des fontaines": "grandchampdesf", "trentemoult": "reze", "chantenay": "nantes", "doulon": "nantes", "ile de nantes": "nantes", "beaujoire": "nantes", "atlantis": "saintherblain"},
    },
    # Appli LyonInTheAir (23/12/2026, premier lot des applis de métropole) : les 58 communes de la Métropole de Lyon
    'lyonv': {
        'geo': '45.764,4.8357,22km',
        'bbox': '45.55,4.65,45.97,5.12',
        'communes': {"lyon": "lyon", "villeurbanne": "villeurbanne", "vaulx en velin": "vaulxenvelin", "bron": "bron", "decines charpieu": "decinescharpie", "meyzieu": "meyzieu", "jonage": "jonage", "chassieu": "chassieu", "saint priest": "saintpriest", "venissieux": "venissieux", "saint fons": "saintfons", "feyzin": "feyzin", "corbas": "corbas", "mions": "mions", "solaize": "solaize", "irigny": "irigny", "vernaison": "vernaison", "charly": "charly", "grigny": "grigny", "givors": "givors", "oullins pierre benite": "oullinspierreb", "saint genis laval": "saintgenislava", "la mulatiere": "lamulatiere", "sainte foy les lyon": "saintefoylesly", "francheville": "francheville", "craponne": "craponne", "tassin la demi lune": "tassinlademilu", "ecully": "ecully", "charbonnieres les bains": "charbonnieresl", "marcy l etoile": "marcyletoile", "saint genis les ollieres": "saintgenisleso", "la tour de salvagny": "latourdesalvag", "dardilly": "dardilly", "limonest": "limonest", "lissieu": "lissieu", "champagne au mont d or": "champagneaumon", "saint didier au mont d or": "saintdidieraum", "saint cyr au mont d or": "saintcyraumont", "collonges au mont d or": "collongesaumon", "saint romain au mont d or": "saintromainaum", "couzon au mont d or": "couzonaumontdo", "albigny sur saone": "albignysursaon", "curis au mont d or": "curisaumontdor", "poleymieux au mont d or": "poleymieuxaumo", "saint germain au mont d or": "saintgermainau", "quincieux": "quincieux", "genay": "genay", "neuville sur saone": "neuvillesursao", "montanay": "montanay", "fleurieu sur saone": "fleurieusursao", "rochetaillee sur saone": "rochetailleesu", "fontaines saint martin": "fontainessaint", "fontaines sur saone": "fontainessursa", "cailloux sur fontaines": "caillouxsurfon", "sathonay camp": "sathonaycamp", "sathonay village": "sathonayvillag", "rillieux la pape": "rillieuxlapape", "caluire et cuire": "caluireetcuire", "lyon 1er arrondissement": "lyon", "lyon 1er": "lyon", "lyon 2e arrondissement": "lyon", "lyon 2e": "lyon", "lyon 3e arrondissement": "lyon", "lyon 3e": "lyon", "lyon 4e arrondissement": "lyon", "lyon 4e": "lyon", "lyon 5e arrondissement": "lyon", "lyon 5e": "lyon", "lyon 6e arrondissement": "lyon", "lyon 6e": "lyon", "lyon 7e arrondissement": "lyon", "lyon 7e": "lyon", "lyon 8e arrondissement": "lyon", "lyon 8e": "lyon", "lyon 9e arrondissement": "lyon", "lyon 9e": "lyon", "oullins": "oullinspierreb", "pierre benite": "oullinspierreb", "caluire": "caluireetcuire", "decines": "decinescharpie"},
    },
    # Appli ParisInTheAir (23/12/2026) : Paris et la petite couronne proche
    'parisv': {
        'geo': '48.8566,2.3522,14km',
        'bbox': '48.72,2.12,49.00,2.58',
        'communes': {"paris": "paris", "boulogne billancourt": "boulognebillan", "issy les moulineaux": "issylesmouline", "vanves": "vanves", "malakoff": "malakoff", "montrouge": "montrouge", "chatillon": "chatillon", "clamart": "clamart", "meudon": "meudon", "sevres": "sevres", "saint cloud": "saintcloud", "suresnes": "suresnes", "puteaux": "puteaux", "courbevoie": "courbevoie", "neuilly sur seine": "neuillysursein", "levallois perret": "levalloisperre", "clichy": "clichy", "asnieres sur seine": "asnieressursei", "gennevilliers": "gennevilliers", "colombes": "colombes", "la garenne colombes": "lagarennecolom", "nanterre": "nanterre", "rueil malmaison": "rueilmalmaison", "bagneux": "bagneux", "saint ouen sur seine": "saintouensurse", "saint denis": "saintdenis", "aubervilliers": "aubervilliers", "pantin": "pantin", "le pre saint gervais": "lepresaintgerv", "les lilas": "leslilas", "bagnolet": "bagnolet", "montreuil": "montreuil", "romainville": "romainville", "noisy le sec": "noisylesec", "bobigny": "bobigny", "la courneuve": "lacourneuve", "saint mande": "saintmande", "vincennes": "vincennes", "fontenay sous bois": "fontenaysousbo", "nogent sur marne": "nogentsurmarne", "charenton le pont": "charentonlepon", "saint maurice": "saintmaurice", "joinville le pont": "joinvillelepon", "maisons alfort": "maisonsalfort", "ivry sur seine": "ivrysurseine", "vitry sur seine": "vitrysurseine", "le kremlin bicetre": "lekremlinbicet", "gentilly": "gentilly", "arcueil": "arcueil", "cachan": "cachan", "villejuif": "villejuif", "creteil": "creteil", "paris 1e arrondissement": "paris", "paris 1er arrondissement": "paris", "paris 1e": "paris", "paris 2e arrondissement": "paris", "paris 2er arrondissement": "paris", "paris 2e": "paris", "paris 3e arrondissement": "paris", "paris 3er arrondissement": "paris", "paris 3e": "paris", "paris 4e arrondissement": "paris", "paris 4er arrondissement": "paris", "paris 4e": "paris", "paris 5e arrondissement": "paris", "paris 5er arrondissement": "paris", "paris 5e": "paris", "paris 6e arrondissement": "paris", "paris 6er arrondissement": "paris", "paris 6e": "paris", "paris 7e arrondissement": "paris", "paris 7er arrondissement": "paris", "paris 7e": "paris", "paris 8e arrondissement": "paris", "paris 8er arrondissement": "paris", "paris 8e": "paris", "paris 9e arrondissement": "paris", "paris 9er arrondissement": "paris", "paris 9e": "paris", "paris 10e arrondissement": "paris", "paris 10er arrondissement": "paris", "paris 10e": "paris", "paris 11e arrondissement": "paris", "paris 11er arrondissement": "paris", "paris 11e": "paris", "paris 12e arrondissement": "paris", "paris 12er arrondissement": "paris", "paris 12e": "paris", "paris 13e arrondissement": "paris", "paris 13er arrondissement": "paris", "paris 13e": "paris", "paris 14e arrondissement": "paris", "paris 14er arrondissement": "paris", "paris 14e": "paris", "paris 15e arrondissement": "paris", "paris 15er arrondissement": "paris", "paris 15e": "paris", "paris 16e arrondissement": "paris", "paris 16er arrondissement": "paris", "paris 16e": "paris", "paris 17e arrondissement": "paris", "paris 17er arrondissement": "paris", "paris 17e": "paris", "paris 18e arrondissement": "paris", "paris 18er arrondissement": "paris", "paris 18e": "paris", "paris 19e arrondissement": "paris", "paris 19er arrondissement": "paris", "paris 19e": "paris", "paris 20e arrondissement": "paris", "paris 20er arrondissement": "paris", "paris 20e": "paris", "saint ouen": "saintouensurse", "la defense": "puteaux", "paris la defense": "puteaux"},
    },
    # Appli BordeauxInTheAir (23/12/2026) : les 28 communes de Bordeaux Métropole
    'bordeauxv': {
        'geo': '44.8378,-0.5792,20km',
        'bbox': '44.70,-0.80,45.02,-0.40',
        'communes': {"bordeaux": "bordeaux", "ambares et lagrave": "ambaresetlagra", "ambes": "ambes", "artigues pres bordeaux": "artiguespresbo", "bassens": "bassens", "begles": "begles", "blanquefort": "blanquefort", "bouliac": "bouliac", "le bouscat": "lebouscat", "bruges": "bruges", "carbon blanc": "carbonblanc", "cenon": "cenon", "eysines": "eysines", "floirac": "floirac", "gradignan": "gradignan", "le haillan": "lehaillan", "lormont": "lormont", "martignas sur jalle": "martignassurja", "merignac": "merignac", "parempuyre": "parempuyre", "pessac": "pessac", "saint aubin de medoc": "saintaubindeme", "saint louis de montferrand": "saintlouisdemo", "saint medard en jalles": "saintmedardenj", "saint vincent de paul": "saintvincentde", "le taillan medoc": "letaillanmedoc", "talence": "talence", "villenave d ornon": "villenavedorno"},
    },
    # Appli ToulouseInTheAir (23/12/2026) : les 37 communes de Toulouse Métropole + Ramonville, Castanet, Labège
    'toulousev': {
        'geo': '43.6045,1.444,20km',
        'bbox': '43.45,1.20,43.78,1.65',
        'communes': {"toulouse": "toulouse", "aigrefeuille": "aigrefeuille", "aucamville": "aucamville", "aussonne": "aussonne", "balma": "balma", "beaupuy": "beaupuy", "beauzelle": "beauzelle", "blagnac": "blagnac", "brax": "brax", "bruguieres": "bruguieres", "castelginest": "castelginest", "colomiers": "colomiers", "cornebarrieu": "cornebarrieu", "cugnaux": "cugnaux", "dremil lafage": "dremillafage", "fenouillet": "fenouillet", "flourens": "flourens", "fonbeauzard": "fonbeauzard", "gagnac sur garonne": "gagnacsurgaron", "gratentour": "gratentour", "l union": "lunion", "launaguet": "launaguet", "lespinasse": "lespinasse", "mondonville": "mondonville", "mondouzil": "mondouzil", "mons": "mons", "montrabe": "montrabe", "pibrac": "pibrac", "pin balma": "pinbalma", "quint fonsegrives": "quintfonsegriv", "saint alban": "saintalban", "saint jean": "saintjean", "saint jory": "saintjory", "saint orens de gameville": "saintorensdega", "seilh": "seilh", "tournefeuille": "tournefeuille", "villeneuve tolosane": "villeneuvetolo", "ramonville saint agne": "ramonvillesain", "castanet tolosan": "castanettolosa", "labege": "labege"},
    },
    'cornouaille': {
        'geo': '47.97,-4.25,35km',
        'bbox': '47.76,-4.78,48.20,-3.80',
        'communes': {
            'quimper': 'quimper', 'ergue gaberic': 'ergue', 'plomelin': 'plomelin', 'pluguffan': 'pluguffan', 'ploneis': 'ploneis',
            'guengat': 'guengat', 'plogonnec': 'plogonnec', 'locronan': 'locronan', 'quemeneven': 'quemeneven', 'briec': 'briec',
            'landrevarzec': 'landrevarzec', 'langolen': 'langolen', 'edern': 'edern', 'landudal': 'landudal',
            'audierne': 'audierne', 'esquibien': 'audierne', 'plouhinec': 'plouhinec', 'pont croix': 'pontcroix', 'primelin': 'primelin',
            'plogoff': 'plogoff', 'cleden cap sizun': 'cleden', 'goulien': 'goulien', 'beuzec cap sizun': 'beuzec',
            'confort meilars': 'confort', 'mahalon': 'mahalon',
            'douarnenez': 'douarnenez', 'treboul': 'douarnenez', 'ploare': 'douarnenez', 'poullan sur mer': 'poullan', 'kerlaz': 'kerlaz',
            'le juch': 'lejuch',
            'pont l abbe': 'pontlabbe', 'ploneour lanvern': 'ploneour', 'pouldreuzic': 'pouldreuzic', 'plozevet': 'plozevet',
            'loctudy': 'loctudy', 'le guilvinec': 'guilvinec', 'guilvinec': 'guilvinec', 'penmarch': 'penmarch', 'penmarc h': 'penmarch',
            'treffiagat': 'treffiagat', 'plobannalec lesconil': 'plobannalec', 'combrit': 'combrit', 'ile tudy': 'iletudy', 'plomeur': 'plomeur',
            'benodet': 'benodet', 'fouesnant': 'fouesnant', 'la foret fouesnant': 'laforet', 'concarneau': 'concarneau',
            'clohars fouesnant': 'clohars', 'gouesnach': 'gouesnach', 'pleuven': 'pleuven',
            'plogastel saint germain': 'plogastel', 'landudec': 'landudec', 'treguennec': 'treguennec', 'tregunc': 'tregunc',
        },
    },
    # Lyon et Paris : éditions découpées en quartiers -> quartier le plus proche (à moins de 'maxd' mètres)
    'lyon': {
        'geo': '45.76,4.86,12km',
        'bbox': '45.66,4.72,45.86,5.05',
        'maxd': 3500,
        'zones': {'presquile': (45.7600, 4.8340), 'vieux': (45.7625, 4.8240), 'partdieu': (45.7610, 4.8560),
                  'confluence': (45.7370, 4.8190), 'monplaisir': (45.7450, 4.8700), 'villeurbanne': (45.7700, 4.8830),
                  'vaulx': (45.7790, 4.9210), 'decines': (45.7640, 4.9800)},
    },
    'paris': {
        'geo': '48.865,2.33,11km',
        'bbox': '48.80,2.20,48.94,2.46',
        'maxd': 3000,
        'zones': {'centre': (48.8606, 2.344), 'marais': (48.8566, 2.362), 'rivegauche': (48.848, 2.333), 'opera': (48.872, 2.315), 'eiffel': (48.859, 2.295),
                  'montmartre': (48.8867, 2.3431), 'est': (48.88, 2.383), 'bercy': (48.838, 2.378),
                  'ouest': (48.856, 2.25), 'saintdenis': (48.9245, 2.3602), 'defense': (48.892, 2.238)},
    },
    # Nouvelles éditions (18/12/2026) : Strasbourg, Nantes, Toulouse, Bordeaux — quartiers = clés C de data/guide/<édition>.json
    'strasbourg': {
        'geo': '48.578,7.752,11km', 'bbox': '48.50,7.65,48.65,7.85', 'maxd': 3500,
        'zones': {'centre': (48.5818, 7.7487), 'petitefrance': (48.5810, 7.7395), 'krutenau': (48.5795, 7.7615), 'neustadt': (48.5880, 7.7545),
                  'robertsau': (48.5985, 7.7745), 'neudorf': (48.5660, 7.7625), 'meinau': (48.5590, 7.7520), 'schiltigheim': (48.6060, 7.7490),
                  'illkirch': (48.5300, 7.7150)},
    },
    'nantes': {
        'geo': '47.215,-1.555,11km', 'bbox': '47.15,-1.68,47.29,-1.45', 'maxd': 3500,
        'zones': {'centre': (47.2140, -1.5590), 'chateau': (47.2160, -1.5480), 'ile': (47.2060, -1.5600), 'erdre': (47.2320, -1.5480),
                  'chantenay': (47.2020, -1.5900), 'beaujoire': (47.2560, -1.5240), 'saintherblain': (47.2200, -1.6380), 'reze': (47.1860, -1.5490)},
    },
    'toulouse': {
        'geo': '43.602,1.444,11km', 'bbox': '43.53,1.34,43.68,1.54', 'maxd': 3500,
        'zones': {'capitole': (43.6045, 1.4440), 'carmes': (43.5975, 1.4460), 'saintcyprien': (43.5985, 1.4300), 'matabiau': (43.6110, 1.4520),
                  'compans': (43.6150, 1.4330), 'ramier': (43.5830, 1.4340), 'montaudran': (43.5800, 1.4900), 'blagnac': (43.6370, 1.3900)},
    },
    'bordeaux': {
        'geo': '44.84,-0.575,11km', 'bbox': '44.77,-0.68,44.91,-0.49', 'maxd': 3500,
        'zones': {'centre': (44.8420, -0.5740), 'saintpierre': (44.8385, -0.5700), 'chartrons': (44.8560, -0.5690), 'bassins': (44.8625, -0.5505),
                  'bastide': (44.8435, -0.5560), 'victoire': (44.8310, -0.5730), 'saintjean': (44.8255, -0.5560), 'lac': (44.8880, -0.5700),
                  'merignac': (44.8330, -0.6450)},
    },
    # Édition Marseille (27/12/2026, cachée jusqu'à l'accord de Christophe) : quartiers de Marseille et grandes communes
    # de la Métropole Aix-Marseille-Provence ; zones = clés C de data/guide/marseille.json
    'marseille': {
        'geo': '43.36,5.37,40km', 'bbox': '43.10,4.95,43.60,5.70', 'maxd': 6000,
        'zones': {'vieuxport': (43.2951, 5.3750), 'panier': (43.2990, 5.3685), 'joliette': (43.3040, 5.3655), 'bellemai': (43.3115, 5.3905),
                  'longchamp': (43.3060, 5.3990), 'coursjulien': (43.2935, 5.3840), 'castellane': (43.2700, 5.3960), 'plages': (43.2580, 5.3790),
                  'corniche': (43.2850, 5.3600), 'nord': (43.3600, 5.3300), 'est': (43.3000, 5.4600),
                  'aix': (43.5297, 5.4474), 'aubagne': (43.2927, 5.5708), 'laciotat': (43.1748, 5.6047), 'cassis': (43.2148, 5.5385),
                  'martigues': (43.4048, 5.0480)},
    },
    # Édition Nice (27/12/2026, cachée jusqu'à l'accord de Christophe) : quartiers de Nice et communes de la
    # Métropole Nice Côte d'Azur ; zones = clés C de data/guide/nice.json
    'nice': {  # 27/12/2026 (Christophe) : zone élargie à Menton et Antibes
        'geo': '43.68,7.30,30km', 'bbox': '43.55,7.05,43.81,7.53', 'maxd': 5000,
        'zones': {'vieuxnice': (43.6965, 7.2760), 'centre': (43.6995, 7.2730), 'promenade': (43.6950, 7.2600), 'port': (43.6995, 7.2840),
                  'cimiez': (43.7160, 7.2730), 'liberation': (43.7160, 7.2570), 'ouest': (43.6800, 7.2300), 'saintisidore': (43.6920, 7.1970),
                  'cagnes': (43.6636, 7.1489), 'villefranche': (43.7040, 7.3115), 'vence': (43.7225, 7.1119), 'est': (43.7180, 7.2950),
                  'menton': (43.7765, 7.5040), 'antibes': (43.5808, 7.1239)},
    },
    # Édition Carcassonne (29/12/2026, accord de Christophe : « ok pour le touriste à Carcassonne… GO ») : cachée ; DATAtourisme (offres Tourinsoft de l'Aude) + OpenAgenda ; zones = clés C
    'carcassonne': {
        'geo': '43.20,2.35,30km', 'bbox': '42.98,2.05,43.40,2.72', 'maxd': 9000,
        'zones': {'cite': (43.2063, 2.3637), 'bastide': (43.2128, 2.3520), 'trebes': (43.2106, 2.4423), 'cabardes': (43.2850, 2.3700),
                  'ouest': (43.2390, 2.2400), 'limoux': (43.0547, 2.2189),
                  'capendu': (43.1849, 2.5597), 'sud': (43.1559, 2.3066),
                  'minervois': (43.3300, 2.6000), 'corbieres': (43.1050, 2.6500)},  # 29/12 16 h (Christophe : « rajoute-les »)  # 29/12 (Christophe : « oui ») : Capendu (Le Chai) et Couffoulens ajoutés
    },
    # Appli DraguignanInTheAir (30/12/2026, demande spéciale de Christophe, comme Carcassonne) : DATAtourisme (offres de l'Office de tourisme
    # Dracénie Provence Verdon) + OpenAgenda ; zones = secteurs de la Dracénie, centres = mairies géocodées par l'action « Géocodage »
    'draguignan': {
        'geo': '43.55,6.45,30km', 'bbox': '43.38,6.10,43.78,6.70', 'maxd': 9000,
        'zones': {'draguignan': (43.538052, 6.463491), 'nord': (43.612751, 6.481568), 'artuby': (43.70971, 6.508626),
                  'est': (43.471391, 6.566297), 'sud': (43.463103, 6.478947), 'lorgues': (43.493323, 6.360002),
                  'salernes': (43.562812, 6.233419)},
    },
    # Édition Barcelone (27/12/2026, accord de Christophe) : cachée ; agenda culturel open data de la Generalitat (live_odm.py) ; zones = clés C
    'barcelone': {
        'nodt': True, 'geo': '41.39,2.16,12km', 'bbox': '41.32,2.05,41.47,2.23', 'maxd': 4000,
        'zones': {'ciutatvella': (41.3826, 2.1769), 'eixample': (41.3950, 2.1720), 'esquerra': (41.3850, 2.1550), 'gracia': (41.4036, 2.1567),
                  'montjuic': (41.3700, 2.1560), 'poblenou': (41.4030, 2.1990), 'lescorts': (41.3809, 2.1228), 'sarria': (41.4010, 2.1380),
                  'horta': (41.4230, 2.1560), 'hospitalet': (41.3569, 2.1259)},
    },
    # Édition Madrid (27/12/2026, accord de Christophe : « branche toutes les sources automatiques ») : cachée jusqu'à son accord.
    # Pas de DATAtourisme ni d'OpenAgenda en Espagne (nodt) : seulement l'agenda open data de la Ville (live_odm.py, datos.madrid.es).
    # zones = clés C de data/guide/madrid.json
    'madrid': {
        'nodt': True, 'geo': '40.42,-3.70,15km', 'bbox': '40.31,-3.84,40.52,-3.55', 'maxd': 6000,
        'zones': {'centro': (40.4168, -3.7065), 'malasana': (40.4255, -3.7035), 'letras': (40.4150, -3.6985), 'prado': (40.4150, -3.6900),
                  'salamanca': (40.4290, -3.6790), 'chamberi': (40.4360, -3.6990), 'chamartin': (40.4500, -3.6820), 'lavapies': (40.4080, -3.6990),
                  'arganzuela': (40.3930, -3.6950), 'moncloa': (40.4250, -3.7150), 'sanblas': (40.4350, -3.6010), 'villaverde': (40.3290, -3.7120)},
    },
    # Éditions Gand et Anvers (27/12/2026, demande de Christophe) : cachées ; sources gratuites en attendant la clé UiTdatabank (live_odm.py :
    # Visit Gent en Linked Open Data + agendas schema.org des salles). nodt : ni DATAtourisme ni OpenAgenda. zones = clés C.
    'gand': {
        'nodt': True, 'geo': '51.05,3.72,8km', 'bbox': '51.00,3.65,51.09,3.80', 'maxd': 5000,
        'zones': {'centre': (51.054, 3.7225), 'patershol': (51.0575, 3.724), 'kouter': (51.0485, 3.726), 'stpieters': (51.041, 3.72), 'citadel': (51.038, 3.7215), 'bijloke': (51.044, 3.7175), 'dampoort': (51.063, 3.733), 'ledeberg': (51.035, 3.748), 'stade': (51.03, 3.705)},
    },
    'anvers': {
        'nodt': True, 'geo': '51.21,4.41,10km', 'bbox': '51.08,4.33,51.26,4.50', 'maxd': 5000,
        'zones': {'centre': (51.2205, 4.4015), 'meir': (51.2155, 4.408), 'eilandje': (51.2305, 4.406), 'zuid': (51.2075, 4.391), 'centraal': (51.2168, 4.419), 'zurenborg': (51.209, 4.435), 'deurne': (51.224, 4.455), 'berchem': (51.196, 4.407), 'nord': (51.229, 4.42), 'boom': (51.0898, 4.3843)},
    },
}

SAMPLE = os.environ.get('SAMPLE') == '1'


# Métropole Européenne de Lille entière (20/12/2026, demande de Christophe) : les 95 communes, dans un fichier à part (data/live/mel.json).
# L'édition « lille » du guide et les applis Roubaix / Annœullin gardent data/live/lille.json (9 communes).
_MEL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'communes_mel.json'), encoding='utf-8'))
METROS['mel'] = {
    'geo': '50.64,3.03,26km',
    'bbox': '50.50,2.77,50.80,3.30',
    'communes': dict({c['norm']: c['cle'] for c in _MEL}, **{
        'lomme': 'lille', 'hellemmes': 'lille', 'hellemmes lille': 'lille', 'lille lomme': 'lille', 'lille hellemmes': 'lille',
        'saint andre': 'saintandrelezlille', 'st andre lez lille': 'saintandrelezlille', 'faches': 'fachesthumesnil'}),
}


def norm(s):
    s = str(s or '').replace('œ', 'oe').replace('Œ', 'Oe')
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def first(v):
    if isinstance(v, list):
        return v[0] if v else None
    return v


def lang_text(v, lang):
    """Les libellés arrivent en {"fr": "…"} ou {"fr": ["…"]} ou en liste de tels objets."""
    v = first(v) if isinstance(v, list) and v and isinstance(v[0], dict) else v
    if isinstance(v, dict):
        x = v.get(lang) or v.get('@' + lang)
        x = first(x)
        return (x or '').strip() if isinstance(x, str) else ''
    if isinstance(v, str) and lang == 'fr':
        return v.strip()
    return ''


# Programmes et agendas (20/12/2026, accord de Christophe) : une liste d'activités sur un mois ou une saison n'est pas un rendez-vous.
# Les programmes d'un jour précis et ceux de Noël (« Programme du 20/12 au Village de Noël ») sont gardés.
PROGRAMME = re.compile(
    r"\bprogramm(?:e|ation)s?\b.*\b(?:automne|hiver|printemps|[ée]t[ée]|trimestre|mois de|janvier|f[ée]vrier|mars|avril|mai|juin|juillet|"
    r"ao[uû]t|septembre|octobre|novembre|d[ée]cembre)\b|: tout le programme$|^points paris emploi\b|^agenda culturel du conservatoire\b|^la programmation de la fabrique\b|^piscines parisiennes\b.*programme|: (?:le )?programme (?:dans le \d+e|[àa] l['’]occasion)\b|^l['’]agenda d[ue]\b", re.I)


def est_programme(titre):
    return bool(PROGRAMME.search(titre or '')) and not re.search(r'no[ëe]l|\d{1,2}/\d{1,2}', titre, re.I)


# Fiches automatiques remplacées par des séances vérifiées à la main dans data/ajouts/<ville>.json : (ville, titre exact).
REMPLACEES = {('limoges', "La tournée d'été")}  # 20/12/2026, accord de Christophe : la fiche affichait une période continue sans heures


def titres(fr, en, nl):
    """Titres EN et NL d'un rendez-vous (20/12/2026, Christophe) : jamais l'un sans l'autre.
    Le guide affiche les deux dès que l'anglais existe : un néerlandais vide donnait une fiche sans titre.
    Sans titre néerlandais : l'anglais ; néerlandais sans anglais : le titre français sert d'anglais."""
    fr, en, nl = (fr or '').strip(), (en or '').strip(), (nl or '').strip()
    if en in ('', fr) and nl in ('', fr):
        return '', ''
    return en or fr, nl or en


def get(o, *path):
    for p in path:
        if o is None:
            return None
        if isinstance(o, list):
            o = first(o)
        if isinstance(o, dict):
            o = o.get(p)
        else:
            return None
    return o


def dist(a, b, c, d):
    x = math.radians(d - b) * math.cos(math.radians((a + c) / 2))
    y = math.radians(c - a)
    return math.hypot(x, y) * 6371000


def fetch(url, key):
    req = urllib.request.Request(url, headers={'X-API-Key': key, 'Accept': 'application/json',
                                               'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'})
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=90))
        except Exception as e:  # noqa: BLE001
            print('  essai', i + 1, e)
            time.sleep(5 * (i + 1))
    raise RuntimeError('API injoignable')


def all_objects(m, key):
    q = urllib.parse.urlencode({'geo_distance': m['geo'], 'page_size': 100, 'lang': 'fr,en,nl',
                                'fields': 'uuid,label,type,isLocatedAt,takesPlaceAt,offers,hasBeenCreatedBy,hasAudience,hasTheme,hasContact'})
    url = API + '?' + q
    objs, n = [], 0
    while url and n < 120:
        j = fetch(url, key)
        objs += j.get('objects') or []
        meta = j.get('meta') or {}
        nxt = meta.get('next')
        url = (nxt if nxt and nxt.startswith('http') else ('https://api.datatourisme.fr' + nxt if nxt else None))
        n += 1
        print('  page', n, len(objs), '/', meta.get('total'))
    return objs


TYPE_RULES = [
    ('cine', r'Screening|Cin[eé]ma|Film'),
    ('sport', r'Sport|Competition|Race|Match'),
    ('expo', r'Exhibition|VisualArts|Exposition|Visit|Patrimoine|Heritage'),
    ('atel', r'Workshop|Conference|Training|Course|Reading|Atelier|Rencontre|Lecture'),
    ('fete', r'Market|Fair|Festival|Carnival|Fete|Party|Brocante|Braderie|Local'),
    ('spec', r'Show|Concert|Theater|Theatre|Dance|Music|Opera|Circus|Spectacle|Comedy'),
]
KW_RULES = [
    ('cine', r'\bcin[eé]|\bfilm|projection'),
    ('sport', r'\bcourse\b|match|tournoi|sport|marathon|trail|randonn'),
    ('expo', r'expo|mus[eé]e|visite'),
    ('atel', r'atelier|conf[eé]rence|rencontre|lecture|stage'),
    ('fete', r'march[eé]|f[eê]te|festival|brocante|braderie|carnaval|\bpuces\b|vide-grenier'),
    ('spec', r'concert|th[eé][aâ]tre|spectacle|danse|op[eé]ra|cirque|humour|stand'),
]


def kind(o, title, long=False):
    tl = o.get('type') or []
    if 'Exhibition' in tl:
        return 'expo'
    for k, rx in KW_RULES:
        if re.search(rx, title, re.I):
            return k
    t = ' '.join(x if isinstance(x, str) else '' for x in (o.get('type') or []))
    t = t.replace('FairOrShow', 'Fair')
    for k, rx in TYPE_RULES:
        if re.search(rx, t, re.I):
            return k
    return 'expo' if long or 'CulturalEvent' in tl else 'fete'


def price_of(o):
    """Renvoie (texte prix, gratuit 0/1)."""
    blob = json.dumps(o.get('offers') or [], ensure_ascii=False)
    vals = [float(x) for x in re.findall(r'"(?:schema:)?minPrice"\s*:\s*\[?\s*"?([0-9]+(?:\.[0-9]+)?)', blob)]
    vals += [float(x) for x in re.findall(r'"(?:schema:)?price"\s*:\s*\[?\s*"?([0-9]+(?:\.[0-9]+)?)', blob)]
    info = ''
    for off in (o.get('offers') or []):
        for ps in (off.get('priceSpecification') or []) if isinstance(off, dict) else []:
            t = lang_text(ps.get('additionalInformation'), 'fr') if isinstance(ps, dict) else ''
            if t:
                info = t; break
        if info:
            break
    free = (vals and max(vals) == 0) or bool(re.search(r'gratuit|entr[ée]e libre|libre et gratuit', info, re.I) and not re.search(r'\d\s*€', info))
    if free:
        return ('gratuit', 1)
    if info and not vals:
        info = re.sub(r'\s+', ' ', info).strip()
        return ((info[:57] + '…') if len(info) > 60 else info, 0)
    vals = [v for v in vals if v > 0]
    if vals:
        v = min(vals)
        txt = ('%d €' % v) if v == int(v) else ('%.2f €' % v).replace('.', ',')
        return ('à partir de ' + txt if len(set(vals)) > 1 else txt, 0)
    return ('', 0)


def family(o, title):
    blob = json.dumps(o.get('hasAudience') or o.get('isDedicatedTo') or [], ensure_ascii=False) + ' ' + title
    return 1 if re.search(r'[Ff]amil|[Ee]nfant|[Jj]eune public|Children|Kids|[Bb][eé]b[eé]', blob) else 0


def heure_texte(txt):
    """Première heure de début lisible dans un texte d'horaires : « 20h30 », « 20 h », « 20:30 »."""
    txt = re.sub(r'(dur[ée]e|pendant|environ)\s*:?\s*\d+\s*h\s*\d*', ' ', txt or '', flags=re.I)  # durées, pas des heures
    for m in re.finditer(r'(?<![\d:/])([01]?\d|2[0-3])\s*(?:h|H|:)\s*([0-5]\d)?(?![\d/])', txt):
        if 7 <= int(m.group(1)) <= 23:  # « 1h30 » ou « 2h » sont presque toujours des durées
            return '%02d:%s' % (int(m.group(1)), m.group(2) or '00')
    return ''


def periods(o):
    out = []
    for p in (o.get('takesPlaceAt') or []):
        if not isinstance(p, dict):
            continue
        s = first(p.get('startDate')); e = first(p.get('endDate')) or s
        if not s:
            continue
        t = first(p.get('startTime')) or ''
        t = t[:5] if re.match(r'^\d\d:\d\d', t or '') else ''
        if not t:  # 20/12/2026 : beaucoup d'offices de tourisme écrivent l'heure seulement en texte (« Jeudi 4 février 2027 à partir de 20h30. »)
            t = heure_texte(lang_text(p.get('openingDetails'), 'fr') if isinstance(p.get('openingDetails'), dict) else str(p.get('openingDetails') or ''))
        out.append((s[:10], e[:10], t))
    return out


# Adresse de rue pour les lieux DATAtourisme qui n'ont ni nom ni rue (seulement la commune).
# Recherche inverse Nominatim (OpenStreetMap), 1 requête/s, au plus 150 nouvelles par passage,
# résultats gardés dans data/live/_adresses.json (clé « lat,lon » à 5 décimales). © contributeurs OpenStreetMap (ODbL).
ADR_PATH = os.path.join('data/live', '_adresses.json')
try:
    ADR = json.load(open(ADR_PATH, encoding='utf-8'))
except Exception:  # noqa: BLE001
    ADR = {}
ADR_BUDGET = [150]
ADR_DIRTY = [False]


def street_of(lat, lon):
    k = '%.5f,%.5f' % (lat, lon)
    if k in ADR:
        return ADR[k]
    if ADR_BUDGET[0] <= 0:
        return ''
    ADR_BUDGET[0] -= 1
    import time
    time.sleep(1.1)
    url = 'https://nominatim.openstreetmap.org/reverse?' + urllib.parse.urlencode(
        {'format': 'jsonv2', 'lat': lat, 'lon': lon, 'zoom': 18, 'addressdetails': 1, 'accept-language': 'fr'})
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'MetropoleInTheAir/1.0 (contact@metropoleintheair.com)'})
        j = json.load(urllib.request.urlopen(req, timeout=30))
        a = j.get('address') or {}
        road = a.get('road') or a.get('pedestrian') or a.get('square') or a.get('footway') or a.get('place') or ''
        txt = ((a.get('house_number', '') + ' ' + road).strip()) if road else ''
    except Exception as e:  # noqa: BLE001
        print('  adresse introuvable', k, e)
        return ''
    ADR[k] = txt
    ADR_DIRTY[0] = True
    return txt


def save_adr():
    if ADR_DIRTY[0]:
        json.dump(ADR, open(ADR_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        print('  adresses en cache :', len(ADR))


def place_of(o, m):
    loc = first(o.get('isLocatedAt')) or {}
    geo = loc.get('geo') or loc.get('schema:geo') or {}
    geo = first(geo) or {}
    try:
        lat = float(first(geo.get('latitude') or geo.get('schema:latitude')))
        lon = float(first(geo.get('longitude') or geo.get('schema:longitude')))
    except (TypeError, ValueError):
        return None
    addr = first(loc.get('address') or loc.get('schema:address')) or {}
    town = first(addr.get('addressLocality') or addr.get('schema:addressLocality')) or ''
    if isinstance(town, dict):
        town = lang_text(town, 'fr')
    city = zone_of(m, lat, lon, town)
    if not city:
        return ('outside', town)
    name = ''
    for cand in (loc.get('name'), loc.get('schema:name'), loc.get('rdfs:label'), loc.get('label')):
        name = lang_text(cand, 'fr') if cand else ''
        if name:
            break
    if not name:
        street = first(addr.get('streetAddress') or addr.get('schema:streetAddress')) or ''
        name = street if isinstance(street, str) else ''
    if not name or norm(name) == norm(town):
        rue = street_of(lat, lon)
        name = rue or name or town
    key = 'dt_' + hashlib.md5(('%.4f,%.4f,%s' % (lat, lon, norm(name))).encode()).hexdigest()[:10]
    return (key, [name, city, round(lat, 5), round(lon, 5)])


def zone_of(m, lat, lon, town):
    if 'zones' in m:
        best, bd = None, m['maxd']
        for zk, zc in m['zones'].items():
            d0 = dist(lat, lon, zc[0], zc[1])
            if d0 < bd:
                best, bd = zk, d0
        return best
    return m['communes'].get(norm(town))


def oa_rows(slug, m, events, places, seen_t, stats, today, horizon):
    key = os.environ.get('OPENAGENDA_KEY', '').strip()
    if not key:
        return
    try:
        import live_oa
        from zoneinfo import ZoneInfo
        tz = ZoneInfo('Europe/Paris')
        evs = live_oa.events(slug, key, horizon.isoformat() + 'T23:59:59Z')
    except Exception as e:  # noqa: BLE001
        print('  OpenAgenda ÉCHEC', e); return
    stats['oa_fiches'] = len(evs); n0 = len(events)
    for ev in evs:
        title = (ev['title'].get('fr') or next(iter(ev['title'].values()), '') or '').strip()
        if not title:
            continue
        if re.match(r'^(march[eé]|halles?)\b', title, re.I) and not re.search(
                r'no[eë]l|cr[ée]ateur|livre|\bart|puces|brocante|antiquit|wazemmes|nocturne|gourmand|terroir|producteurs', title, re.I):
            continue
        if re.search(r'\bmesses?\b|pri[eè]re|chapelet|adoration|cat[ée]ch|v[eê]pres|eucharist|confession|journ[ée]e du pardon|semaine sainte|'
                     r'retraite spirituelle|\bcours de\b|cours hebdo|permanence|r[ée]union d.information|conseil municipal|webinaire|'
                     r'tr[ée]sorerie|entrepreneur|recrutement|job dating|formation professionnelle', title, re.I):
            stats['oa_ecartes'] = stats.get('oa_ecartes', 0) + 1
            continue
        if re.search(r'^en ligne$|^online$|visio', (ev['place'] or '').strip(), re.I) or re.search(r'\bPME\b|\bTPE\b|start-?up', title):
            stats['oa_ecartes'] = stats.get('oa_ecartes', 0) + 1
            continue
        city = zone_of(m, ev['lat'], ev['lon'], ev['city'])
        if not city:
            stats['oa_hors_zone'] = stats.get('oa_hors_zone', 0) + 1  # 27/12/2026 : écartées car hors de la zone de l'édition
            continue
        nt, npl = norm(title), norm(ev['place'])
        if nt and npl and (nt == npl or (len(nt) > 3 and nt in npl) or re.search(r'exposition permanente|collections? permanentes?', title, re.I)):
            stats['oa_ecartes'] = stats.get('oa_ecartes', 0) + 1  # fiche « lieu » ou permanente, pas un rendez-vous
            continue
        name = (ev['place'] or ev['city'] or '').strip()
        pk = 'oa_' + hashlib.md5(('%.4f,%.4f,%s' % (ev['lat'], ev['lon'], norm(name))).encode()).hexdigest()[:10]
        cond = (ev['conditions'].get('fr') or '') if isinstance(ev['conditions'], dict) else ''
        cond = re.sub(r'\s+', ' ', cond).strip()
        if re.search(r'gratuit|entr[ée]e libre|libre et gratuit|sans r[ée]servation, gratuit', cond, re.I) and not re.search(r'\d\s*€', cond):
            price, free = 'gratuit', 1
        else:
            price, free = ((cond[:57] + '…') if len(cond) > 60 else cond), 0
        age = ev['age'] if isinstance(ev['age'], dict) else {}
        kw = json.dumps(ev['keywords'], ensure_ascii=False)
        fam = 1 if ((age.get('min') is not None and age.get('min') <= 6) or re.search(r'famil|enfant|jeune public|b[ée]b[ée]', kw + ' ' + title, re.I)) else 0
        ty = kind({'type': []}, title + ' ' + kw)
        if ty == 'fete' and not re.search(r'f[eê]te|festival|march|brocante|braderie|carnaval|puces|guinguette|bal\b|soir[ée]e', title + ' ' + kw, re.I) and \
                re.search(r'z[ée]nith|th[ée][aâ]tre|transbordeur|triton|grand mix|arena|op[ée]ra|auditorium|aéronef|splendid|sébastopol|olympia|salle|cabaret|comedy|boui', name + ' ' + title, re.I):
            ty = 'spec'
        if ty == 'fete' and not re.search(r'f[eê]te|festival|march|brocante|braderie|carnaval|puces|guinguette|bal\b|soir[ée]e|no[eë]l|r[ée]veillon|f[eê]tes', title + ' ' + kw, re.I):
            if re.search(r'm[ée]diath[eè]que|biblioth[eè]que|ludoth[eè]que', name, re.I):
                ty = 'atel'
            elif re.search(r'mus[ée]e|galerie|institut|centre culturel', name, re.I):
                ty = 'expo'
            else:
                ty = 'spec'
        en = (ev['title'].get('en') or '').strip(); nl = (ev['title'].get('nl') or '').strip()
        tims = []
        for t in ev['timings']:
            try:
                b = dt.datetime.fromisoformat(str(t.get('begin')).replace('Z', '+00:00')).astimezone(tz)
                e = dt.datetime.fromisoformat(str(t.get('end') or t.get('begin')).replace('Z', '+00:00')).astimezone(tz)
            except Exception:  # noqa: BLE001
                continue
            tims.append((b, e))
        tims = sorted(x for x in tims if x[1].date() >= today and x[0].date() <= horizon)
        if not tims:
            continue
        rows = []
        if seances.regrouper(len(tims), (tims[-1][1].date() - max(tims[0][0].date(), today)).days, any(b.hour or b.minute for b, _ in tims), ty):
            rows.append((max(tims[0][0].date(), today), '', tims[-1][1].date().isoformat()))
        else:
            for b, e in tims[:40]:
                span = (e.date() - b.date()).days
                if span > 10:
                    rows.append((max(b.date(), today), '', e.date().isoformat()))
                elif b.date() >= today:
                    rows.append((b.date(), b.strftime('%H:%M') if (b.hour or b.minute) else '', ''))
        added = 0
        for d, t, end in rows:
            k = (d.isoformat(), norm(title))
            if k in seen_t:
                stats['doublons'] += 1; continue
            seen_t.add(k)
            events.append([d.isoformat(), t, title, pk, price, free, fam, ty, 2, end, en if en != title else '',
                           nl if nl != title else '', 'OpenAgenda – ' + ev['agenda']])
            added += 1
        if added:
            places[pk] = [name[:80], city, round(ev['lat'], 5), round(ev['lon'], 5)]
    stats['oa_rendez_vous'] = len(events) - n0


def creator(o):
    c = o.get('hasBeenCreatedBy') or {}
    c = first(c) or {}
    for k in ('legalName', 'schema:legalName', 'name', 'rdfs:label'):
        v = c.get(k) if isinstance(c, dict) else None
        v = lang_text(v, 'fr') if isinstance(v, dict) else first(v)
        if isinstance(v, str) and v.strip():
            return v.strip()
    return ''


def stations(m, slug):
    path = os.path.join(OUT, 'stations_%s.json' % slug)
    if os.path.exists(path) and time.time() - os.path.getmtime(path) < 6 * 86400:
        try:
            return json.load(open(path))
        except Exception:  # noqa: BLE001
            pass
    b = m['bbox']
    q = ('[out:json][timeout:90];(node["railway"="station"]["station"="subway"](%s);node["railway"="station"]["subway"="yes"](%s);'
         'node["public_transport"="station"]["subway"="yes"](%s);node["railway"="tram_stop"](%s););out;') % (b, b, b, b)
    for url in ('https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'):
        try:
            req = urllib.request.Request(url, data=urllib.parse.urlencode({'data': q}).encode(),
                                         headers={'User-Agent': 'MetropoleInTheAir/1.0'})
            data = json.load(urllib.request.urlopen(req, timeout=120))
            st = []
            for e in data['elements']:
                t = e.get('tags', {})
                if t.get('name'):
                    st.append(['t' if t.get('railway') == 'tram_stop' else 'm', t['name'], e['lat'], e['lon']])
            json.dump(st, open(path, 'w'), ensure_ascii=False)
            return st
        except Exception as e:  # noqa: BLE001
            print('  overpass', url, e)
    return json.load(open(path)) if os.path.exists(path) else []


def build(slug, m, key):
    today = dt.date.today()
    horizon = dt.date(today.year + 1, 12, 31)
    raw = [] if m.get('nodt') else all_objects(m, key)  # nodt : villes hors de France (pas de DATAtourisme)
    if SAMPLE:
        json.dump(raw[:3], open(os.path.join(OUT, '_sample_%s.json' % slug), 'w'), ensure_ascii=False, indent=1)
        for o in raw[:3]:
            o2 = {k: v for k, v in o.items() if k not in ('hasDescription',)}
            print('ECHANTILLON', json.dumps(o2, ensure_ascii=False)[:5000])
    n_diag = 0
    for o in raw:  # diagnostic des horaires : fiches dont aucune période n'a d'heure de début
        tp = o.get('takesPlaceAt') or []
        if tp and not any(first(p.get('startTime')) for p in tp if isinstance(p, dict)) and n_diag < 4:
            n_diag += 1
            print('SANS_HEURE', slug, json.dumps({k: o.get(k) for k in ('rdfs:label', 'label', 'type', 'takesPlaceAt')}, ensure_ascii=False)[:2500])
    events, places, seen = [], {}, set()
    stats = {'fiches': len(raw), 'hors_villes': 0, 'sans_lieu': 0, 'sans_date': 0, 'passees': 0, 'doublons': 0}
    outside = {}
    for o in raw:
        title = lang_text(o.get('rdfs:label') or o.get('label'), 'fr')
        if not title:
            continue
        # marchés alimentaires ordinaires (hebdomadaires) : trop nombreux, peu utiles dans un guide de sorties
        if re.match(r'^(march[eé]|halles?)\b', title, re.I) and not re.search(
                r'no[eë]l|cr[ée]ateur|livre|\bart|puces|brocante|antiquit|wazemmes|nocturne|gourmand|terroir|producteurs', title, re.I):
            stats['marches'] = stats.get('marches', 0) + 1
            continue
        pl = place_of(o, m)
        if not pl:
            stats['sans_lieu'] += 1; continue
        if pl[0] == 'outside':
            stats['hors_villes'] += 1; outside[pl[1]] = outside.get(pl[1], 0) + 1; continue
        pk, pv = pl
        per = periods(o)
        if not per:
            stats['sans_date'] += 1; continue
        en = lang_text(o.get('rdfs:label') or o.get('label'), 'en')
        nl = lang_text(o.get('rdfs:label') or o.get('label'), 'nl')
        en, nl = titres(title, en, nl)
        price, free = price_of(o)
        fam = family(o, title)
        ty = kind(o, title, any((dt.date.fromisoformat(e2) - dt.date.fromisoformat(s2)).days > 10 for s2, e2, _ in per if re.match(r'\d{4}-\d\d-\d\d$', s2) and re.match(r'\d{4}-\d\d-\d\d$', e2)))
        who = creator(o)
        rows = 0
        fut = sorted(x for x in per if x[1] >= today.isoformat() and x[0] <= horizon.isoformat())
        if len(fut) > 8:
            a, b = max(fut[0][0], today.isoformat()), max(x[1] for x in fut)
            if seances.regrouper(len(fut), (dt.date.fromisoformat(b) - dt.date.fromisoformat(a)).days, any(x[2] for x in fut), ty):
                per = [(a, b, '')]
            else:
                per = fut  # spectacles : chaque date avec son heure
        for s, e, t in sorted(per):
            try:
                ds, de = dt.date.fromisoformat(s), dt.date.fromisoformat(e)
            except ValueError:
                continue
            if de < today or ds > horizon:
                stats['passees'] += 1; continue
            span = (de - ds).days
            if span > 10:  # longue durée : une seule ligne avec la date de fin
                days = [(max(ds, today), de.isoformat())]
            else:
                days = [(ds + dt.timedelta(i), '') for i in range(span + 1)]
            for d, end in days:
                if d < today or d > horizon:
                    continue
                k = (d.isoformat(), norm(title), pk)
                if k in seen:
                    stats['doublons'] += 1; continue
                seen.add(k)
                events.append([d.isoformat(), t, title, pk, price, free, fam, ty, 1, end, en, nl, who])
                rows += 1
                if rows >= 40:
                    break
            if rows >= 40:
                break
        if rows:
            places[pk] = pv
    seen_t = {(k[0], k[1]) for k in seen}
    src = '' if m.get('nodt') else 'DATAtourisme (Licence Ouverte Etalab 2.0)'
    if slug in ('paris', 'parisv'):  # 19/12/2026 : agenda « Que faire à Paris ? » de la Ville de Paris (open data, ODbL)
        try:
            import live_qfap
            from zoneinfo import ZoneInfo
            live_qfap.rows(m, events, places, seen_t, stats, today, horizon, zone_of, norm, ZoneInfo('Europe/Paris'))
            src += ' ; Que faire à Paris ? – Ville de Paris (ODbL : ce fichier est diffusé sous Open Database License)'
        except Exception as e:  # noqa: BLE001
            print('  Que faire à Paris ÉCHEC', e)
    if not m.get('nodt'):
        oa_rows(slug, m, events, places, seen_t, stats, today, horizon)
    try:  # 19/12/2026 : agendas open data des métropoles (Nantes, Bordeaux), après OpenAgenda, sans doublon de titre
        import live_odm
        if slug in live_odm.SOURCES:
            from zoneinfo import ZoneInfo
            src += (' ; ' if src else '') + live_odm.rows(slug, m, events, places, seen_t, stats, today, horizon, zone_of, norm, ZoneInfo('Europe/Paris'))
    except Exception as e:  # noqa: BLE001
        print('  agenda open data ÉCHEC', e)
    n0 = len(events)
    events = [r for r in events if not est_programme(r[2])]
    n1 = len(events)
    events = [r for r in events if (slug, (r[2] or '').replace('’', "'").strip()) not in REMPLACEES]
    stats['programmes_masques'] = n0 - n1
    used = {r[3] for r in events}
    places = {k: v for k, v in places.items() if k in used}
    for r in events:  # toutes sources : aucun titre EN ou NL vide isolé
        if len(r) > 11 and bool(r[10]) != bool(r[11]):
            r[10], r[11] = titres(r[2], r[10], r[11])
    events.sort(key=lambda r: (r[0], r[1] or '99', r[2]))
    st_list = stations(m, slug)
    st = {}
    for pk, (n, c, la, lo) in places.items():
        best = None
        for kd, sn, sla, slo in st_list:
            d = dist(la, lo, sla, slo)
            if best is None or d < best[2]:
                best = (sn, kd, d)
        if best and best[2] <= 1300:
            st[pk] = [best[0], best[1], max(1, round(best[2] * 1.3 / 80))]
    stats['rendez_vous'] = len(events); stats['lieux'] = len(places)
    # 20/12/2026 (Christophe, protection des données) : marque invisible pour prouver une copie.
    # Un caractère « gluon de mots » (U+2060, invisible, sans effet sur l'affichage ni la recherche)
    # est ajouté à la fin d'environ 1 titre sur 40, choisi par une empreinte du titre et de la date.
    # Un site qui recopie l'agenda en bloc emporte ces marques ; l'historique Git date leur présence ici.
    for r in events:
        if r[2] and not r[2].endswith('\u2060') and int(hashlib.md5(('ita|' + r[0] + '|' + r[2]).encode()).hexdigest()[:4], 16) % 40 == 0:
            r[2] = r[2] + '\u2060'
    stats['marques'] = sum(1 for r in events if r[2].endswith('\u2060'))
    stats['communes_hors_edition'] = dict(sorted(outside.items(), key=lambda x: -x[1])[:15])
    out = {'generated': dt.datetime.now(dt.timezone.utc).isoformat(timespec='minutes'), 'metro': slug,
           'source': src, 'events': events, 'places': places, 'st': st,
           'stats': stats}
    return out


def main():
    key = os.environ.get('DATATOURISME_KEY', '').strip()
    only = [x for x in os.environ.get('ONLY', '').split(',') if x]  # essai : seulement ces zones (sans DATAtourisme)
    if only:
        for slug in list(METROS):
            if slug not in only:
                METROS.pop(slug)
    if not key and not (only and all(METROS[k].get('nodt') for k in METROS)):
        print('DATATOURISME_KEY absente : rien à faire.')
        return 0
    os.makedirs(OUT, exist_ok=True)
    ok = False
    for slug, m in METROS.items():
        print('==', slug)
        try:
            out = build(slug, m, key)
        except Exception as e:  # noqa: BLE001
            print('  ÉCHEC', slug, e)
            continue
        if not out['events']:
            print('  aucun rendez-vous : fichier précédent conservé')
            continue
        path = os.path.join(OUT, slug + '.json')
        json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
        print('  ', json.dumps(out['stats'], ensure_ascii=False))
        ok = True
    save_adr()
    return 0 if (ok or SAMPLE) else 1


if __name__ == '__main__':
    sys.exit(main())
