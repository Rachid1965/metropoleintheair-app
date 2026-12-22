// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'NantesInTheAir',
 commune:'Nantes',
 key:'nantes',
 home:[47.2186,-1.5536],        // hôtel de ville
 near:20,                        // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/nantesv.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
