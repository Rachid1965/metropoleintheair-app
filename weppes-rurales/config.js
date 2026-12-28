// Démo « Weppes rurales » (28/12/2026) : 10 villages des Weppes regroupés dans une même appli.
const CFG={
 app:'WeppesInTheAir',
 commune:'Weppes',
 a:'dans les 10 villages',
 key:'weppes-rurales',          // identifiant de la démo (statistiques, fichiers propres)
 keys:['aubers','escobecques','fournesenweppes','fromelles','herlies','illies','lemaisnil','marquillies','radinghemenweppes','wicres'], // clés des 10 communes dans les données MetropoleInTheAir
 villages:['Aubers','Escobecques','Fournes-en-Weppes','Fromelles','Herlies','Illies','Le Maisnil','Marquillies','Radinghem-en-Weppes','Wicres'],
 home:[50.5940,2.8700],         // centre des 10 villages (entre Herlies, Fournes et Fromelles)
 near:15,                       // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/mel.json', // agenda des 95 communes de la MEL, mis à jour 3 fois par jour
 ajouts:'_mel',                 // rendez-vous faits à la main de toute la MEL (data/ajouts/_mel.json) ; ceux des 10 villages sont dans ajouts.json
 email:'contact@metropoleintheair.com',
 // jours où le Musée de la Bataille de Fromelles est fermé (arrêté MEL 25-A-0367 ; fermeture annuelle du 1/02 au 12/03/2027, citypass MEL) : la fiche automatique « ouvert » est masquée
 masquer:[{t:'Le Musée de la Bataille de Fromelles',au:'2027-01-03'},{t:'Le Musée de la Bataille de Fromelles',du:'2027-02-01',au:'2027-03-12'}]
};
const HOMEK=k=>CFG.keys.includes(k);
