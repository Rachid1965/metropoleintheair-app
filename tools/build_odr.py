import json, math
ST = json.load(open('/home/claude/metropoleintheair-app/data/odr_stations.json'))
mm = lambda d: max(1, round(d * 1.25 / 80))
def acc_from(k, slug):
    s = ST[k][slug]; out = []
    m = s.get('m'); t = s.get('t')
    if k == 'bruxelles' and m and t and m[0] == t[0]: m = None
    if m and m[1] <= 1300: out.append(['m', m[0], mm(m[1])])
    if t and t[1] <= 1300 and (not m or (t[1] < m[1] and t[1] < 800) or m[1] > 1300):
        out.insert(0, ['t', t[0], mm(t[1])])
    return out
# Roubaix : même calcul que l'ancienne page (tableau S)
S = [['m','Roubaix – Charles de Gaulle',50.68691,3.16973],['m','Roubaix – Grand-Place',50.69183,3.17482],['m','Gare Jean Lebas',50.6954,3.164],['m','Eurotéléport',50.69088,3.17928],['m','Épeule – Montesquieu',50.68419,3.16342],['m','Alsace',50.70069,3.161],['m','Mercure',50.70484,3.16043],
['t','Eurotéléport',50.6911,3.17911],['t','Alfred Mongy',50.68787,3.1753],['t','Jean Moulin',50.685,3.1722],['t','Hôpital Victor Provo',50.681,3.1676],['t','Parc Barbieux',50.6778,3.1619]]
def D(a,b,c,d):
    x=math.radians(d-b)*math.cos(math.radians((a+c)/2));y=math.radians(c-a);return math.hypot(x,y)*6371000
def acc_rbx(p):
    be={}
    for k,n,la,lo in S:
        d=D(p[0],p[1],la,lo)
        if k not in be or d<be[k][1]: be[k]=(n,d)
    if be['m'][1]>2000: return 'car'
    o=[['m',be['m'][0],mm(be['m'][1])]]
    if be['t'][1]<be['m'][1] and be['t'][1]<800: o.insert(0,['t',be['t'][0],mm(be['t'][1])])
    return o
BKFR='https://www.booking.com/hotel/fr/'; BKBE='https://www.booking.com/hotel/be/'
# [nom, type, quartier, note, avis, [lat,lon], lien, siteDirect, tel, atouts, procheBadge, zone]
RBX = [
["La Villa Barbieux","ch","Barbieux","9,6",295,[50.68267,3.17385],"https://www.lavillabarbieux.com/",1,"03 28 90 10 74",["hist","park","garden"]],
["IZBA BnB","ch","Barbieux","9,6",113,[50.67786,3.16961],BKFR+"izba-bnb.fr.html",0,"",["park","garden","adult"]],
["Chambre d'hôtes la Teinturerie","ch","Épeule","9,5",137,[50.68572,3.1597],BKFR+"chambre-d-39-art-a-roubaix.fr.html",0,"",["park","garden"]],
["La Porte Rouge RBX","ch","Centre","9,4",102,[50.68951,3.17702],"https://www.laporterougerbx.fr/",1,"06 28 54 37 21",["hist","garden"]],
["Abri du Passant","ch","Vauban","9,2",308,[50.68386,3.16513],"https://www.abridupassant.fr/",1,"03 20 11 07 62",["hist","park"]],
["Camera et Caetera","ch","Vauban","9,1",138,[50.68404,3.16495],BKFR+"b-amp-b-camera-et-caetera.fr.html",0,"03 20 27 15 70",["garden"]],
["Château de Courcelette","ch","Lannoy","8,9",73,[50.66541,3.20934],BKFR+"chateau-de-courcelette.fr.html",0,"03 20 75 45 67",["hist","resto","park"],1],
["Studio POP coloré","ap","Alsace","9,7",19,[50.69833,3.16308],BKFR+"studio-prestige-pop-art-plaine-images.fr.html",0,"",[]],
["Villa Sonneville","ap","Vauban – Barbieux","9,8",14,[50.68482,3.16905],BKFR+"villa-sonneville-vauban-barbieux.fr.html",0,"",["house"]],
["Appartement cosy proche du tram","ap","Barbieux","9,3",24,[50.6773,3.16643],BKFR+"appartement-cosy-proche-du-tram-avec-parking-prive-roubaix.fr.html",0,"",["park"]],
["My Little Roubaix","ap","Barbieux","9,2",70,[50.67987,3.17829],BKFR+"my-little-roubaix.fr.html",0,"",[]],
["La belle échappée","ap","Épeule","9,3",24,[50.6871,3.15554],BKFR+"la-belle-echappee-roubaix.fr.html",0,"",["house","fam"]],
["Gîte le Ferrum","ap","Gare","9,2",43,[50.69474,3.16418],BKFR+"roubaix-gare-wifi-metro-musee-calme-confort-6-lits-super-appartement.fr.html",0,"",["beds6","fam"]]]
LIL = [  # slug, nom, type, quartier, note, avis, lat, lon, atouts
("central-hostel-lille-centre","CENTRAL Hostel Lille Centre","ho","Centre","9,0",1698,50.6347745,3.0550666,["hostel"]),
("esplanade-lille","L'Esplanade Lille","ch","Vieux-Lille","9,0",1007,50.642246877592065,3.053622543811798,[]),
("galerie-jacqueline-storme","Galerie Jacqueline Storme","ch","Vieux-Lille","9,5",758,50.6453748,3.0612643,["gal"]),
("au-30","Au 30 Lille Centre Grand Palais","ap","Grand Palais","9,3",660,50.63294839155726,3.0749497521842386,[]),
("edgar-suites-lille-faidherbe","Edgar Suites Lille – Faidherbe","ap","Gares","9,1",636,50.6358445,3.069856,[]),
("au-coeur-de-lille","Au Cœur de Lille","ch","Centre","9,4",390,50.63551312325565,3.054392512268464,[]),
("au-caur-du-jardin","Au Cœur du Jardin","ap","Wazemmes","9,1",361,50.62602253141817,3.0625462532043457,[]),
("au-chat-qui-dort-lille-thiers","Au Chat Qui Dort – Thiers","ap","Vieux-Lille","9,0",351,50.63797047415467,3.058905805246013,[]),
("maison-de-1730-place-aux-oignons","Le 4 place aux Oignons","ch","Vieux-Lille","9,1",295,50.64100351964058,3.061424733338689,["hist"]),
("les-cariatides-lille","Les Cariatides","ch","Centre","9,6",294,50.631062,3.06031,[]),
("little-plaza-apartment","Little Plaza Appart'Hôtel","ap","Vieux-Lille","9,1",274,50.6434037709334,3.06007557301632,[]),
("la-maison-fives","La Maison Fives","ch","Fives","9,5",124,50.6289994600599,3.09083795632339,[])]
LYO = [
("lacassagne","Hôtel Maison Lacassagne","ho","Lyon 3e","9,1",2226,45.74439127455862,4.892542362213135,[]),
("sci-euro-invest","Loge du Vieux Lyon","ch","Vieux-Lyon (5e)","9,0",1938,45.75894892898821,4.825459644198418,[]),
("intercontinental-hotels-lyon-dieu","InterContinental Lyon – Hôtel-Dieu","ho","Presqu'île (2e)","9,1",1580,45.758649,4.836915,["hist"]),
("loge-de-l-39-opera","Loge de l'Opéra","ch","Opéra (1er)","9,0",914,45.767532,4.83713039999998,[]),
("de-l-39-abbaye-lyon","Hôtel de l'Abbaye","ho","Ainay (2e)","9,1",890,45.753675,4.826781,[]),
("villaflorentine","Villa Florentine","ho","Vieux-Lyon (5e)","9,2",761,45.76314438789889,4.825807996094227,["spa"]),
("courdesloges","Cour des Loges","ho","Vieux-Lyon (5e)","9,0",528,45.7632849132656,4.827415645122528,["hist"]),
("les-terrasses-de-la-gare","At home in Lyon","ap","Part-Dieu (3e)","9,1",467,45.75928888718704,4.862032770324731,[]),
("une-nuit-au-second","Une nuit au second","ch","Ainay (2e)","9,5",295,45.754373698279245,4.827831387519836,[]),
("mhl-maison-hotel-lyon","MHL – Maison Hôtel Lyon","ap","Brotteaux (6e)","9,1",237,45.7677524746546,4.844035327259917,[]),
("la-maison-de-bourg","La Maison Debourg","ap","Vieux-Lyon (5e)","9,2",226,45.765057384701805,4.8280321951237966,[]),
("villa-maia-lyon","Villa Maïa","ho","Fourvière (5e)","9,3",211,45.759217144079,4.82313535390313,[])]
BXL = [
("the-hoxton-brussels","The Hoxton, Brussels","ho","Botanique","9,0",4103,50.855716,4.363274,[]),
("opo-bruxelles3","OPO Hotel","ho","Sainte-Catherine","9,2",3137,50.8497278,4.3489704,[]),
("fleur-de-ville","Hotel Fleur de Ville","ho","La Monnaie","9,4",2437,50.8499783,4.3560916,[]),
("sandton-brussels-centre","Pillows City Hotel Brussels Centre","ho","Gare Centrale","9,1",2277,50.847097075403255,4.359474778175354,[]),
("louisehotel","Hotel Made in Louise","ho","Ixelles (Louise)","9,1",2056,50.82914182708241,4.3578969687223434,[]),
("stanhope","Stanhope Hotel","ho","Quartier Léopold","9,2",1619,50.83966190584505,4.367332309484482,[]),
("welcome","Made in Catherine","ho","Sainte-Catherine","9,3",1240,50.851819232364974,4.3485018610954285,[]),
("amigo","Hotel Amigo","ho","Grand-Place","9,4",619,50.846097884632,4.351387917995453,["hist"]),
("fish-market-b-amp-b","Fish Market B&B","ch","Sainte-Catherine","9,1",596,50.853683,4.34829,[]),
("art-de-sejour","Art de Séjour","ch","Centre","9,8",537,50.84478474206129,4.347115159034729,[]),
("bxlroom-bed-and-breakfast","BXLROOM Guesthouse","ch","Centre","9,5",514,50.84602167428803,4.348381161689758,[]),
("r213-residences-apparts-botanique","R213 Residences Botanique","ap","Botanique","9,0",459,50.8560492,4.3674714,[])]
def conv(rows, k, bk, zone=None):
    return [[n,ty,q,sc,av,[la,lo],bk+s+'.fr.html',0,"",perks,0,zone,acc_from(k,s)] for s,n,ty,q,sc,av,la,lo,perks in rows]
DATA = {
 'lille': conv(LIL,'lille',BKFR,'lille') + [r[:9]+[r[9], r[10] if len(r)>10 else 0, 'roubaix', acc_rbx(r[5])] for r in RBX],
 'lyon': conv(LYO,'lyon',BKFR),
 'bruxelles': conv(BXL,'bruxelles',BKBE)}
for k,v in DATA.items():
    for r in v:
        if not r[12]: print('SANS STATION', k, r[0])
json.dump(DATA, open('/home/claude/odr/data.json','w'), ensure_ascii=False)
print({k:len(v) for k,v in DATA.items()})
