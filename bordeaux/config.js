// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'BordeauxInTheAir',
 commune:'Bordeaux',
 key:'bordeaux',
 home:[44.8378, -0.5792],        // hôtel de ville (palais Rohan)
 near:15,                        // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/bordeauxv.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
