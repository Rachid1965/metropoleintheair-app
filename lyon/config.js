// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'LyonInTheAir',
 commune:'Lyon',
 key:'lyon',
 home:[45.7676, 4.8359],        // hôtel de ville
 near:12,                        // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/lyonv.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang/i,
 lieux:[]
};
