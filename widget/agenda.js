/* Bloc « Agenda » à coller dans le site d'une mairie – MetropoleInTheAir.
   Saisie une seule fois par la mairie (tableau Grist) + événements trouvés automatiquement et contrôlés par elle.
   Utilisation :
   <div class="ita-agenda" data-ville="annoeullin"></div>
   <script src="https://app.metropoleintheair.com/widget/agenda.js" async></script>
   Options (facultatives) : data-max="30" (nombre de rendez-vous), data-jours="60", data-lang="fr|en|nl|de|es",
   data-couleur="#a3121f", data-titre="Agenda", data-appli="https://annoeullin.metropoleintheair.com/" */
(function () {
  var API = 'https://api.metropoleintheair.com/maville/';
  var T = {
    fr: { tout: 'Tout', vie: 'Vie municipale', fete: 'Fêtes, marchés', spec: 'Spectacles', atel: 'Ateliers', expo: 'Expositions', sport: 'Sport', cine: 'Cinéma', concert: 'Concerts', titre: 'Agenda', jq: "jusqu'au", vide: 'Aucun rendez-vous annoncé pour le moment.', err: 'Agenda momentanément indisponible.', plus: "Tout l'agenda dans l'appli", maj: 'Mis à jour', grat: 'gratuit', loc: 'fr-FR' },
    en: { tout: 'All', vie: 'Town hall', fete: 'Fairs, markets', spec: 'Shows', atel: 'Workshops', expo: 'Exhibitions', sport: 'Sport', cine: 'Cinema', concert: 'Concerts', titre: 'What’s on', jq: 'until', vide: 'No event announced yet.', err: 'Calendar temporarily unavailable.', plus: 'Full calendar in the app', maj: 'Updated', grat: 'free', loc: 'en-GB' },
    nl: { tout: 'Alles', vie: 'Gemeente', fete: 'Feesten, markten', spec: 'Voorstellingen', atel: 'Workshops', expo: 'Tentoonstellingen', sport: 'Sport', cine: 'Film', concert: 'Concerten', titre: 'Agenda', jq: 'tot', vide: 'Nog geen activiteiten aangekondigd.', err: 'Agenda tijdelijk niet beschikbaar.', plus: 'Volledige agenda in de app', maj: 'Bijgewerkt', grat: 'gratis', loc: 'nl-BE' },
    de: { tout: 'Alle', vie: 'Rathaus', fete: 'Feste, Märkte', spec: 'Aufführungen', atel: 'Workshops', expo: 'Ausstellungen', sport: 'Sport', cine: 'Kino', concert: 'Konzerte', titre: 'Veranstaltungen', jq: 'bis', vide: 'Noch keine Termine angekündigt.', err: 'Kalender vorübergehend nicht verfügbar.', plus: 'Alle Termine in der App', maj: 'Aktualisiert', grat: 'kostenlos', loc: 'de-DE' },
    es: { tout: 'Todo', vie: 'Ayuntamiento', fete: 'Fiestas, mercados', spec: 'Espectáculos', atel: 'Talleres', expo: 'Exposiciones', sport: 'Deporte', cine: 'Cine', concert: 'Conciertos', titre: 'Agenda', jq: 'hasta el', vide: 'Todavía no hay citas anunciadas.', err: 'Agenda no disponible por el momento.', plus: 'Toda la agenda en la app', maj: 'Actualizado', grat: 'gratis', loc: 'es-ES' }
  };
  var ORDRE = ['vie', 'fete', 'spec', 'concert', 'atel', 'expo', 'sport', 'cine'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function jour(d, loc) { var x = new Date(d + 'T12:00:00'); var s = x.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }); return s.charAt(0).toUpperCase() + s.slice(1); }
  function court(d, loc) { return new Date(d + 'T12:00:00').toLocaleDateString(loc, { day: 'numeric', month: 'long' }); }
  function css(c) {
    return ':host{all:initial;display:block;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#222;line-height:1.4}' +
      '.w{border:1px solid #e6e1d8;border-radius:14px;background:#fff;overflow:hidden}' +
      '.h{background:' + c + ';color:#fff;padding:12px 16px;font-weight:700;font-size:18px}' +
      '.f{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-bottom:1px solid #eee}' +
      '.f button{font:inherit;font-size:13px;border:1px solid ' + c + ';background:#fff;color:' + c + ';border-radius:16px;padding:4px 10px;cursor:pointer}' +
      '.f button[aria-pressed=true]{background:' + c + ';color:#fff}' +
      '.l{max-height:var(--h,620px);overflow:auto;padding:4px 12px 8px}' +
      '.d{font-weight:700;color:' + c + ';margin:12px 4px 4px;font-size:14px}' +
      '.e{display:flex;gap:10px;padding:8px 6px;border-bottom:1px solid #f1eee8}' +
      '.e:last-child{border-bottom:0}.hh{flex:0 0 46px;font-weight:600;font-size:13px;color:#555}' +
      '.t{font-weight:600;font-size:15px}.t a{color:inherit}.m{font-size:13px;color:#666}' +
      '.vie .t{color:' + c + '}.p{padding:16px;color:#666;font-size:14px}' +
      '.pi{padding:10px 16px;border-top:1px solid #eee;font-size:13px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}' +
      '.pi a{color:' + c + ';font-weight:600;text-decoration:none}.pi span{color:#999;font-size:12px}' +
      'button:focus-visible,a:focus-visible{outline:2px solid ' + c + ';outline-offset:2px}';
  }
  function monter(el) {
    if (el.__ita) return; el.__ita = 1;
    var ville = (el.getAttribute('data-ville') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!ville) return;
    var lg = (el.getAttribute('data-lang') || document.documentElement.lang || 'fr').slice(0, 2).toLowerCase();
    if (!T[lg]) lg = 'fr';
    var L = T[lg], c = el.getAttribute('data-couleur') || '#a3121f', max = +el.getAttribute('data-max') || 30, nj = +el.getAttribute('data-jours') || 60;
    var appli = el.getAttribute('data-appli') || ('https://' + ville + '.metropoleintheair.com/');
    var root = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el;
    root.innerHTML = '<style>' + css(c) + '</style><div class="w" role="region" aria-label="' + esc(el.getAttribute('data-titre') || L.titre) + '"><div class="h">' + esc(el.getAttribute('data-titre') || L.titre) + '</div><div class="f" hidden></div><div class="l" aria-live="polite"><div class="p">…</div></div><div class="pi"><a href="' + esc(appli) + '" target="_blank" rel="noopener">' + esc(L.plus) + ' ›</a><span></span></div></div>';
    var liste = root.querySelector('.l'), filtres = root.querySelector('.f'), pied = root.querySelector('.pi span');
    fetch(API + ville + '/agenda/complet', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var auj = new Date(); auj.setHours(0, 0, 0, 0);
      var lim = new Date(auj); lim.setDate(lim.getDate() + nj);
      var iso = function (x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
      var a0 = iso(auj), a1 = iso(lim);
      var evs = (j.evenements || []).filter(function (e) { return (e.fin || e.d) >= a0 && e.d <= a1; });
      if (j.maj) pied.textContent = L.maj + ' ' + new Date(j.maj).toLocaleString(L.loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      var types = ORDRE.filter(function (t) { return evs.some(function (e) { return e.type === t; }); });
      var choix = '';
      function dessiner() {
        var v = evs.filter(function (e) { return !choix || e.type === choix; }).slice(0, max);
        if (!v.length) { liste.innerHTML = '<div class="p">' + esc(L.vide) + '</div>'; return; }
        var h = '', der = '';
        v.forEach(function (e) {
          var d = e.d < a0 ? a0 : e.d;
          if (d !== der) { h += '<div class="d">' + esc(jour(d, L.loc)) + '</div>'; der = d; }
          var titre = (lg !== 'fr' && e[lg]) || e.t;
          var m = [e.lieu];
          if (e.prix) m.push(/gratuit/i.test(e.prix) ? L.grat : e.prix);
          if (e.fin && e.fin > e.d) m.push(L.jq + ' ' + court(e.fin, L.loc));
          h += '<div class="e ' + esc(e.type || '') + '"><div class="hh">' + esc((e.h || '').replace(/^0/, '')) + '</div><div><div class="t">' + esc(e.emo || '') + ' ' + (e.lien ? '<a href="' + esc(e.lien) + '" target="_blank" rel="noopener">' + esc(titre) + '</a>' : esc(titre)) + '</div><div class="m">' + esc(m.filter(Boolean).join(' · ')) + '</div></div></div>';
        });
        liste.innerHTML = h;
      }
      if (types.length > 1) {
        filtres.hidden = false;
        filtres.innerHTML = '<button type="button" data-t="" aria-pressed="true">' + esc(L.tout) + '</button>' + types.map(function (t) { return '<button type="button" data-t="' + t + '" aria-pressed="false">' + esc(L[t] || t) + '</button>'; }).join('');
        filtres.addEventListener('click', function (ev) {
          var b = ev.target.closest('button'); if (!b) return;
          choix = b.getAttribute('data-t');
          [].forEach.call(filtres.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          dessiner();
        });
      }
      dessiner();
    }).catch(function () { liste.innerHTML = '<div class="p">' + esc(L.err) + '</div>'; });
  }
  function tout() { [].forEach.call(document.querySelectorAll('.ita-agenda[data-ville]'), monter); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tout); else tout();
})();
