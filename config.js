// Réglages de la commune : pour une autre ville, copier ce dépôt et ne modifier que ce fichier (+ textes et icônes).
const CFG={
 app:'MontpellierInTheAir',
 commune:'Montpellier',
 key:'montpellier',            // identifiant de la commune dans les données MetropoleInTheAir
 home:[43.6086,3.8797],         // centre de la commune (lat, lng)
 near:15,                       // rayon « Pas loin » en km
 data:'https://app.metropoleintheair.com/data/live/montpellier.json', // agenda mis à jour 3 fois par jour
 email:'contact@metropoleintheair.com',
 // Vrais noms des salles : [adresse (motif) ou [lat,lng], nom, type quand la fiche dit seulement « fête »]
 exclure:/aide aux devoirs|mill[ée]sime bio|siprho|hair . beauty/i, // hors sorties grand public
 lieux:[
  [[43.60804,3.87894],'Opéra Comédie','spec'],[[43.60782,3.87865],'Opéra Comédie','spec'],[[43.61368,3.88267],'Le Corum','spec'],
  [/2733 av/i,'Zénith Sud','spec'],[/^20 rue de verdun/i,'Rockstore','spec'],[[43.57344,3.95149],'Sud de France Arena','spec'],[[43.57155,3.95076],'Parc des Expositions'],
  [/montpelli[ée]ret|39 boulevard de? bonnes? nouvelles?/i,'Musée Fabre'],[/^13 rue de la r[ée]publique/i,'MO.CO.'],[/rue de l.[ée]cole de pharmacie/i,'MO.CO. Panacée'],
  [/all[ée]e ulysse/i,'Planet Océan'],[/pertuisanes/i,'Centre commercial Polygone'],[/1744,? avenue albert/i,'Château de Flaugergues'],[/345 avenue de heidelberg/i,'Stade de la Mosson'],
  [/178 rue de la carri[ée]rasse/i,"Théâtre Jean-Claude Carrière, Domaine d'O",'spec'],[/1050,? avenue l[ée]onard/i,'Théâtre Jacques Cœur','spec'],[/^9 rue sainte-ursule/i,'Le Point Comédie','spec'],
  [/^25 rue maguelone/i,'Temple de la rue de Maguelone','spec'],[/^43 rue de l.aiguillerie/i,'Basilique Notre-Dame-des-Tables','spec']
 ]
};
