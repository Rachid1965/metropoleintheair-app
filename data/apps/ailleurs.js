/* « Vous êtes ailleurs » (30/12/2026) : si le téléphone est dans une autre ville qui a son appli,
   un bandeau propose d'ouvrir cette appli. La position n'est lue que si la personne l'a déjà autorisée
   pour cette appli (jamais de demande d'autorisation ici). Refus mémorisé 24 h par ville. */
(function () {
  if (window.__itaAilleurs) return; window.__itaAilleurs = 1;
  var V = [ // clé, nom, appli, adresse, centre (config.js de chaque appli), rayon km
    ['roubaix', 'Roubaix', 'RoubaixInTheAir', 'https://roubaix.metropoleintheair.com/', 50.6905, 3.1746, 6],
    ['lille', 'Lille', 'LilleInTheAir', 'https://lille.ville.metropoleintheair.com/', 50.630925, 3.070892, 7],
    ['annoeullin', 'Annœullin', 'AnnoeullinInTheAir', 'https://annoeullin.metropoleintheair.com/', 50.5313, 2.9340, 8],
    ['paris', 'Paris', 'ParisInTheAir', 'https://paris.metropoleintheair.com/', 48.8566, 2.3522, 20],
    ['lyon', 'Lyon', 'LyonInTheAir', 'https://lyon.metropoleintheair.com/', 45.7676, 4.8359, 20],
    ['bordeaux', 'Bordeaux', 'BordeauxInTheAir', 'https://bordeaux.metropoleintheair.com/', 44.8378, -0.5792, 20],
    ['toulouse', 'Toulouse', 'ToulouseInTheAir', 'https://toulouse.metropoleintheair.com/', 43.6045, 1.444, 20],
    ['nantes', 'Nantes', 'NantesInTheAir', 'https://nantes.metropoleintheair.com/', 47.2186, -1.5536, 20],
    ['montpellier', 'Montpellier', 'MontpellierInTheAir', 'https://montpellier.metropoleintheair.com/', 43.6086, 3.8797, 18],
    ['carcassonne', 'Carcassonne', 'CarcassonneInTheAir', 'https://carcassonne.metropoleintheair.com/', 43.2130, 2.3491, 30],
    ['draguignan', 'Draguignan', 'DraguignanInTheAir', 'https://draguignan.metropoleintheair.com/', 43.538052, 6.463491, 20],
    ['bruxelles', 'Bruxelles', 'BruxellesInTheAir', 'https://bruxelles.metropoleintheair.com/', 50.8467, 4.3525, 20],
    ['london', 'London', 'LondonInTheAir', 'https://london.metropoleintheair.com/', 51.508, -0.128, 40],
    ['newyork', 'New York', 'NewYorkInTheAir', 'https://newyork.metropoleintheair.com/', 40.758, -73.9855, 40],
    ['bergerac', 'Bergerac', 'BergeracInTheAir', 'https://bergerac.metropoleintheair.com/', 44.8519, 0.4817, 20],
    ['biarritz', 'Biarritz', 'BiarritzInTheAir', 'https://biarritz.metropoleintheair.com/', 43.4830, -1.5587, 15],
    ['cannes', 'Cannes', 'CannesInTheAir', 'https://cannes.metropoleintheair.com/', 43.5513, 7.0128, 12],
    ['cornouaille', 'Cornouaille', 'CornouailleInTheAir', 'https://cornouaille.metropoleintheair.com/', 47.9960, -4.1024, 45],
    ['limoges', 'Limoges', 'LimogesInTheAir', 'https://limoges.metropoleintheair.com/', 45.8315, 1.2578, 20],
    ['martigny', 'Martigny', 'MartignyInTheAir', 'https://martigny.metropoleintheair.com/', 46.1015, 7.0727, 25],
    ['mulhouse', 'Mulhouse', 'MulhouseInTheAir', 'https://mulhouse.metropoleintheair.com/', 47.7467, 7.3389, 20],
    ['niort', 'Niort', 'NiortInTheAir', 'https://niort.metropoleintheair.com/', 46.3243, -0.4618, 20],
    ['saintchamond', 'Saint-Chamond', 'SaintChamondInTheAir', 'https://saintchamond.metropoleintheair.com/', 45.4775, 4.5153, 10],
    ['saintsardos', 'Saint-Sardos', 'SaintSardosInTheAir', 'https://saintsardos.metropoleintheair.com/', 43.9053, 1.1236, 15]
  ];
  var MEL = { roubaix: 1, lille: 1, annoeullin: 1 };
  var h = location.hostname, p = location.pathname, moi = (h.split('.')[0] || '');
  if (h === 'lille.ville.metropoleintheair.com' || p.indexOf('/lille-ville/') === 0) moi = 'lille';
  else if (p.indexOf('/carcassonne/') === 0) moi = 'carcassonne';
  else if (p.indexOf('/draguignan/') === 0) moi = 'draguignan';
  else if (h === 'lille.metropoleintheair.com') moi = 'mel';
  else if (h === 'app.metropoleintheair.com' || h === 'www.metropoleintheair.com') return; // le guide couvre déjà toutes les villes
  if (p.indexOf('/essai/') >= 0) return;
  var T = {
    fr: ['📍 Vous êtes à ', ' : voir ', ' ›', 'Fermer'],
    en: ['📍 You are in ', ': open ', ' ›', 'Close'],
    nl: ['📍 U bent in ', ': open ', ' ›', 'Sluiten'],
    de: ['📍 Sie sind in ', ': ', ' öffnen ›', 'Schließen'],
    es: ['📍 Está en ', ': abrir ', ' ›', 'Cerrar']
  };
  function km(a, b, c, d) {
    var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2);
    return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y));
  }
  function vu(k) { try { var t = +localStorage.getItem('ita-ailleurs-' + k); return t && Date.now() - t < 864e5; } catch (e) { return false; } }
  function bandeau(v) {
    if (document.getElementById('itaAilleurs')) return;
    var l = (document.documentElement.lang || 'fr').slice(0, 2), t = T[l] || T.fr;
    var b = document.createElement('div'); b.id = 'itaAilleurs'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:99999;display:flex;align-items:center;gap:8px;background:#0b1d3a;color:#fff;border:1px solid #e9c46a;border-radius:14px;padding:10px 10px 10px 14px;font:600 14.5px/1.3 Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:520px;margin:0 auto';
    var a = document.createElement('a'); a.href = v[3] + '?depuis=' + encodeURIComponent(moi);
    a.style.cssText = 'flex:1;color:#fff;text-decoration:none';
    a.innerHTML = t[0] + v[1] + t[1] + '<b style="color:#e9c46a">' + v[2] + '</b>' + t[2];
    var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', t[3]); x.textContent = '×';
    x.style.cssText = 'background:none;border:0;color:#fff;font-size:22px;line-height:1;padding:2px 6px;cursor:pointer';
    x.onclick = function () { try { localStorage.setItem('ita-ailleurs-' + v[0], Date.now()); } catch (e) {} b.remove(); };
    a.onclick = function () { try { localStorage.setItem('ita-ailleurs-' + v[0], Date.now()); } catch (e) {} };
    b.appendChild(a); b.appendChild(x); document.body.appendChild(b);
  }
  function lancer() {
    if (!navigator.geolocation || !navigator.permissions || !navigator.permissions.query) return;
    navigator.permissions.query({ name: 'geolocation' }).then(function (s) {
      if (s.state !== 'granted') return;
      navigator.geolocation.getCurrentPosition(function (pos) {
        var la = pos.coords.latitude, lo = pos.coords.longitude, best = null, bd = 1e9;
        for (var i = 0; i < V.length; i++) { var d = km(la, lo, V[i][4], V[i][5]); if (d < bd) { bd = d; best = V[i]; } }
        if (!best || bd > best[6] || best[0] === moi) return;
        if (moi === 'mel' && MEL[best[0]]) return; // l'appli de la métropole couvre déjà ces villes
        if (vu(best[0])) return;
        bandeau(best);
      }, function () {}, { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 });
    }).catch(function () {});
  }
  if (document.readyState === 'complete') setTimeout(lancer, 2500);
  else window.addEventListener('load', function () { setTimeout(lancer, 2500); });
})();
