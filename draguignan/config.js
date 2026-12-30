// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'DraguignanInTheAir',
 commune:'Draguignan',
 key:'draguignan',
 home:[43.538052,6.463491],      // hôtel de ville, 28 rue Georges-Cisson (coordonnées : action « Géocodage »)
 near:30,                        // rayon « Pas loin » en km (toute la Dracénie)
 data:'https://app.metropoleintheair.com/data/live/draguignan.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
