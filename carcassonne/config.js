// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'CarcassonneInTheAir',
 commune:'Carcassonne',
 key:'carcassonne',
 home:[43.2130,2.3491],        // hôtel de ville (Bastide Saint-Louis)
 near:35,                        // rayon « Pas loin » en km (jusqu'à Limoux, Lagrasse, le Minervois)
 data:'https://app.metropoleintheair.com/data/live/carcassonne.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
