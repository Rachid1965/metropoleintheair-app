// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'CannesInTheAir',
 commune:'Cannes',
 key:'cannes',
 home:[43.5513,7.0128],        // hôtel de ville
 near:15,                        // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/cannes.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 exclure:/aide aux devoirs|formation professionnelle|conseil municipal|don du sang|mipim|mipcom|mapic|miptv|cannes lions|tax free world|iltm|réservé aux professionnels|salon professionnel|congrès médical/i, // les salons pros du Palais ne sont pas ouverts au public
 lieux:[]
};
