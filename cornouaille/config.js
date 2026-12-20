// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'CornouailleInTheAir',
 commune:'Quimper',
 key:'quimper',                // identifiant de la commune dans les données MetropoleInTheAir
 home:[47.9960,-4.1024],        // Quimper (hôtel de ville) ; « Pas loin » = toute la Cornouaille
 near:45,                       // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/cornouaille.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 // Vrais noms des salles : [adresse (motif) ou [lat,lng], nom, type quand la fiche dit seulement « fête »] — à compléter avec les premières données
 exclure:/aide aux devoirs|formation professionnelle/i, // hors sorties grand public
 lieux:[]
};
