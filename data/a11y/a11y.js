/* Accessibilité InTheAir (RGAA 4.1), module commun aux applis.
   - contrastes : chaque texte trop pâle (< 4,5:1) est foncé juste assez, sans toucher aux couleurs de la ville ;
   - repères de page (bandeau, haut de page, fenêtres), niveaux de titres, focus clavier visible ;
   - bouton « Aa » : taille du texte (100, 115, 130 %) et contraste renforcé, gardés sur le téléphone ;
   - lien vers la déclaration d'accessibilité.
   Réglage facultatif : window.ITA_A11Y = { app: 'annoeullin', nom: 'AnnoeullinInTheAir' }. */
(function () {
  if (window.itaA11y) return; window.itaA11y = 1;
  if (window.__itaA11y) return; window.__itaA11y = 1;
  var HUB = 'https://app.metropoleintheair.com';
  /* vœux 2027 dans les applis de ville, jusqu'au dimanche 3/01/2027 inclus (data/apps/voeux.js, Christophe, 1/01/2027) */
  try { if (new Date() < new Date('2027-01-04T00:00:00+01:00')) { var vx = document.createElement('script'); vx.src = HUB + '/data/apps/voeux.js?t=' + Math.floor(Date.now() / 3e5); vx.async = true; document.head.appendChild(vx); } } catch (e) {}
  var CFG = window.ITA_A11Y || {};
  var TX = {
    fr: ['Accessibilité : taille du texte et contraste', 'Taille du texte', 'Normale', 'Grande', 'Très grande', 'Contraste renforcé', 'Déclaration d’accessibilité', 'Fermer', 'Alerte de la ville', 'Accessibilité'],
    en: ['Accessibility: text size and contrast', 'Text size', 'Normal', 'Large', 'Very large', 'High contrast', 'Accessibility statement', 'Close', 'City alert', 'Accessibility'],
    nl: ['Toegankelijkheid: tekstgrootte en contrast', 'Tekstgrootte', 'Normaal', 'Groot', 'Zeer groot', 'Hoog contrast', 'Toegankelijkheidsverklaring', 'Sluiten', 'Waarschuwing van de stad', 'Toegankelijkheid'],
    de: ['Barrierefreiheit: Textgröße und Kontrast', 'Textgröße', 'Normal', 'Groß', 'Sehr groß', 'Hoher Kontrast', 'Erklärung zur Barrierefreiheit', 'Schließen', 'Warnung der Stadt', 'Barrierefreiheit'],
    es: ['Accesibilidad: tamaño del texto y contraste', 'Tamaño del texto', 'Normal', 'Grande', 'Muy grande', 'Contraste alto', 'Declaración de accesibilidad', 'Cerrar', 'Alerta de la ciudad', 'Accesibilidad']
  };
  var X = {
    fr: ['Aller au contenu', 'nouvelle fenêtre'], en: ['Skip to content', 'new window'], nl: ['Naar de inhoud', 'nieuw venster'],
    de: ['Zum Inhalt springen', 'neues Fenster'], es: ['Ir al contenido', 'nueva ventana']
  };
  function x(i) { return (X[lg()] || X.fr)[i]; }
  function lg() { var l = String(document.documentElement.lang || 'fr').slice(0, 2); return TX[l] ? l : 'fr'; }
  function t(i) { return TX[lg()][i]; }
  var K = 'ita_a11y';
  function get() { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }

  /* ---------- styles ---------- */
  var st = document.createElement('style'); st.id = 'itaA11yCss';
  st.textContent =
    ':focus-visible{outline:3px solid #ffbf47!important;outline-offset:2px!important;box-shadow:0 0 0 5px #0b1d3a!important}' +
    '#mvAl.o{background:#b34700!important}' +
    '.hero>p,.hero .cpt,.hero .cpt span{opacity:1!important}' +
    'main input[type=search],main input[type=text],main input[type=email],main input:not([type]),main textarea{border-color:#5f7f8a!important}' +
    '#itaSkip{position:fixed;left:8px;top:-80px;z-index:2147483001;background:#0b1d3a;color:#fff!important;padding:12px 16px;border-radius:10px;font:600 15px/1.2 system-ui,sans-serif;text-decoration:underline}#itaSkip:focus{top:8px}' +
    'label:has(> input[type=file]:focus-visible),label:has(> input[type=file]:focus){outline:3px solid #ffbf47!important;outline-offset:2px!important;box-shadow:0 0 0 5px #0b1d3a!important}' +
    '.itaFin:focus-visible{outline-offset:-4px!important;box-shadow:inset 0 0 0 7px #0b1d3a!important}' +
    '@media (max-width:340px){header{flex-wrap:wrap!important;row-gap:6px!important}header .brand{min-width:0!important;flex:1 1 150px!important}}' +
    '.itaSr{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important}' +
    '#itaAa{min-width:44px;min-height:36px;font:700 15px/1 Georgia,serif;cursor:pointer}' +
    '#itaAaP{position:fixed;z-index:2147483000;left:50%;top:72px;transform:translateX(-50%);width:min(340px,92vw);background:#0b1d3a;color:#fff;border:2px solid #e9c46a;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:15px/1.4 Inter,system-ui,sans-serif}' +
    '#itaAaP[hidden]{display:none}#itaAaP h2{font:italic 700 18px/1.2 Georgia,serif;color:#e9c46a;margin:0 0 10px;padding-right:40px}' +
    '#itaAaP .g{display:flex;gap:6px;margin:4px 0 12px}#itaAaP .g button{flex:1;min-height:44px;border-radius:10px;border:1px solid #e9c46a;background:transparent;color:#fff;cursor:pointer}' +
    '#itaAaP .g button[aria-pressed=true]{background:#e9c46a;color:#0b1d3a;font-weight:700}' +
    '#itaAaP label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}#itaAaP input{width:22px;height:22px}' +
    '#itaAaP a{color:#e9c46a;display:inline-block;margin-top:8px;min-height:32px}#itaAaP .x{position:absolute;right:8px;top:6px;min-width:40px;min-height:40px;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;z-index:1}' +
    'html.itaHC .n,html.itaHC .src,html.itaHC .k,html.itaHC .zn,html.itaHC .f,html.itaHC small,html.itaHC .s,html.itaHC .rass,html.itaHC .sub{opacity:1!important}' +
    'html.itaHC *{text-shadow:none!important}html.itaHC main a,html.itaHC footer a{text-decoration:underline!important}' +
    'html.itaHC body{filter:contrast(1.12)}' +
    'html.itaZ body{overflow-x:hidden}html.itaZ header{flex-wrap:wrap!important;row-gap:6px!important}html.itaZ header .brand{min-width:0!important;flex:1 1 160px!important}html.itaZ header>*{max-width:100%!important}';
  (document.head || document.documentElement).appendChild(st);

  /* ---------- réglages ---------- */
  function appliquer() {
    var o = get(), z = o.z || 1;
    document.body && (document.body.style.zoom = z === 1 ? '' : String(z));
    document.documentElement.classList.toggle('itaHC', !!o.hc); document.documentElement.classList.toggle('itaZ', z > 1);
    var p = document.getElementById('itaAaP');
    if (p) {
      p.querySelectorAll('.g button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.z === z)); });
      var c = p.querySelector('input'); if (c) c.checked = !!o.hc;
    }
    setTimeout(contrastes, 60);
  }

  /* ---------- contrastes ---------- */
  function rgb(s) { var m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; var a = m[1].split(',').map(parseFloat); return { r: a[0], g: a[1], b: a[2], a: a.length > 3 ? a[3] : 1 }; }
  function lum(c) { return [c.r, c.g, c.b].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function fond(el) {
    while (el && el.nodeType === 1) {
      var cs = getComputedStyle(el);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      var c = rgb(cs.backgroundColor); if (c && c.a > 0.95) return c;
      el = el.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }
  var REG = {}, regSt = null;
  function regle(el, col) {
    var cl = [].slice.call(el.classList).filter(function (c) { return /^[A-Za-z][\w-]*$/.test(c); });
    if (!cl.length) return;
    var sel = el.tagName.toLowerCase() + '.' + cl.join('.');
    if (REG[sel]) return; REG[sel] = col;
    if (!regSt) { regSt = document.createElement('style'); regSt.id = 'itaA11yReg'; (document.head || document.documentElement).appendChild(regSt); }
    regSt.textContent += sel + '{color:' + col + '!important}';
  }
  function contrastes() {
    var n = 0, els = document.querySelectorAll(document.querySelector('main') ? 'main *, header *, footer *, #mvAl, #mvAl *, .hero *, .ov *' : 'body *');
    for (var i = 0; i < els.length && n < 6000; i++) {
      var el = els[i]; if (el.dataset.itaC) continue;
      var txt = false; for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { txt = true; break; }
      if (!txt || !el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
      n++; el.dataset.itaC = 1;
      var cs = getComputedStyle(el), fg = rgb(cs.color), bg = fond(el);
      if (!fg || !bg || fg.a < 0.5) continue;
      var big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700), min = big ? 3.1 : 4.6;
      if (ratio(fg, bg) >= min) continue;
      var clair = lum(bg) < 0.3, f = { r: fg.r, g: fg.g, b: fg.b };
      for (var k = 0; k < 30 && ratio(f, bg) < min; k++) {
        f = clair ? { r: f.r + (255 - f.r) * 0.12, g: f.g + (255 - f.g) * 0.12, b: f.b + (255 - f.b) * 0.12 } : { r: f.r * 0.9, g: f.g * 0.9, b: f.b * 0.9 };
      }
      var col = 'rgb(' + Math.round(f.r) + ',' + Math.round(f.g) + ',' + Math.round(f.b) + ')';
      el.style.setProperty('color', col, 'important');
      regle(el, col);
    }
  }

  /* ---------- repères, titres, fenêtres ---------- */
  function reperes() {
    var al = document.getElementById('mvAl');
    if (al && !al.getAttribute('role')) { al.setAttribute('role', 'region'); al.setAttribute('aria-label', t(8)); }
    document.querySelectorAll('body > .hero, body > .top, body > .bandeau').forEach(function (h) {
      if (!h.getAttribute('role')) { h.setAttribute('role', 'region'); h.setAttribute('aria-label', CFG.nom || document.title); }
    });
    document.querySelectorAll('body > .ov').forEach(function (o) {
      if (!o.getAttribute('role')) { o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); var h = o.querySelector('h2,h3'); if (h) { h.id = h.id || ('itaD' + Math.random().toString(36).slice(2, 7)); o.setAttribute('aria-labelledby', h.id); } }
    });
    document.querySelectorAll('body > .toast').forEach(function (o) { if (!o.getAttribute('role')) { o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'polite'); } });
    var lastO = 1, lastA = 1;
    document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]').forEach(function (h) {
      if (!h.offsetParent || h.closest('.ov,[role=dialog],dialog,#itaAaP')) return;
      var tag = /^H\d$/.test(h.tagName) ? +h.tagName[1] : 0;
      if (!h.dataset.itaL0) h.dataset.itaL0 = String(tag || +h.getAttribute('aria-level') || 2);
      var o = +h.dataset.itaL0, a;
      if (o > lastO) a = Math.min(o, lastA + 1); else if (o === lastO) a = lastA; else a = Math.min(o, lastA);
      if (tag) {
        if (a === tag) { if (h.dataset.itaL) { h.removeAttribute('role'); h.removeAttribute('aria-level'); delete h.dataset.itaL; } }
        else { h.dataset.itaL = 1; h.setAttribute('role', 'heading'); h.setAttribute('aria-level', String(a)); }
      } else h.setAttribute('aria-level', String(a));
      lastO = o; lastA = a;
    });
    document.querySelectorAll('.langs button,.lgsw button,.mvT button,.chips button,.tabs button,.seg button').forEach(function (b) {
      if (b.id === 'itaAa' || b.id === 'itaShr') return;
      var on = /(^|\s)(on|sel|active)(\s|$)/.test(b.className); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.in, #ex, #pv, #ag, .mres, .cards, .list').forEach(function (d) {
      var k = d.children; if (k.length < 2 || d.getAttribute('role') || /^(DETAILS|SUMMARY|LI|TR)$/.test(k[0].tagName)) return;
      var c0 = k[0].className; for (var i = 0; i < k.length; i++) if (k[i].className !== c0 || k[i].tagName !== k[0].tagName) return;
      d.setAttribute('role', 'list'); for (var j = 0; j < k.length; j++) if (!k[j].getAttribute('role')) k[j].setAttribute('role', 'listitem');
    });
    document.querySelectorAll('button:not([aria-label])').forEach(function (b) {
      if (!b.textContent.trim() && b.title) b.setAttribute('aria-label', b.title);
      else if (!b.textContent.trim() && /×|✕/.test(b.innerHTML)) b.setAttribute('aria-label', t(7));
    });
    var LN = { fr: 'Français', en: 'English', nl: 'Nederlands', de: 'Deutsch', es: 'Español', it: 'Italiano' };
    document.querySelectorAll('a[hreflang]:not([aria-label]), a[data-lg]:not([aria-label])').forEach(function (x) {
      if (!(x.innerText || '').trim()) { var c = x.getAttribute('hreflang') || x.dataset.lg; x.setAttribute('aria-label', LN[c] || c); }
    });
    ['logo-app', 'odr-app'].forEach(function (id) { var e = document.getElementById(id); if (!e || e.closest('main,header,nav,footer,aside,[role=region],[role=banner]')) return; var p = e.parentElement; if (p && p !== document.body) { p.setAttribute('role', 'region'); p.setAttribute('aria-label', CFG.nom || document.title); } });
    document.querySelectorAll('button').forEach(function (b) { if (/^\s*[×✕]\s*$/.test(b.textContent) && !b.getAttribute('aria-label')) b.setAttribute('aria-label', t(7)); });
  }

  /* ---------- lien d'évitement, nouvelles fenêtres, langues, champs, titres ---------- */
  var GEN = /^(y aller|go there|erheen|ga erheen|hingehen|ir allí|ir|site|site web|website|voir|en savoir plus|plus d.infos|réserver|billets?|tickets?|programme|itinéraire)$/i;
  var LGN = { FR: 'fr', EN: 'en', NL: 'nl', DE: 'de', ES: 'es', 'Français': 'fr', 'English': 'en', 'Nederlands': 'nl', 'Deutsch': 'de', 'Español': 'es' };
  function vis(e) { var q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0; }
  function sansEmoji(s) { return String(s).replace(/[\u2190-\u2BFF\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/\s+/g, ' ').trim(); }
  function texteVisible(a) { var c = a.cloneNode(true); c.querySelectorAll('.itaNw,.itaSr').forEach(function (z) { z.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
  function titreProche(a) {
    var p = a.parentElement;
    for (var i = 0; p && i < 5; i++, p = p.parentElement) {
      var h = p.querySelector('h2,h3,h4,h5,strong,b,.t,.n,.nm,.ti,.title');
      if (h && !a.contains(h) && !h.contains(a)) { var v = sansEmoji(h.textContent); if (v.length > 1 && v.length < 90) return v; }
    }
    return '';
  }
  function ameliorer() {
    var m = document.querySelector('main');
    if (m) {
      if (!m.id) m.id = 'itaMain';
      if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1');
      var k = document.getElementById('itaSkip');
      if (!k) { k = document.createElement('a'); k.id = 'itaSkip'; document.body.insertBefore(k, document.body.firstChild); k.addEventListener('click', function (e) { e.preventDefault(); var mm = document.querySelector('main'); mm.focus(); mm.scrollIntoView(); }); }
      k.href = '#' + m.id; if (k.textContent !== x(0)) k.textContent = x(0);
    }
    var w = x(1);
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (a.id === 'itaSkip') return;
      var nw = a.target === '_blank';
      var vt = texteVisible(a), base = sansEmoji(vt);
      var cle = w + '|' + vt;
      if (a.dataset.itaNw === cle) return;
      var propre = a.dataset.itaNw ? a.dataset.itaLab : a.getAttribute('aria-label');
      var lab = propre || '';
      if (!lab && GEN.test(base)) { var ti = titreProche(a); if (ti) lab = vt + ' – ' + ti; }
      if (nw) {
        if (lab) { a.setAttribute('aria-label', lab + ' (' + w + ')'); var o = a.querySelector('.itaNw'); if (o) o.remove(); }
        else { var sp = a.querySelector('.itaNw'); if (!sp) { sp = document.createElement('span'); sp.className = 'itaSr itaNw'; a.appendChild(sp); } sp.textContent = ' (' + w + ')'; }
      } else if (lab && lab !== propre) a.setAttribute('aria-label', lab);
      a.dataset.itaLab = propre || ''; a.dataset.itaNw = cle;
    });
    document.querySelectorAll('button,a').forEach(function (b) {
      if (b.hasAttribute('lang')) return;
      var tx = sansEmoji(b.textContent); var l = LGN[tx];
      if (l && tx.length < 14) b.setAttribute('lang', l);
    });
    document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select').forEach(function (f) {
      if ((f.labels && f.labels.length) || f.getAttribute('aria-label') || f.getAttribute('aria-labelledby')) return;
      var d = f.closest('details'), h = d && d.querySelector('summary .h, summary h2, summary h3');
      if (h && d.contains(f)) { if (!h.id) h.id = 'itaH' + Math.random().toString(36).slice(2, 8); f.setAttribute('aria-labelledby', h.id); }
      else if (f.placeholder) f.setAttribute('aria-label', f.placeholder);
    });
    document.querySelectorAll('details > summary > .h').forEach(function (h) {
      if (/^H\d$/.test(h.tagName) || h.getAttribute('role')) return;
      var lv = 2, p = h.closest('details').parentElement;
      while (p) { if (p.tagName === 'DETAILS') lv++; p = p.parentElement; }
      var cs = getComputedStyle(h), garde = ['display', 'font-size', 'font-family', 'font-weight', 'font-style', 'line-height', 'margin', 'padding', 'color', 'letter-spacing', 'flex', 'text-transform', 'white-space'].map(function (k) { return k + ':' + cs.getPropertyValue(k); }).join(';');
      var n = document.createElement('h' + Math.min(lv, 6));
      for (var a = 0; a < h.attributes.length; a++) n.setAttribute(h.attributes[a].name, h.attributes[a].value);
      n.classList.add('itaHx'); n.style.cssText += ';' + garde; while (h.firstChild) n.appendChild(h.firstChild); h.replaceWith(n);
    });
  }

  /* ---------- fenêtres (dialogues) au clavier ---------- */
  var ouvreur = null, dlg = null;
  function foc(c) { return [].slice.call(c.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"])')).filter(function (e) { return vis(e) && getComputedStyle(e).visibility !== 'hidden'; }); }
  function dialogues() {
    var d = [].slice.call(document.querySelectorAll('.ov.on,[role=dialog]:not([hidden]),dialog[open]')).filter(function (e) { return e.id !== 'itaAaP' && vis(e); }).pop() || null;
    if (d && d !== dlg) {
      if (!dlg) ouvreur = document.activeElement;
      dlg = d;
      var h = d.querySelector('h2,h3,[role=heading]'), cible = h || foc(d)[0] || d;
      if (cible === h || cible === d) cible.setAttribute('tabindex', '-1');
      setTimeout(function () { if (dlg === d && !d.contains(document.activeElement)) cible.focus(); }, 40);
    } else if (!d && dlg) {
      dlg = null;
      if (ouvreur && document.contains(ouvreur) && vis(ouvreur)) ouvreur.focus();
      ouvreur = null;
    }
  }
  document.addEventListener('keydown', function (e) {
    if (!dlg || !document.contains(dlg) || !vis(dlg)) return;
    if (e.key === 'Escape') {
      var p = document.getElementById('itaAaP'); if (p && !p.hidden) return;
      var bx = [].slice.call(dlg.querySelectorAll('button,a')).filter(function (b) { return /^\s*[×✕]\s*$/.test(b.textContent) || /^(fermer|close|sluiten|schließen|cerrar|plus tard|later|später|más tarde|passer|skip)/i.test((b.getAttribute('aria-label') || b.textContent).trim()); })[0];
      if (bx) bx.click(); else { dlg.classList.remove('on'); if (dlg.tagName === 'DIALOG') dlg.close(); }
      e.preventDefault(); setTimeout(dialogues, 60); return;
    }
    if (e.key === 'Tab') {
      var f = foc(dlg); if (!f.length) return;
      var a = document.activeElement;
      if (!dlg.contains(a)) { (e.shiftKey ? f[f.length - 1] : f[0]).focus(); e.preventDefault(); }
      else if (e.shiftKey && a === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
    }
  }, true);
  document.addEventListener('focusin', function (e) {
    var el = e.target; if (!el || !el.getBoundingClientRect || el === document.body) return;
    var r = el.getBoundingClientRect(), p = el.parentElement, clip = false;
    while (p && p !== document.body) {
      var c = getComputedStyle(p);
      if (/hidden|clip|auto|scroll/.test(c.overflow + c.overflowX + c.overflowY)) { var q = p.getBoundingClientRect(); if (r.left - q.left < 6 || q.right - r.right < 6 || r.top - q.top < 6 || q.bottom - r.bottom < 6) { clip = true; break; } }
      p = p.parentElement;
    }
    el.classList.toggle('itaFin', clip);
  });

  /* ---------- bouton Aa ---------- */
  function lien() { return HUB + '/accessibilite/?app=' + encodeURIComponent(CFG.app || location.hostname.split('.')[0]) + '&l=' + lg(); }
  function panneau() {
    var p = document.getElementById('itaAaP');
    if (!p) { p = document.createElement('div'); p.id = 'itaAaP'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'itaAaH'); document.documentElement.appendChild(p); }
    p.innerHTML = '<button type="button" class="x" aria-label="' + t(7) + '">×</button><h2 id="itaAaH">' + t(0) + '</h2>' +
      '<div id="itaAaZ">' + t(1) + '</div><div class="g" role="group" aria-labelledby="itaAaZ">' +
      [[1, t(2), 'A'], [1.15, t(3), 'A+'], [1.3, t(4), 'A++']].map(function (x) { return '<button type="button" data-z="' + x[0] + '" aria-label="' + x[2] + ', ' + x[1] + '">' + x[2] + '</button>'; }).join('') + '</div>' +
      '<label><input type="checkbox"> ' + t(5) + '</label><a href="' + lien() + '" target="_blank" rel="noopener">' + t(6) + ' ↗</a>';
    p.querySelector('.x').onclick = function () { fermer(); };
    p.querySelectorAll('.g button').forEach(function (b) { b.onclick = function () { var o = get(); o.z = +b.dataset.z; put(o); appliquer(); }; });
    p.querySelector('input').onchange = function () { var o = get(); o.hc = this.checked; put(o); appliquer(); };
    appliquer();
    return p;
  }
  function fermer() { var p = document.getElementById('itaAaP'), b = document.getElementById('itaAa'); if (p) p.hidden = true; if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); } }
  function bouton() {
    if (document.getElementById('itaAa')) return;
    var hote = document.querySelector('.lgsw'); document.querySelectorAll('.langs').forEach(function (x) { if (!hote && !x.closest('.ov,[role=dialog],dialog,#ob,.modal') && x.querySelector('a[hreflang],a[data-lg],button')) hote = x; }); hote = hote || document.querySelector('.langs') || document.querySelector('header');
    if (!hote) return;
    var ex = hote.querySelector('button');
    var b = document.createElement('button'); b.type = 'button'; b.id = 'itaAa'; b.textContent = 'Aa';
    if (ex) b.className = ex.className.replace(/\b(on|active|sel)\b/g, '').trim();
    b.setAttribute('aria-label', 'Aa, ' + t(0)); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'itaAaP');
    b.onclick = function () { var p = panneau(); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); if (!p.hidden) p.querySelector('.g button').focus(); };
    var odr = document.getElementById('odr-app');
    if (odr && odr.parentElement) {
      b.className = '';
      b.style.cssText = 'margin-left:auto;margin-right:8px;height:22px;min-width:30px;padding:0 7px;border-radius:11px;border:1px solid rgba(232,199,106,.55);background:transparent;color:#f3dc9c;font:700 12px/20px Georgia,serif;cursor:pointer';
      odr.parentElement.insertBefore(b, odr);
      if (getComputedStyle(odr.parentElement).display === 'flex') odr.style.marginLeft = '0';
    } else hote.appendChild(b);
    var f = document.querySelector('footer');
    if (f && !document.getElementById('itaAaF')) { var a = document.createElement('a'); a.id = 'itaAaF'; a.href = lien(); a.target = '_blank'; a.rel = 'noopener'; a.textContent = t(9); a.style.cssText = 'display:inline-block;margin:8px 0;min-height:32px'; f.appendChild(a); }
  }
  document.addEventListener('toggle', function () { tout(); }, true);
  document.addEventListener('click', function () { setTimeout(tout, 150); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var p = document.getElementById('itaAaP'); if (p && !p.hidden) fermer(); } });

  /* ---------- démarrage ---------- */
  var tm = 0;
  function tout() { clearTimeout(tm); tm = setTimeout(function () { reperes(); ameliorer(); bouton(); contrastes(); dialogues(); }, 250); }
  function go() {
    appliquer(); tout();
    new MutationObserver(function (l) {
      for (var i = 0; i < l.length; i++) if (!(l[i].target.closest && l[i].target.closest('#itaAaP'))) { tout(); break; }
    }).observe(document.body, { childList: true, subtree: true });
    var rq = 0;
    new MutationObserver(function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(dialogues); }).observe(document.body, { attributes: true, attributeFilter: ['class', 'hidden', 'open'], subtree: true });
    new MutationObserver(function () {
      document.querySelectorAll('[data-ita-c]').forEach(function (e) { delete e.dataset.itaC; });
      var b = document.getElementById('itaAa'); if (b) b.setAttribute('aria-label', 'Aa, ' + t(0));
      var p = document.getElementById('itaAaP'); if (p && !p.hidden) panneau();
      var a = document.getElementById('itaAaF'); if (a) { a.textContent = t(9); a.href = lien(); }
      tout();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
