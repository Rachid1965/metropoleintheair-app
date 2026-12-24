// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'DunkerqueInTheAir',
 commune:'Dunkerque',
 key:'dunkerque',               // Dunkerque + communes associées (Saint-Pol-sur-Mer, Fort-Mardyck, Mardyck) et quartiers (Malo-les-Bains, Rosendaël, Petite-Synthe)
 home:[51.03775,2.37666],        // hôtel de ville, place Charles-Valentin
 near:20,                        // rayon « Pas loin » en km : la CUD, Bergues, Hondschoote
 data:'https://app.metropoleintheair.com/data/live/dunkerque.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang|\bG ?I\W*$/i,
 lieux:[]
};
