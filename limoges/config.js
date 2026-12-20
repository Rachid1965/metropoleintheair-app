// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'LimogesInTheAir',
 commune:'Limoges',
 key:'limoges',                // identifiant de la commune dans les données MetropoleInTheAir
 home:[45.8315,1.2578],         // centre de la commune (hôtel de ville)
 near:20,                       // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/limoges.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 // Vrais noms des salles : [adresse (motif) ou [lat,lng], nom, type quand la fiche dit seulement « fête »] — à compléter avec les premières données
 exclure:/aide aux devoirs|formation professionnelle/i, // hors sorties grand public
 lieux:[]
};
