/* MetropoleInTheAir – tchat des applis. Bulle en bas à droite, visible seulement quand le service est ouvert
   (ou avec ?tchat=1 pour l'essayer). Réponses par le serveur InTheAir (France) ; aucune question n'est conservée.
   Utilisation : <script src="https://app.metropoleintheair.com/data/tchat/tchat.js" data-ville="dunkerque" data-nom="Dunkerque" defer></script> */
(function () {
  var S = document.currentScript || {getAttribute: function () { return null }};
  var VILLE = S.getAttribute('data-ville') || 'dunkerque', NOM = S.getAttribute('data-nom') || 'la ville';
  var API = 'https://api.metropoleintheair.com/tchat';
  var FORCE = /[?&]tchat=1\b/.test(location.search);
  var T = {
    fr: {ment: "Tchat : réponses automatiques de l'intelligence artificielle Claude (Anthropic). Vos questions lui sont transmises pour y répondre ; nous ne les conservons pas. Destiné aux adultes.", b: 'Une question ?', t: 'Demandez-moi', ph: 'Où manger ce soir ? Que faire ce week-end ?', env: 'Envoyer', fer: 'Fermer',
      bon: "Bonjour ! Je connais l'agenda de " + NOM + " et notre sélection de restaurants et d'hôtels. Que cherchez-vous ?",
      att: 'Je réfléchis…', mic: 'Poser la question à voix haute', ec: 'Écouter la réponse', ecm: 'Je vous écoute…',
      note: "Réponses automatiques d'Odyssée, notre assistante IA, tirées de l'agenda de l'appli : vérifiez les horaires avant de vous déplacer. Nous ne conservons ni vos questions ni votre position (📍, seulement si vous l'acceptez).",
      err: 'Connexion impossible. Réessayez dans un instant.', ex: ['Où manger ce soir ?', 'Que faire ce week-end ?', 'Un programme pour 2 jours']},
    en: {ment: 'Chat: automatic answers by the Claude artificial intelligence (Anthropic). Your questions are sent to it to be answered; we do not keep them. Intended for adults.', b: 'Any questions?', t: 'Ask me', ph: 'Where to eat tonight? What to do this weekend?', env: 'Send', fer: 'Close',
      bon: "Hello! I know the " + NOM + " events calendar and our pick of restaurants and hotels. What are you looking for?",
      att: 'Thinking…', mic: 'Ask out loud', ec: 'Listen to the answer', ecm: 'Listening…',
      note: "Automatic answers by Odyssée, our AI assistant, based on the app's calendar: check times before you go. We keep neither your questions nor your location (📍, only if you agree).",
      err: 'Connection failed. Please try again in a moment.', ex: ['Where to eat tonight?', 'What to do this weekend?', 'A 2-day plan']},
    nl: {ment: 'Chat: automatische antwoorden van de kunstmatige intelligentie Claude (Anthropic). Uw vragen worden daarheen gestuurd om te antwoorden; wij bewaren ze niet. Bedoeld voor volwassenen.', b: 'Een vraag?', t: 'Vraag het mij', ph: 'Waar vanavond eten? Wat te doen dit weekend?', env: 'Verzenden', fer: 'Sluiten',
      bon: "Hallo! Ik ken de agenda van " + NOM + " en onze selectie restaurants en hotels. Wat zoekt u?",
      att: 'Even denken…', mic: 'Stel uw vraag hardop', ec: 'Antwoord beluisteren', ecm: 'Ik luister…',
      note: 'Automatische antwoorden van Odyssée, onze AI-assistente, op basis van de agenda van de app: controleer de tijden. Wij bewaren uw vragen en uw locatie niet (📍, alleen met uw toestemming).',
      err: 'Geen verbinding. Probeer het zo opnieuw.', ex: ['Waar vanavond eten?', 'Wat te doen dit weekend?', 'Een plan voor 2 dagen']},
    de: {ment: 'Chat: automatische Antworten der künstlichen Intelligenz Claude (Anthropic). Ihre Fragen werden dorthin übermittelt; wir speichern sie nicht. Für Erwachsene bestimmt.', b: 'Eine Frage?', t: 'Fragen Sie mich', ph: 'Wo heute Abend essen? Was am Wochenende tun?', env: 'Senden', fer: 'Schließen',
      bon: "Hallo! Ich kenne den Veranstaltungskalender von " + NOM + " und unsere Auswahl an Restaurants und Hotels. Was suchen Sie?",
      att: 'Einen Moment…', mic: 'Frage laut stellen', ec: 'Antwort anhören', ecm: 'Ich höre zu…',
      note: 'Automatische Antworten von Odyssée, unserer KI-Assistentin, auf Basis des App-Kalenders: Zeiten bitte vorher prüfen. Wir speichern weder Ihre Fragen noch Ihren Standort (📍, nur mit Ihrer Zustimmung).',
      err: 'Keine Verbindung. Bitte gleich erneut versuchen.', ex: ['Wo heute Abend essen?', 'Was am Wochenende tun?', 'Ein Plan für 2 Tage']},
    es: {ment: 'Chat: respuestas automáticas de la inteligencia artificial Claude (Anthropic). Sus preguntas se le envían para responderlas; no las guardamos. Destinado a adultos.', b: '¿Una pregunta?', t: 'Pregúnteme', ph: '¿Dónde cenar esta noche? ¿Qué hacer este fin de semana?', env: 'Enviar', fer: 'Cerrar',
      bon: "¡Hola! Conozco la agenda de " + NOM + " y nuestra selección de restaurantes y hoteles. ¿Qué busca?",
      att: 'Pensando…', mic: 'Preguntar en voz alta', ec: 'Escuchar la respuesta', ecm: 'Le escucho…',
      note: 'Respuestas automáticas de Odyssée, nuestra asistente IA, basadas en la agenda de la app: compruebe los horarios. No guardamos ni sus preguntas ni su ubicación (📍, solo si lo acepta).',
      err: 'Sin conexión. Inténtelo de nuevo en un momento.', ex: ['¿Dónde cenar esta noche?', '¿Qué hacer este fin de semana?', 'Un plan para 2 días']}
  };
  var VOIX = {fr: 'fr-FR', en: 'en-GB', nl: 'nl-NL', de: 'de-DE', es: 'es-ES'};
  function L() { var l = (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase(); return T[l] ? l : 'fr' }
  function t(k) { return T[L()][k] }

  /* SHA-256 (petite preuve de travail contre les robots, faite ici, sans service tiers) */
  var K = [], H0 = [];
  (function () { var n = 2, c = 0; function fr(x) { return (x - Math.floor(x)) * 4294967296 | 0 }
    while (c < 64) { var p = true; for (var f = 2; f * f <= n; f++) if (n % f === 0) { p = false; break }
      if (p) { if (c < 8) H0[c] = fr(Math.pow(n, 1 / 2)); K[c++] = fr(Math.pow(n, 1 / 3)) } n++ } })();
  function sha(str) {
    var b = [], i, j; for (i = 0; i < str.length; i++) b.push(str.charCodeAt(i) & 255);
    var l = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0);
    for (i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    var h = H0.slice(), w = new Array(64);
    for (i = 0; i < b.length; i += 64) {
      for (j = 0; j < 16; j++) w[j] = b[i + 4 * j] << 24 | b[i + 4 * j + 1] << 16 | b[i + 4 * j + 2] << 8 | b[i + 4 * j + 3];
      for (j = 16; j < 64; j++) { var x = w[j - 15], y = w[j - 2];
        var s0 = (x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3), s1 = (y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10);
        w[j] = w[j - 16] + s0 + w[j - 7] + s1 | 0 }
      var a = h[0], bb = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (j = 0; j < 64; j++) {
        var S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7), ch = e & f ^ ~e & g;
        var t1 = hh + S1 + ch + K[j] + w[j] | 0, S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
        var mj = a & bb ^ a & c ^ bb & c, t2 = S0 + mj | 0;
        hh = g; g = f; f = e; e = d + t1 | 0; d = c; c = bb; bb = a; a = t1 + t2 | 0 }
      h[0] = h[0] + a | 0; h[1] = h[1] + bb | 0; h[2] = h[2] + c | 0; h[3] = h[3] + d | 0;
      h[4] = h[4] + e | 0; h[5] = h[5] + f | 0; h[6] = h[6] + g | 0; h[7] = h[7] + hh | 0 }
    return h }
  function resoudre(df) {
    return new Promise(function (ok) { var n = 0, d = df.d;
      (function pas() { for (var k = 0; k < 3000; k++, n++) { var h = sha(df.s + n);
          if (d <= 32 ? (h[0] >>> (32 - d)) === 0 : (h[0] === 0 && (h[1] >>> (64 - d)) === 0)) { df.n = String(n); return ok(df) } }
        setTimeout(pas, 0) })() }) }
  var DEFI = null;
  function preparer() { if (DEFI) return DEFI;
    DEFI = fetch(API + '/defi', {cache: 'no-store'}).then(function (r) { return r.json() }).then(resoudre);
    DEFI.catch(function () { DEFI = null }); return DEFI }

  var HIST = [], box, log, inp, envoyer, micB, parle = false, occupe = false;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c] }) }
  function mise(s) {
    var h = esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').split(/\n/), out = '', ul = false;
    h.forEach(function (l) { l = l.replace(/^\s*#{1,4}\s+(.*)$/, '<b>$1</b>'); var m = l.match(/^\s*[-•*]\s+(.*)/);
      if (m) { if (!ul) { out += '<ul>'; ul = true } out += '<li>' + m[1] + '</li>' }
      else { if (ul) { out += '</ul>'; ul = false } if (l.trim()) out += '<p>' + l + '</p>' } });
    return out + (ul ? '</ul>' : '') }
  function lire(txt) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(txt.replace(/\*\*/g, '').replace(/^\s*[-•*]\s+/gm, '')); u.lang = VOIX[L()]; speechSynthesis.speak(u) } catch (e) {} }
  function bulle(qui, txt) {
    var d = document.createElement('div'); d.className = 'itc-m itc-' + qui;
    d.innerHTML = qui === 'a' ? mise(txt) : esc(txt);
    if (qui === 'a' && window.speechSynthesis) { var b = document.createElement('button'); b.type = 'button'; b.className = 'itc-ec';
      b.textContent = '🔊'; b.title = b.ariaLabel = t('ec'); b.onclick = function () { lire(txt) }; d.appendChild(b) }
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d }
  /* 2/01/2027 : « près de moi » : la position n'est envoyée qu'avec l'accord de la personne (demande du téléphone), arrondie à ~100 m */
  var GEO = {fr: ['Utiliser ma position (près de moi)', 'Position partagée : je cherche autour de vous', 'Position non partagée'],
    en: ['Use my location (near me)', 'Location shared: searching around you', 'Location not shared'],
    nl: ['Mijn locatie gebruiken (in de buurt)', 'Locatie gedeeld: ik zoek in uw buurt', 'Locatie niet gedeeld'],
    de: ['Meinen Standort nutzen (in der Nähe)', 'Standort geteilt: ich suche in Ihrer Nähe', 'Standort nicht geteilt'],
    es: ['Usar mi ubicación (cerca de mí)', 'Ubicación compartida: busco a su alrededor', 'Ubicación no compartida']};
  var POS = null, PROX = /pr[èe]s d|proche|autour|à côté|a cote|near|nearest|closest|around me|dichtbij|in de buurt|in der n[äa]he|n[äa]chste|cerca|m[áa]s cercan/i;
  function gx(i) { return (GEO[L()] || GEO.fr)[i] }
  function position() { return new Promise(function (ok) {
    if (POS || !navigator.geolocation) return ok(POS);
    navigator.geolocation.getCurrentPosition(function (p) { POS = [Math.round(p.coords.latitude * 1000) / 1000, Math.round(p.coords.longitude * 1000) / 1000];
      var g = box.querySelector('.geo'); if (g) { g.classList.add('on'); g.title = g.ariaLabel = gx(1) } ok(POS) },
      function () { ok(null) }, {enableHighAccuracy: false, timeout: 8000, maximumAge: 300000}) }) }
  function commune() { try { var A = window.itaL, c = A && A.city; if (c && c.indexOf('t_') !== 0 && A.C && A.C[c]) return A.C[c][0] } catch (e) {} return '' }
  function poser(q) {
    q = (q || '').trim(); if (!q || occupe) return; occupe = true; envoyer.disabled = true;
    var oral = parle; parle = false;
    bulle('u', q); inp.value = ''; var w = bulle('a', t('att')); w.classList.add('itc-att');
    var ex = box.querySelector('.itc-ex'); if (ex) ex.remove();
    (PROX.test(q) ? position() : Promise.resolve(POS)).then(function () { return preparer() }).then(function (df) { DEFI = null;
      return fetch(API + '/' + VILLE, {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({q: q, lang: L(), hist: HIST.slice(-6), defi: df, piege: box.querySelector('.itc-p').value, pos: POS || undefined, commune: commune() || undefined})}) })
      .then(function (r) { return r.json() })
      .then(function (j) { var r = j.r || t('err'); w.remove(); bulle('a', r);
        HIST.push({r: 'u', t: q}, {r: 'a', t: r}); if (oral) lire(r) })
      .catch(function () { w.remove(); bulle('a', t('err')) })
      .then(function () { occupe = false; envoyer.disabled = false; preparer() }) }

  function css() {
    var s = document.createElement('style');
    s.textContent = '#itcB{position:fixed;right:12px;bottom:66px;z-index:9001;display:flex;align-items:center;gap:8px;border:0;border-radius:28px;padding:10px 16px 10px 12px;background:var(--navy,#16414d);color:#fff;font:700 15px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);cursor:pointer}'
      + '#itcB span.i{font-size:22px;line-height:1}#itcB:focus-visible{outline:3px solid var(--gold,#ffda6f);outline-offset:2px}'
      + '#itcP{position:fixed;right:12px;bottom:12px;z-index:99980;width:min(400px,calc(100vw - 24px));height:min(600px,calc(100vh - 24px));display:none;flex-direction:column;background:#fff;color:#1d2a3a;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.35);overflow:hidden;font:15px/1.45 system-ui,sans-serif}'
      + '#itcP.on{display:flex}#itcP header{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--navy,#16414d);color:#fff}#itcP header b{flex:1;font-size:16px}'
      + '#itcP header button{border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer}'
      + '.itc-log{flex:1;overflow:auto;padding:12px;background:var(--cream,#f2f8fa)}.itc-m{max-width:88%;margin:0 0 10px;padding:9px 12px;border-radius:14px;position:relative;word-wrap:break-word}'
      + '.itc-u{margin-left:auto;background:var(--navy,#16414d);color:#fff;border-bottom-right-radius:4px}.itc-a{background:#fff;border:1px solid var(--line,#d6e5eb);border-bottom-left-radius:4px;padding-right:34px}'
      + '.itc-a p{margin:0 0 6px}.itc-a p:last-child{margin:0}.itc-a ul{margin:4px 0 6px 18px;padding:0}.itc-att{opacity:.7;font-style:italic}'
      + '.itc-ec{position:absolute;right:4px;top:4px;border:0;background:none;font-size:16px;cursor:pointer;padding:2px}'
      + '.itc-ex{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.itc-ex button{border:1px solid var(--gold2,#009bbd);background:#fff;color:#1d2a3a;border-radius:16px;padding:6px 11px;font:500 13.5px system-ui;cursor:pointer}'
      + '.itc-f{display:flex;gap:6px;padding:10px;border-top:1px solid var(--line,#d6e5eb);background:#fff}.itc-f input.itc-q{flex:1;min-width:0;font:16px system-ui;padding:10px 12px;border:1px solid #c9d6dc;border-radius:22px}'
      + '.itc-f button{border:0;border-radius:50%;width:42px;height:42px;font-size:18px;cursor:pointer;background:var(--navy,#16414d);color:#fff}.itc-f button.mic{background:var(--gold,#ffda6f);color:#1d2a3a}.itc-f button.geo{background:#eef3f5;color:#1d2a3a}.itc-f button.geo.on{background:#2e7d32;color:#fff}.itc-f button.mic.on{animation:itcPul 1s infinite}'
      + '.itc-f button:disabled{opacity:.5}.itc-n{font-size:11.5px;color:#5a6b73;padding:0 12px 8px;background:#fff}.itc-p{position:absolute;left:-9999px;width:1px;height:1px}'
      + '@keyframes itcPul{50%{box-shadow:0 0 0 6px rgba(255,218,111,.5)}}@media(prefers-reduced-motion:reduce){.itc-f button.mic.on{animation:none}}';
    document.head.appendChild(s) }

  function monter() {
    css();
    var b = document.createElement('button'); b.id = 'itcB'; b.type = 'button';
    b.innerHTML = '<span class="i" aria-hidden="true">💬</span><span class="l"></span>'; b.querySelector('.l').textContent = t('b');
    box = document.createElement('section'); box.id = 'itcP'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', t('t'));
    box.setAttribute('translate', 'no');
    box.innerHTML = '<header><span aria-hidden="true">💬</span><b></b><button type="button" class="x">✕</button></header>'
      + '<div class="itc-log" aria-live="polite"></div><div class="itc-n"></div>'
      + '<form class="itc-f"><input class="itc-p" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<input class="itc-q" maxlength="600" autocomplete="off" enterkeyhint="send"><button type="button" class="geo">📍</button><button type="button" class="mic">🎤</button><button type="submit" class="go">➤</button></form>';
    document.body.appendChild(b); document.body.appendChild(box);
    log = box.querySelector('.itc-log'); inp = box.querySelector('.itc-q'); envoyer = box.querySelector('.go'); micB = box.querySelector('.mic');
    var geoB = box.querySelector('.geo'); if (!navigator.geolocation) geoB.style.display = 'none';
    geoB.onclick = function () { if (POS) { POS = null; geoB.classList.remove('on'); geoB.title = geoB.ariaLabel = gx(0); return } position().then(function (p) { if (!p) { geoB.title = geoB.ariaLabel = gx(2) } }) };
    function textes() { box.querySelector('header b').textContent = t('t'); box.querySelector('.x').title = box.querySelector('.x').ariaLabel = t('fer');
      box.querySelector('.itc-n').textContent = t('note'); inp.placeholder = t('ph'); envoyer.title = envoyer.ariaLabel = t('env');
      micB.title = micB.ariaLabel = t('mic'); geoB.title = geoB.ariaLabel = POS ? gx(1) : gx(0); b.querySelector('.l').textContent = t('b') }
    var premier = true;
    b.onclick = function () { textes(); box.classList.add('on'); b.style.display = 'none'; preparer();
      if (premier) { premier = false; bulle('a', t('bon')); var ex = document.createElement('div'); ex.className = 'itc-ex';
        t('ex').forEach(function (q) { var e = document.createElement('button'); e.type = 'button'; e.textContent = q; e.onclick = function () { poser(q) }; ex.appendChild(e) });
        log.appendChild(ex) }
      setTimeout(function () { inp.focus() }, 50) };
    box.querySelector('.x').onclick = function () { box.classList.remove('on'); b.style.display = ''; try { speechSynthesis.cancel() } catch (e) {} };
    box.querySelector('form').onsubmit = function (e) { e.preventDefault(); poser(inp.value) };
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) micB.style.display = 'none';
    else micB.onclick = function () {
      try { var r = new SR(); r.lang = VOIX[L()]; r.interimResults = true; r.maxAlternatives = 1;
        micB.classList.add('on'); inp.placeholder = t('ecm');
        r.onresult = function (ev) { var s = ''; for (var i = 0; i < ev.results.length; i++) s += ev.results[i][0].transcript; inp.value = s;
          if (ev.results[ev.results.length - 1].isFinal) { parle = true; poser(s) } };
        r.onend = r.onerror = function () { micB.classList.remove('on'); inp.placeholder = t('ph') };
        r.start() } catch (e) { micB.classList.remove('on') } };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) box.querySelector('.x').click() });
    var dlg = document.getElementById('ftDlg'), men = null;
    if (dlg) { men = document.createElement('div'); men.id = 'itcMent'; var dr = document.getElementById('droits'); dr ? dlg.insertBefore(men, dr) : dlg.appendChild(men) }
    function mention() { if (men) men.textContent = t('ment') }
    mention();
    new MutationObserver(function () { textes(); mention() }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  }

  function go() {
    if (FORCE) return monter();
    fetch(API + '/sante', {cache: 'no-store'}).then(function (r) { return r.json() })
      .then(function (j) { if (j && j.ouvert && (j.villes || []).indexOf(VILLE) >= 0) monter() }).catch(function () {}) }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
