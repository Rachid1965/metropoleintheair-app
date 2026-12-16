# Modifications faites le 17/12/2026 (0 h 20 – 1 h 10) après l'audit

Toutes restaurables à partir de ce dossier (pages/*.html = état servi avant modification).

| Où (Squarespace) | Modification | Pour revenir en arrière |
|---|---|---|
| Page MetropoleInTheAir › Paramètres › SEO | titre « Agenda des sorties Lille, Roubaix, Lyon, Bruxelles » + description | vider les deux champs |
| Blog RoubaixInTheAir › Paramètres › SEO | titre « Que faire à Roubaix ? L'agenda des sorties » + description | vider les deux champs |
| SEO du site (Accueil) | format de titre « %s – Guide des sorties Lille, Lyon, Bruxelles » + description | remettre « %s », vider la description |
| Blog › Avancé › Injection en-tête | Leaflet avec integrity ; bandeau « Où dormir » : « 13 adresses très bien notées » (FR/EN/NL) ; script ita-hreflang (lang + hreflang des articles) | reprendre le bloc d'injection du blog dans pages/roubaixintheair.html |
| Page Où dormir › bloc Code | Leaflet avec integrity ; « 12 adresses notées 9/10 et plus… » (FR/EN/NL) ; or des boutons #a5812a → #7a5c14 ; note lisible « / 10, » pour lecteurs d'écran | reprendre le bloc Code dans pages/ou-dormir-a-roubaix.html |
| CSS personnalisé | ajout en fin : débordement mobile (A08) et liens soulignés (A11) | editeur/custom-css_avant-audit.css |
| Injection de code du site (en-tête) | script ita-home-redirect (/home → /) ; script ita-purge (retire le contenu du modèle et le pied de page du modèle du site public) ; mentions légales : rubrique Données personnelles complète | supprimer les 2 scripts en tête ; reprendre l'ancien paragraphe dans pages/mentions-legales.html |
