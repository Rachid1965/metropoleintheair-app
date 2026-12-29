// Réglages de la commune : LilleInTheAir, appli de la ville de Lille (modèle Carcassonne), demande spéciale de Christophe du 29/12/2026, 23 h 41.
// Les deux autres versions restent : appli MEL (lille.metropoleintheair.com) et guide MetropoleInTheAir (toutes les métropoles).
const CFG={
 app:'LilleInTheAir',
 commune:'Lille',
 key:'lille',
 home:[50.630925,3.070892],     // hôtel de ville, place Augustin-Laurent (action « Géocodage », 29/12/2026)
 near:12,                        // rayon « Pas loin » en km (Roubaix, Tourcoing, Villeneuve-d'Ascq)
 data:'https://app.metropoleintheair.com/data/live/mel.json', // agenda de la MEL mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
