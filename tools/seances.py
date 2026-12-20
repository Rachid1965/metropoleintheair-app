"""Règle commune à toutes les collectes (DATAtourisme, OpenAgenda, Que faire à Paris, open data des métropoles).

Une fiche qui a plus de 8 dates étalées sur plus de 10 jours était regroupée en une seule ligne « en continu »,
sans heure. C'est utile pour les horaires d'ouverture (expositions, visites, marchés), mais pour un spectacle,
un concert ou une séance de cinéma, on perdait les vraies dates et heures données par la source.
Depuis le 20/12/2026 (demande de Christophe) : on ne regroupe plus les spectacles, concerts, séances de cinéma
et matchs dès que la source donne au moins une heure ; chaque date est gardée avec son heure (40 au plus par fiche).
"""

SEANCES = ('spec', 'cine', 'sport')


def regrouper(n_dates, jours, avec_heure, ty):
    """Vrai s'il faut résumer la fiche en une ligne « en continu »."""
    if n_dates <= 8 or jours <= 10:
        return False
    return not (avec_heure and ty in SEANCES)
