// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'ParisInTheAir',
 commune:'Paris',
 key:'paris',
 home:[48.8566, 2.3522],        // hôtel de ville
 near:10,                        // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/parisv.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
