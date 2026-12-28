# Démo « Weppes rurales » (28/12/2026) : fabrique weppes-rurales/index.html à partir de la démo Ma ville d'Annœullin
# (annoeullin-app/ma-ville). 10 villages : Aubers, Escobecques, Fournes-en-Weppes, Fromelles, Herlies, Illies,
# Le Maisnil, Marquillies, Radinghem-en-Weppes, Wicres. Sans ventes privées, sans « Proposer », sans blason.
# Usage : python3 tools/weppes_rurales.py /chemin/vers/annoeullin-app/ma-ville/index.html
import re, sys, pathlib
SRC = pathlib.Path(sys.argv[1]).read_text()
OUT = pathlib.Path(__file__).resolve().parent.parent / 'weppes-rurales' / 'index.html'
s = SRC

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n < 1 or (count and n != count):
        raise SystemExit(f'motif trouvé {n} fois (attendu {count}) : {old[:80]!r}')
    s = s.replace(old, new)

def resub(pat, new, flags=0, mini=1):
    global s
    s2, n = re.subn(pat, new, s, flags=flags)
    if n < mini:
        raise SystemExit(f'motif regex absent : {pat[:80]!r}')
    s = s2

# --- En-tête, titre, statistiques
rep("<title>AnnoeullinInTheAir – les sorties d'Annœullin et des environs</title>",
    "<title>WeppesInTheAir – les sorties de 10 villages des Weppes (démo)</title>")
rep('content="Spectacles, expos, ateliers, fêtes et sorties en famille à Annœullin et aux alentours. Gratuit, sans inscription."',
    'content="Agenda, vœux, spectacles et sorties de 10 villages des Weppes : Aubers, Fromelles, Herlies, Illies, Marquillies… Démonstration."')
rep('<meta name="apple-mobile-web-app-title" content="AnnoeullinInTheAir">', '<meta name="apple-mobile-web-app-title" content="WeppesInTheAir">\n<meta name="robots" content="noindex">')
rep("k='annoeullin-plus'", "k='weppes-rurales'")
rep("localStorage.getItem('aac_'+k)", "localStorage.getItem('wpr_'+k)")
rep("localStorage.setItem('aac_'+k", "localStorage.setItem('wpr_'+k")
resub(r"'aac_", "'wpr_", mini=1)

# --- Photo (Les étangs des Weppes, Aubers : Pierre André Leclercq, CC BY 4.0)
PH = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Les_%C3%A9tangs_des_Weppes%2C_Aubers_%281%29.jpg/1280px-Les_%C3%A9tangs_des_Weppes%2C_Aubers_%281%29.jpg"
PF = "https://commons.wikimedia.org/wiki/File:Les_%C3%A9tangs_des_Weppes,_Aubers_(1).jpg"
rep("https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Annoeullin_mairie_pouillet.jpg/1280px-Annoeullin_mairie_pouillet.jpg') center 22%", PH + "') center 55%")
rep('Photo : <a href="https://commons.wikimedia.org/wiki/File:Annoeullin_mairie_pouillet.jpg" target="_blank" rel="noopener">Velvet</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a>',
    f'Photo : <a href="{PF}" target="_blank" rel="noopener">Pierre André Leclercq</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>')
rep('<div>Photo de l\'hôtel de ville : Velvet, <a href="https://commons.wikimedia.org/wiki/File:Annoeullin_mairie_pouillet.jpg">Wikimedia Commons</a>, licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</a> (couleurs modifiées).</div>',
    f'<div>Photo des étangs des Weppes à Aubers : Pierre André Leclercq, <a href="{PF}">Wikimedia Commons</a>, licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr">CC BY 4.0</a>.</div>')

# --- Bandeau du haut : pas de blason (aucun emblème officiel sans accord)
rep(' <img class="blz" src="blason.svg" alt="">\n', '')
rep('<div class="t">Annoeullin<b>InTheAir</b></div>', '<div class="t">Weppes<b>InTheAir</b></div>')
rep("<div class=\"s\">Les sorties d'Annœullin et des environs</div>", '<div class="s">10 villages des Weppes · démonstration</div>')
rep("<p>Spectacles, expos, ateliers, fêtes, sorties en famille… à Annœullin et tout près.</p>",
    "<p>Vœux, spectacles, ateliers, fêtes… dans 10 villages des Weppes, d'Aubers à Wicres.</p>")

# --- Rubriques
resub(r' <style>#ventes\{display:none!important\}</style>\n <details class="sec vp" id="ventes".*?</details>\n', '', flags=re.S)
rep("Selon vos envies, à Annœullin d'abord, puis à moins de 20 minutes.", "Selon vos envies, dans les 10 villages d'abord, puis tout autour.")
rep("<span class=\"h\">Agenda d'Annœullin, jour par jour</span>", '<span class="h">Agenda des 10 villages, jour par jour</span>')
rep("<span class=\"h\">Pas loin d'Annœullin</span>", '<span class="h">Pas loin des Weppes</span>')
resub(r' <details class="sec" id="proposer">.*?</div></details>\n', '', flags=re.S)

# --- Pied de page
rep('<div class="ftL">Annoeullin<b>InTheAir</b>', '<div class="ftL">Weppes<b>InTheAir</b>')
rep('<div>Annoeullin<b>InTheAir</b> · une appli', '<div>Weppes<b>InTheAir</b> · une appli')
rep("<div class=\"indep\">Appli indépendante, non éditée par la Ville d'Annœullin.</div>",
    '<div class="indep">Démonstration. Projet indépendant, sans lien avec les communes citées ni avec la Métropole Européenne de Lille.</div>')
rep('<div>Données : DATAtourisme (Licence Ouverte Etalab 2.0), OpenAgenda et propositions des habitants.',
    '<div>Données : OpenAgenda, DATAtourisme (Licence Ouverte Etalab 2.0), sites des mairies et annuaire Banatic.')
rep('accessibilite/?app=annoeullin&amp;l=fr', 'accessibilite/?app=weppes-rurales&amp;l=fr')
rep('<h3>Installer <em>AnnoeullinInTheAir</em></h3>', '<h3>Installer <em>WeppesInTheAir</em></h3>')

# --- Traductions des nouveaux textes (FR -> [en, nl] puis [de, es])
NEW = {
 "10 villages des Weppes · démonstration": ["10 villages of the Weppes · demo", "10 dorpen in de Weppes · demo", "10 Dörfer der Weppes · Demo", "10 pueblos de los Weppes · demostración"],
 "Vœux, spectacles, ateliers, fêtes… dans 10 villages des Weppes, d'Aubers à Wicres.": ["New Year receptions, shows, workshops, fairs… in 10 villages of the Weppes, from Aubers to Wicres.", "Nieuwjaarsrecepties, voorstellingen, workshops, feesten… in 10 dorpen van de Weppes, van Aubers tot Wicres.", "Neujahrsempfänge, Aufführungen, Workshops, Feste… in 10 Dörfern der Weppes, von Aubers bis Wicres.", "Recepciones de Año Nuevo, espectáculos, talleres, fiestas… en 10 pueblos de los Weppes, de Aubers a Wicres."],
 "Selon vos envies, dans les 10 villages d'abord, puis tout autour.": ["Based on your interests: the 10 villages first, then all around.", "Volgens uw interesses: eerst de 10 dorpen, dan de omgeving.", "Nach Ihren Interessen: zuerst die 10 Dörfer, dann die Umgebung.", "Según sus intereses: primero los 10 pueblos, luego los alrededores."],
 "Agenda des 10 villages, jour par jour": ["What's on in the 10 villages, day by day", "Agenda van de 10 dorpen, dag per dag", "Termine der 10 Dörfer, Tag für Tag", "Agenda de los 10 pueblos, día a día"],
 "Pas loin des Weppes": ["Near the Weppes", "Vlak bij de Weppes", "Nahe der Weppes", "Cerca de los Weppes"],
 "Démonstration. Projet indépendant, sans lien avec les communes citées ni avec la Métropole Européenne de Lille.": ["Demo. Independent project, not linked to the towns mentioned or to the Métropole Européenne de Lille.", "Demo. Onafhankelijk project, zonder band met de genoemde gemeenten of met de Métropole Européenne de Lille.", "Demo. Unabhängiges Projekt, ohne Verbindung zu den genannten Gemeinden oder zur Métropole Européenne de Lille.", "Demostración. Proyecto independiente, sin vínculo con los municipios citados ni con la Métropole Européenne de Lille."],
 "Photo des étangs des Weppes à Aubers : Pierre André Leclercq,": ["Photo of the Weppes ponds in Aubers: Pierre André Leclercq,", "Foto van de vijvers van de Weppes in Aubers: Pierre André Leclercq,", "Foto der Weppes-Teiche in Aubers: Pierre André Leclercq,", "Foto de los estanques de los Weppes en Aubers: Pierre André Leclercq,"],
 "Données : OpenAgenda, DATAtourisme (Licence Ouverte Etalab 2.0), sites des mairies et annuaire Banatic. Vérifiez les horaires avant de vous déplacer.": ["Data: OpenAgenda, DATAtourisme (Etalab Open Licence 2.0), town hall websites and the Banatic directory. Check times before you go.", "Gegevens: OpenAgenda, DATAtourisme (Licence Ouverte Etalab 2.0), websites van de gemeentehuizen en de Banatic-gids. Controleer de tijden voor u vertrekt.", "Daten: OpenAgenda, DATAtourisme (Licence Ouverte Etalab 2.0), Websites der Rathäuser und Banatic-Verzeichnis. Prüfen Sie die Zeiten vor dem Besuch.", "Datos: OpenAgenda, DATAtourisme (Licence Ouverte Etalab 2.0), webs de los ayuntamientos y directorio Banatic. Compruebe los horarios antes de ir."],
}
esc = lambda x: x.replace('\\', '\\\\').replace('"', '\\"')
add1 = ''.join(f'"{esc(k)}":["{esc(v[0])}","{esc(v[1])}"],' for k, v in NEW.items())
add2 = ''.join(f'"{esc(k)}":["{esc(v[2])}","{esc(v[3])}"],' for k, v in NEW.items())
rep(' "Pour vous":["For you","Voor u"],', ' "Pour vous":["For you","Voor u"],' + add1)
rep(' "Pour vous":["Für Sie","Para usted"],', ' "Pour vous":["Für Sie","Para usted"],' + add2)

# --- Les 10 villages comptent comme « chez soi »
resub(r"(\b[\w.]+)===CFG\.key", r"HOMEK(\1)")
resub(r"(\b[\w.]+)!==CFG\.key", r"!HOMEK(\1)")
rep("if(z===ZNZ(CFG.commune))return true;", "if(CFG.villages.map(ZNZ).includes(z))return true;")
rep("encodeURIComponent(where||'Annœullin')", "encodeURIComponent(where||'Weppes')")
rep("'PRODID:-//AnnoeullinInTheAir//FR'", "'PRODID:-//WeppesInTheAir//FR'")
rep("'@annoeullinaucoeur'", "'@weppesintheair'")

# --- « Où ? » : 10 villages › territoire des Weppes (MEL, 24 communes) › métropole ; ou ancienne CC de Weppes ; ou médiathèques
WEPPES = ["Haubourdin", "La Bassée", "Wavrin", "Aubers", "Beaucamps-Ligny", "Don", "Englos", "Ennetières-en-Weppes", "Erquinghem-le-Sec", "Escobecques", "Fournes-en-Weppes", "Fromelles", "Hallennes-lez-Haubourdin", "Hantay", "Herlies", "Illies", "Le Maisnil", "Marquillies", "Radinghem-en-Weppes", "Sainghin-en-Weppes", "Salomé", "Santes", "Sequedin", "Wicres"]
CCW = ["Aubers", "Bois-Grenier", "Fromelles", "Le Maisnil", "Radinghem-en-Weppes"]
import json
resub(r"const ZONES=\{pres:new Set\(\[.*?\]\.map\(ZNZ\)\),secteur:new Set\(\[.*?\]\.map\(ZNZ\)\)\};",
      lambda m: "const ZONES={pres:new Set(" + json.dumps(WEPPES, ensure_ascii=False) + ".map(ZNZ)),secteur:new Set(" + json.dumps(WEPPES, ensure_ascii=False) + ".map(ZNZ))};", flags=re.S)
rep('ZONES.synd=new Set(["Allennes-les-Marais","Annœullin","Bauvin","Carnin","Don","Provin"].map(ZNZ));',
    'ZONES.synd=new Set(' + json.dumps(CCW, ensure_ascii=False) + '.map(ZNZ));')
rep("const DECS={mel:['commune','pres','secteur','mel'],synd:['commune','synd','pres','mel'],lect:['commune','lect','mel']};",
    "const DECS={mel:['commune','pres','mel'],synd:['commune','synd','pres','mel'],lect:['commune','lect','mel']};")
V10 = "Aubers, Escobecques, Fournes-en-Weppes, Fromelles, Herlies, Illies, Le Maisnil, Marquillies, Radinghem-en-Weppes, Wicres"
ZTX = {
 'fr': ["Où ?", "Les 10 villages", "Territoire des Weppes", "Territoire des Weppes", "Métropole (MEL)", [f"Seulement les rendez-vous des 10 villages : {V10}.", "Les 24 communes du territoire des Weppes de la MEL : Haubourdin, La Bassée, Wavrin, Santes, Sainghin-en-Weppes…", "", "Les 95 communes de la Métropole Européenne de Lille, Lille comprise."]],
 'en': ["Where?", "The 10 villages", "Weppes area", "Weppes area", "Metropolis (MEL)", [f"Only events in the 10 villages: {V10}.", "The 24 towns of the MEL’s Weppes area: Haubourdin, La Bassée, Wavrin, Santes, Sainghin-en-Weppes…", "", "The 95 towns of the Métropole Européenne de Lille, Lille included."]],
 'nl': ["Waar?", "De 10 dorpen", "Gebied Weppes", "Gebied Weppes", "Metropool (MEL)", [f"Alleen activiteiten in de 10 dorpen: {V10}.", "De 24 gemeenten van het MEL-gebied Weppes: Haubourdin, La Bassée, Wavrin, Santes, Sainghin-en-Weppes…", "", "De 95 gemeenten van de Métropole Européenne de Lille, Rijsel inbegrepen."]],
 'de': ["Wo?", "Die 10 Dörfer", "Gebiet Weppes", "Gebiet Weppes", "Metropole (MEL)", [f"Nur Termine in den 10 Dörfern: {V10}.", "Die 24 Gemeinden des MEL-Gebiets Weppes: Haubourdin, La Bassée, Wavrin, Santes, Sainghin-en-Weppes…", "", "Die 95 Gemeinden der Métropole Européenne de Lille, Lille inbegriffen."]],
 'es': ["¿Dónde?", "Los 10 pueblos", "Territorio de los Weppes", "Territorio de los Weppes", "Metrópoli (MEL)", [f"Solo citas en los 10 pueblos: {V10}.", "Los 24 municipios del territorio Weppes de la MEL: Haubourdin, La Bassée, Wavrin, Santes, Sainghin-en-Weppes…", "", "Los 95 municipios de la Métropole Européenne de Lille, Lille incluida."]],
}
resub(r"const ZTX=\{fr:.*?\]\]\};", lambda m: "const ZTX=" + json.dumps(ZTX, ensure_ascii=False) + ";", flags=re.S)
rep("const DTX={fr:['Découpage','MEL (de base)','Syndicat intercommunal','Médiathèques',",
    "const DTX={fr:['Découpage','MEL (de base)','Ancienne CC de Weppes','Médiathèques',")
rep(" en:['Area type','MEL (default)','Joint council union','Libraries',", " en:['Area type','MEL (default)','Former Weppes community','Libraries',")
rep(" nl:['Indeling','MEL (standaard)','Intergemeentelijk syndicaat','Bibliotheken',", " nl:['Indeling','MEL (standaard)','Voormalige CC de Weppes','Bibliotheken',")
rep(" de:['Einteilung','MEL (Standard)','Gemeindeverband','Bibliotheken',", " de:['Einteilung','MEL (Standard)','Ehem. Gemeindeverband Weppes','Bibliotheken',")
rep(" es:['División','MEL (por defecto)','Mancomunidad','Bibliotecas',", " es:['División','MEL (por defecto)','Antigua mancomunidad de Weppes','Bibliotecas',")
ZX = {
 'fr': {'synd': ["Ancienne CC de Weppes", "Aubers, Bois-Grenier, Fromelles, Le Maisnil et Radinghem-en-Weppes : l'ancienne communauté de communes de Weppes, entrée dans la MEL le 1er janvier 2017."], 'lect': ["Médiathèques de la MEL", "Les animations des médiathèques et bibliothèques de la métropole (réseau « À suivre… »)."]},
 'en': {'synd': ["Former Weppes community", "Aubers, Bois-Grenier, Fromelles, Le Maisnil and Radinghem-en-Weppes: the former Weppes community of towns, part of the MEL since 1 January 2017."], 'lect': ["MEL libraries", "Events in libraries across the metropolis (« À suivre… » network)."]},
 'nl': {'synd': ["Voormalige CC de Weppes", "Aubers, Bois-Grenier, Fromelles, Le Maisnil en Radinghem-en-Weppes: de voormalige gemeenschap van gemeenten van de Weppes, sinds 1 januari 2017 deel van de MEL."], 'lect': ["Bibliotheken van de MEL", "Activiteiten in de bibliotheken van de metropool (netwerk « À suivre… »)."]},
 'de': {'synd': ["Ehem. Gemeindeverband Weppes", "Aubers, Bois-Grenier, Fromelles, Le Maisnil und Radinghem-en-Weppes: der ehemalige Gemeindeverband der Weppes, seit dem 1. Januar 2017 Teil der MEL."], 'lect': ["Bibliotheken der MEL", "Veranstaltungen in den Bibliotheken der Metropole (Netz « À suivre… »)."]},
 'es': {'synd': ["Antigua mancomunidad de Weppes", "Aubers, Bois-Grenier, Fromelles, Le Maisnil y Radinghem-en-Weppes: la antigua mancomunidad de los Weppes, en la MEL desde el 1 de enero de 2017."], 'lect': ["Bibliotecas de la MEL", "Actividades en las bibliotecas de la metrópoli (red « À suivre… »)."]},
}
resub(r"const ZX=\{fr:\{synd:.*?\]\}\};", lambda m: "const ZX=" + json.dumps(ZX, ensure_ascii=False) + ";", flags=re.S)
rep(" // Agenda d'Annœullin, jour par jour", " // Agenda des 10 villages, jour par jour")

# --- Scripts : sans ventes privées ni rubriques propres à Annœullin
resub(r'<script>/\* Ventes privées \(Annœullin seulement\).*?</script>\n', '', flags=re.S)
resub(r'<script>/\* Note sous « Proposer ».*?</script>\n', '', flags=re.S)
rep('<script src="https://app.metropoleintheair.com/data/durable/durable.js" defer></script>\n', '')
rep('<script>window.ITA_A11Y={app:"annoeullin",nom:"AnnoeullinInTheAir – Ma ville"}</script>', '<script>window.ITA_A11Y={app:"weppes-rurales",nom:"WeppesInTheAir – démo"}</script>')
rep('<script src="maville.js?v=24" defer></script>\n<script src="services.js?v=2" defer></script>\n', '<script src="mairies.js?v=1" defer></script>\n')
rep('<script src="perturb.js?v=2" defer></script>\n', '')
rep('<script src="assos.js?v=2" defer></script>\n<script src="notif.js?v=3" defer></script>\n', '')
rep('<script src="ordre.js?v=8" defer></script>', '<script src="ordre.js?v=9" defer></script>')

# --- « Proposer » retiré : le code du formulaire ne s'exécute plus ; texte sous l'agenda adapté à la démo
resub(r"// proposer\n(.*?)\n// data\n", lambda m: "// proposer (rubrique absente de cette démo)\nif($('fp')){\n" + m.group(1) + "\n}\n// data\n", flags=re.S)
resub(r"\{fr:\"L'agenda se remplit grâce à vous :.*?\}\[L\]",
      lambda m: json.dumps({'fr': "Démonstration : chaque mairie saisit ses rendez-vous dans un simple tableau, et ils apparaissent ici, traduits en 5 langues.",
                            'en': "Demo: each town hall enters its events in a simple table, and they appear here, translated into 5 languages.",
                            'nl': "Demo: elk gemeentehuis voert zijn activiteiten in een eenvoudige tabel in, en ze verschijnen hier, vertaald in 5 talen.",
                            'de': "Demo: Jedes Rathaus trägt seine Termine in eine einfache Tabelle ein, und sie erscheinen hier, in 5 Sprachen übersetzt.",
                            'es': "Demostración: cada ayuntamiento introduce sus citas en una tabla sencilla y aparecen aquí, traducidas a 5 idiomas."}, ensure_ascii=False) + "[L]", flags=re.S)
resub(r"\{fr:\"Pas encore de rendez-vous annoncé pour les prochaines semaines\. <a href='#proposer'>.*?\}\[L\]",
      lambda m: json.dumps({'fr': "Pas encore de rendez-vous annoncé pour les prochaines semaines.", 'en': "No events announced yet for the coming weeks.",
                            'nl': "Nog geen activiteiten aangekondigd voor de komende weken.", 'de': "Für die kommenden Wochen sind noch keine Termine angekündigt.",
                            'es': "Aún no hay eventos anunciados para las próximas semanas."}, ensure_ascii=False) + "[L]", flags=re.S)

# --- Horizon de 90 jours (les fêtes de village sont annoncées longtemps à l'avance)
rep("to60=addDays(today,60)", "to60=addDays(today,90)")
for a in ["fr:['rendez-vous dans les 60 prochains jours'","en:['events in the next 60 days'","nl:['activiteiten in de komende 60 dagen'","de:['Termine in den nächsten 60 Tagen'","es:['eventos en los próximos 60 días'"]:
    rep(a, a.replace('60','90'))
# --- Rendez-vous automatiques à masquer (jours de fermeture du musée de Fromelles : arrêté MEL, fermeture annuelle)
rep("st:null})});\n", "st:null})});\n if(CFG.masquer)EVS=EVS.filter(e=>!CFG.masquer.some(x=>e.t===x.t&&(!x.du||e.d>=x.du)&&(!x.au||e.d<=x.au)));\n")

# --- Le filtre « Ancienne CC de Weppes » ne garde que ses 5 communes (pas les 10 villages en plus)
rep("function inZone(e){if(HOMEK(e.key))return true;", "function inZone(e){if(SCOPE==='synd')return ZONES.synd.has(ZNZ(e.com));if(HOMEK(e.key))return true;")

# Restes acceptés : la liste COMM des communes de la MEL (clé « annoeullin ») et la proposition d'événement (rubrique retirée)
left = [m.start() for m in re.finditer(r"Ann(œ|oe)ullin|annoeullin", s)]
for p in left:
    print('reste :', s.count('\n', 0, p) + 1, repr(s[max(0, p - 50):p + 30]))
OUT.write_text(s)
print('écrit', OUT, len(s))
