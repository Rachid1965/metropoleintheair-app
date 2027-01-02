/* MetropoleInTheAir-Lille : commandes vocales (2/01/2027, Christophe : « l'appli peut-elle se commander à la voix ? » – « Oui, génial »).
   Bouton 🎤 dans la barre du haut. Reconnaissance vocale du téléphone (rien n'est envoyé chez nous).
   Comprend : une commune ou un territoire, « toute la métropole », une rubrique, jour / nuit, une langue, « cherche … »,
   « bus / métro / arrêt ». Une phrase qui n'est pas une commande part à Odyssée. 5 langues. */
(function () {
  if (window.__itaVoix) return; window.__itaVoix = 1;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var VOIX = {fr: 'fr-FR', en: 'en-GB', nl: 'nl-BE', de: 'de-DE', es: 'es-ES'};
  var TX = {
    fr: {b: 'Commander à la voix', e: 'Je vous écoute… (ex. : « Seclin, l’agenda », « mode nuit », « cherche jazz »)', ok: 'Compris : ', q: 'Question pour Odyssée : ', ko: 'Je n’ai pas compris, réessayez.', no: 'La commande vocale n’est pas disponible sur ce navigateur.', perm: 'Autorisez le micro pour commander à la voix.'},
    en: {b: 'Voice control', e: 'Listening… (e.g. “Seclin, events”, “night mode”, “search jazz”)', ok: 'Got it: ', q: 'Question for Odyssée: ', ko: 'I didn’t catch that, try again.', no: 'Voice control isn’t available in this browser.', perm: 'Allow the microphone to use voice control.'},
    nl: {b: 'Spraakbediening', e: 'Ik luister… (bv. “Seclin, agenda”, “nachtmodus”, “zoek jazz”)', ok: 'Begrepen: ', q: 'Vraag voor Odyssée: ', ko: 'Niet begrepen, probeer opnieuw.', no: 'Spraakbediening is niet beschikbaar in deze browser.', perm: 'Sta de microfoon toe voor spraakbediening.'},
    de: {b: 'Sprachsteuerung', e: 'Ich höre zu… (z. B. „Seclin, Termine“, „Nachtmodus“, „suche Jazz“)', ok: 'Verstanden: ', q: 'Frage an Odyssée: ', ko: 'Nicht verstanden, bitte noch einmal.', no: 'Sprachsteuerung ist in diesem Browser nicht verfügbar.', perm: 'Erlauben Sie das Mikrofon für die Sprachsteuerung.'},
    es: {b: 'Control por voz', e: 'Le escucho… (p. ej. «Seclin, agenda», «modo noche», «busca jazz»)', ok: 'Entendido: ', q: 'Pregunta para Odyssée: ', ko: 'No le he entendido, inténtelo de nuevo.', no: 'El control por voz no está disponible en este navegador.', perm: 'Permita el micrófono para el control por voz.'}
  };
  function L() { var l = String(document.documentElement.lang || 'fr').slice(0, 2); return TX[l] ? l : 'fr' }
  function t(k) { return TX[L()][k] }
  function nz(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’'`\-]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() }

  // Rubriques : identifiant de la carte et mots-clés (5 langues)
  var RUB = [
    ['agenda', 'agenda|evenement|rendez vous|sorties|events|what s on|activiteiten|termine|veranstaltung|eventos'],
    ['expos', 'en cours|exposition|expo|exhibition|tentoonstelling|ausstellung|exposicion'],
    ['carte', 'geolocalisation|carte|plan|map|kaart|karte|mapa'],
    ['sport', 'sport|loisir|piscine|patinoire|leisure|swimming|zwembad|schwimmbad|freizeit|ocio|piscina|deporte'],
    ['manger', 'manger|restaurant|resto|diner|dejeuner|eat|food|eten|essen|comer'],
    ['dormir', 'dormir|hotel|hebergement|sleep|stay|slapen|schlafen|ubernachten|alojamiento'],
    ['durable-w', 'environnement|qualite de l air|pollution|dechet|environment|air quality|waste|milieu|luchtkwaliteit|afval|umwelt|luftqualitat|abfall|medio ambiente|residuos'],
    ['maville-w', 'ma ville|services|demarche|mairie|pharmacie|my town|town hall|mijn stad|gemeentehuis|meine stadt|rathaus|mi ciudad|ayuntamiento'],
    ['pour-vous', 'pour vous|for you|voor u|fur sie|para usted']
  ];
  var LANG = [['en', 'anglais|english|engels|englisch|ingles'], ['nl', 'neerlandais|flamand|dutch|nederlands|niederlandisch|neerlandes'], ['de', 'allemand|german|duits|deutsch|aleman'], ['es', 'espagnol|spanish|spaans|spanisch|espanol'], ['fr', 'francais|french|frans|franzosisch|frances']];

  function toast(txt) {
    var d = document.getElementById('vxT');
    if (!d) { d = document.createElement('div'); d.id = 'vxT'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); document.body.appendChild(d) }
    d.textContent = txt; d.classList.add('on'); clearTimeout(d._t); d._t = setTimeout(function () { d.classList.remove('on') }, 4500)
  }
  function ouvrir(id) {
    var c = document.getElementById(id); if (!c) return false;
    var b = c.querySelector('h2 button'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click();
    setTimeout(function () { c.scrollIntoView({behavior: 'smooth', block: 'start'}) }, 250); return true
  }
  function mode(v) { var b = document.querySelector('#jn .t[data-v="' + v + '"]'); if (b && b.getAttribute('aria-pressed') !== 'true') { b.click(); return true } return !!b }
  function odyssee(q) {
    var b = document.getElementById('itcB'); if (!b) return false;
    var p = document.getElementById('itcP'); if (!p || !p.classList.contains('on')) b.click();
    setTimeout(function () { var P = document.getElementById('itcP'); if (!P) return; var i = P.querySelector('.itc-q'); i.value = q; P.querySelector('.itc-f').dispatchEvent(new Event('submit', {bubbles: true, cancelable: true})) }, 600);
    return true
  }
  function lieu(s) {
    var A = window.itaL, TER = window.itaTER || {}; if (!A || !A.C) return null;
    if (/(toute|whole|hele|ganze|toda) (la |the |de |die )?(metropole|metropolis|metropool)/.test(s) || s === 'metropole') return {k: '', n: 'Métropole'};
    var best = null;
    for (var tk in TER) { var tn = nz(TER[tk].n); if (s.indexOf(tn) >= 0 || s.indexOf(tn.replace(/^territoire (de la |des |du )?/, 'territoire ')) >= 0) if (!best || tn.length > best.l) best = {k: tk, n: TER[tk].n, l: tn.length} }
    for (var k in A.C) { var n = nz(A.C[k][0]); if (n.length > 2 && (' ' + s + ' ').indexOf(' ' + n + ' ') >= 0) if (!best || n.length > best.l) best = {k: k, n: A.C[k][0], l: n.length} }
    return best
  }
  function executer(brut) {
    var s = nz(brut), fait = [];
    if (!s) return toast(t('ko'));
    // question explicite pour Odyssée
    var mq = /^(odyssee|question|demande|ask|vraag|frage|pregunta)\b\s*(.*)$/.exec(s);
    if (mq && mq[2]) { odyssee(brut.replace(/^\S+\s*/, '')); return toast(t('q') + brut) }
    // recherche
    var mc = /^(cherche|chercher|recherche|trouve|search|find|zoek|suche|busca|buscar)\s+(.+)$/.exec(s);
    if (mc) { var f = document.getElementById('fq'); if (f) { f.value = brut.replace(/^\S+\s+/, ''); f.dispatchEvent(new Event('input', {bubbles: true})); f.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true})); f.scrollIntoView({behavior: 'smooth', block: 'center'}); return toast(t('ok') + brut) } }
    // langue
    if (/(en |in |auf |en el |langue|language|taal|sprache|idioma)/.test(' ' + s + ' ') || s.split(' ').length <= 2) {
      for (var i = 0; i < LANG.length; i++) if (new RegExp('\\b(' + LANG[i][1] + ')\\b').test(s)) {
        var u = new URL(location.href); u.searchParams.set('lang', LANG[i][0]); toast(t('ok') + brut); setTimeout(function () { location.href = u.toString() }, 500); return }
    }
    // commune / territoire / métropole
    var li = lieu(s); if (li && window.itaL && window.itaL.setCity) { window.itaL.setCity(li.k); fait.push(li.n) }
    // jour / nuit
    if (/\b(nuit|soir|soiree|night|tonight|nacht|abend|noche)\b/.test(s)) { mode('nuit'); fait.push('🌙') }
    else if (/\b(jour|journee|day|dag|tag|dia)\b/.test(s) && !/aujourd hui|today|vandaag|heute|hoy/.test(s)) { mode('jour'); fait.push('☀️') }
    // transports
    if (/\b(bus|metro|tram|arret|prochain passage|stop|halte|haltestelle|parada)\b/.test(s)) {
      if (ouvrir('maville-w')) setTimeout(function () { var b = document.querySelector('#maville .mvT button[data-p="bus"]'); if (b && !b.classList.contains('on')) b.click() }, 600);
      fait.push('🚇')
    } else {
      for (var r = 0; r < RUB.length; r++) if (new RegExp('\\b(' + RUB[r][1] + ')').test(s)) { if (ouvrir(RUB[r][0])) { fait.push(r); break } }
    }
    if (fait.length) return toast(t('ok') + brut);
    // sinon : question pour Odyssée
    if (odyssee(brut)) return toast(t('q') + brut);
    toast(t('ko'))
  }

  var rec = null, ecoute = false, btn;
  function demarrer() {
    if (!SR) return toast(t('no'));
    if (ecoute && rec) { try { rec.stop() } catch (e) {} return }
    rec = new SR(); rec.lang = VOIX[L()]; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onstart = function () { ecoute = true; btn.classList.add('on'); toast(t('e')) };
    rec.onend = function () { ecoute = false; btn.classList.remove('on') };
    rec.onerror = function (e) { ecoute = false; btn.classList.remove('on'); toast(e && /not-allowed|service-not-allowed/.test(e.error) ? t('perm') : t('ko')) };
    rec.onresult = function (e) { var x = e.results && e.results[0] && e.results[0][0]; executer(x ? x.transcript : '') };
    try { rec.start() } catch (e) { toast(t('ko')) }
  }
  window.itaVoix = executer; // pour les essais

  function poser() {
    if (document.getElementById('vxB')) return true;
    var bar = document.querySelector('.app-bar'), od = document.getElementById('odr-app'); if (!bar) return false;
    var s = document.createElement('style');
    s.textContent = '#vxB{border:0;border-radius:50%;width:38px;height:38px;margin-right:8px;font-size:19px;line-height:1;cursor:pointer;background:rgba(255,255,255,.16);color:#fff;flex:none}#vxB.on{background:#e9c46a;color:#0b1d3a;animation:vxP 1s infinite}#vxB:focus-visible{outline:3px solid #fff;outline-offset:2px}@keyframes vxP{50%{box-shadow:0 0 0 6px rgba(233,196,106,.45)}}@media(prefers-reduced-motion:reduce){#vxB.on{animation:none}}'
      + '#vxT{position:fixed;left:50%;top:70px;transform:translate(-50%,-10px);z-index:99990;max-width:min(92vw,460px);background:#0b1d3a;color:#fff;border:1px solid #e9c46a;border-radius:14px;padding:10px 14px;font:500 14px/1.35 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;text-align:center}#vxT.on{opacity:1;transform:translate(-50%,0)}';
    document.head.appendChild(s);
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'vxB'; btn.textContent = '🎤'; btn.setAttribute('translate', 'no');
    btn.title = btn.ariaLabel = t('b'); btn.onclick = demarrer;
    if (od && od.parentNode === bar) bar.insertBefore(btn, od); else bar.appendChild(btn);
    new MutationObserver(function () { btn.title = btn.ariaLabel = t('b') }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
    return true
  }
  (function essai(n) { if (!poser() && n < 40) setTimeout(function () { essai(n + 1) }, 250) })(0);
})();
