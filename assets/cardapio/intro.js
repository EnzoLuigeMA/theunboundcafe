/*
 * The Unbound House Café — opening sequence for /cardapio.
 *
 * Self-contained on purpose: no GSAP, no network. It ALWAYS plays.
 *   full  (~4s)  first visit of the session, or ?intro=1
 *   short (~1s)  later visits in the same session
 *   soft         "Reduce Motion" is on: same brand moment with fades only
 *
 * Story: a gold thread is bound in a knot. The pour rises, the lockup surfaces
 * from the liquid, the thread snaps free and becomes the two rules around
 * "CAFÉ". Then we pass through the "o" of Unbound into the menu.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var el = doc.getElementById('intro');
  var state = (window.UNBOUND_INTRO = { revealed: false, done: false });

  function emit(name) {
    try { doc.dispatchEvent(new CustomEvent(name)); } catch (e) { /* old browser: classes still apply */ }
  }
  function reveal() {
    if (state.revealed) return;
    state.revealed = true;
    root.classList.add('is-revealed');
    emit('unbound:reveal');
  }
  function finish() {
    if (state.done) return;
    reveal();
    state.done = true;
    root.classList.remove('intro-on');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    try { sessionStorage.setItem('ub-intro', '1'); } catch (e) { /* private mode */ }
    emit('unbound:done');
  }

  var query = location.search;
  if (!el || /[?&]intro=0\b/.test(query)) { finish(); return; }

  var canvas = el.querySelector('canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  if (!ctx) { finish(); return; }

  var seen = false;
  try { seen = sessionStorage.getItem('ub-intro') === '1'; } catch (e) { /* private mode */ }
  var isShort = seen && !/[?&]intro=1\b/.test(query);
  var isSoft = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---- timeline (ms) -------------------------------------------------------
  var T = isSoft
    ? { voice: 250, rise: 900, lit: 1100, unbind: [1300, 2100], rules: [2100, 2600], sign: 2350, iris: 3100, out: 800 }
    : { voice: 300, rise: 1250, lit: 1000, pour: [700, 2100], unbind: [1500, 2350], rules: [2300, 2850], sign: 2500, iris: 3050, out: 950 };
  var FONT_GATE = 650;          // the thread draws while the typeface arrives
  var FONT_DEADLINE = 1700;     // never hold the opening longer than this
  var HARD_CAP = 9000;

  var DEEP = [42, 46, 34], CREAM = [240, 226, 200], GOLD = [201, 184, 150], INK = [122, 106, 66];
  var ESPRESSO = 'rgb(111,68,44)', CREMA = 'rgb(201,184,150)';

  var lockup = el.querySelector('.intro__lockup');
  var cafe = el.querySelector('.intro__cafe');
  var words = el.querySelectorAll('.intro__word');
  var letterO = null;

  // split the title into letters (they bob as the wave passes)
  (function split() {
    var n = 0;
    for (var w = 0; w < words.length; w++) {
      var text = words[w].textContent;
      words[w].textContent = '';
      for (var i = 0; i < text.length; i++) {
        var s = doc.createElement('span');
        s.className = 'intro__ch';
        s.textContent = text.charAt(i);
        s.style.setProperty('--i', n++);
        words[w].appendChild(s);
        if (!letterO && text.charAt(i) === 'o') letterO = s;
      }
    }
  })();

  // language of the two small lines
  (function lang() {
    var l = null;
    try { l = localStorage.getItem('ub-lang'); } catch (e) { /* ignore */ }
    if (l !== 'en' && l !== 'pt') l = /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
    var nodes = el.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = nodes[i].getAttribute('data-' + l);
  })();

  // ---- helpers -------------------------------------------------------------
  function seg(t, a, b) { return t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); }
  function mix(a, b, p) { return a + (b - a) * p; }
  function rgb(a, b, p, alpha) {
    return 'rgba(' + Math.round(mix(a[0], b[0], p)) + ',' + Math.round(mix(a[1], b[1], p)) + ',' +
      Math.round(mix(a[2], b[2], p)) + ',' + (alpha === undefined ? 1 : alpha) + ')';
  }
  function outCubic(p) { return 1 - Math.pow(1 - p, 3); }
  function inOutCubic(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function outElastic(p) {
    if (p === 0 || p === 1) return p;
    return Math.pow(2, -9 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
  }

  // ---- stage ---------------------------------------------------------------
  var W = 0, H = 0, dpr = 1, lineY = 0, fontPx = 40;
  var cafeBox = null;

  function measure() {
    W = window.innerWidth; H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var r = cafe.getBoundingClientRect();
    lineY = r.top + r.height / 2;
    cafeBox = r;
  }

  function flag(name, on) { if (on) el.classList.add(name); }

  function wave(y, amp, phase, swell, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, H + 2);
    for (var x = 0; x <= W + 16; x += 16) {
      var k = (x - W / 2) / (W * 0.28);
      ctx.lineTo(x, y + amp * Math.sin(x * 0.013 + phase) + amp * 0.5 * Math.sin(x * 0.029 - phase * 1.7) - swell * Math.exp(-k * k));
    }
    ctx.lineTo(W + 16, H + 2);
    ctx.closePath();
    ctx.fill();
  }

  // the thread: a line with a coil of loops in the middle; `amp` 1 = bound, 0 = taut
  function thread(drawn, amp, real, color, gap, alpha) {
    ctx.lineWidth = 1.75;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    if (gap > 0.001 && cafeBox) {
      // taut thread parts around the word and shortens into the two rules
      var pad = 16, rule = Math.max(44, Math.min(W * 0.16, 120));
      var innerL = mix(W / 2, cafeBox.left - pad, gap), innerR = mix(W / 2, cafeBox.right + pad, gap);
      ctx.moveTo(mix(-20, cafeBox.left - pad - rule, gap), lineY); ctx.lineTo(innerL, lineY);
      ctx.moveTo(innerR, lineY); ctx.lineTo(mix(W + 20, cafeBox.right + pad + rule, gap), lineY);
    } else {
      var R = Math.max(34, Math.min(W * 0.135, 70)) * amp * (1 + 0.05 * Math.sin(real / 260));
      var N = 220, last = Math.max(1, Math.round(N * drawn));
      var sigma = Math.min(0.2, 104 / W);
      for (var i = 0; i <= last; i++) {
        var s = i / N;
        var u = (s - 0.5) / sigma;
        var env = Math.exp(-u * u);
        var phi = (s - 0.5) / (sigma * 1.5) * Math.PI * 5 + Math.sin(real / 900) * 0.25 * amp;
        var x = -20 + (W + 40) * s + R * env * Math.sin(phi);
        var y = lineY + R * env * (1 - Math.cos(phi)) * 0.92;      // the coil hangs below the line, clear of the name
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  var irisReady = false, oX = 0, oY = 0, rMax = 0;
  function prepareIris() {
    irisReady = true;
    var lr = lockup.getBoundingClientRect();
    fontPx = parseFloat(getComputedStyle(words[0]).fontSize) || 40;
    if (letterO) {
      var r = letterO.getBoundingClientRect();
      oX = r.left + r.width / 2;
      oY = r.top + r.height * 0.6;      // optical centre of the lowercase bowl
    } else { oX = W / 2; oY = H / 2; }
    lockup.style.transformOrigin = (oX - lr.left) + 'px ' + (oY - lr.top) + 'px';
    rMax = Math.sqrt(Math.pow(Math.max(oX, W - oX), 2) + Math.pow(Math.max(oY, H - oY), 2)) + 8;
    el.classList.add('is-leaving');
  }

  function draw(t, real) {
    flag('is-voiced', t >= T.voice);
    flag('is-lit', t >= T.lit);
    flag('is-risen', t >= T.rise);
    flag('is-ruled', t >= T.rules[0] + 120);
    flag('is-signed', t >= T.sign);

    var pIris = seg(t, T.iris, T.iris + T.out);
    var amp = isSoft ? 1 - inOutCubic(seg(t, T.unbind[0], T.unbind[1])) : 1 - outElastic(seg(t, T.unbind[0], T.unbind[1]));
    var gap = inOutCubic(seg(t, T.rules[0], T.rules[1]));

    ctx.clearRect(0, 0, W, H);

    if (isSoft) {
      var lit = inOutCubic(seg(t, 700, 1700));
      ctx.fillStyle = rgb(DEEP, CREAM, lit);
      ctx.fillRect(0, 0, W, H);
      thread(1, amp, real, rgb(GOLD, INK, lit), gap, seg(t, 0, 600));
      if (pIris > 0) {
        if (!irisReady) { prepareIris(); reveal(); }
        el.style.opacity = String(1 - inOutCubic(pIris));
      }
      return;
    }

    var level = inOutCubic(seg(t, T.pour[0], T.pour[1]));
    ctx.fillStyle = rgb(DEEP, DEEP, 0);
    ctx.fillRect(0, 0, W, H);

    // the pour: a thin stream falls, then three layers rise (espresso, crema, cream)
    var streamIn = outCubic(seg(t, 380, 700)), streamOut = seg(t, 1350, 1700);
    var surface = H + 60 - level * (H + 220);
    if (streamIn > 0 && streamOut < 1) {
      var top = mix(-10, surface + 40, streamOut), bottom = mix(-10, Math.min(H, surface + 40), streamIn);
      var sx = W / 2 + Math.sin(real / 140) * 1.2;
      ctx.fillStyle = rgb(CREAM, CREAM, 0);
      ctx.beginPath();
      ctx.moveTo(sx - 2, top); ctx.lineTo(sx + 2, top);
      ctx.lineTo(sx + 1.1, bottom); ctx.lineTo(sx - 1.1, bottom);
      ctx.closePath(); ctx.fill();
    }
    if (level > 0) {
      var a = 15 * (1 - level * 0.55), ph = real / 420;
      var swell = 46 * Math.sin(Math.PI * seg(t, T.pour[0], T.pour[0] + 800));
      wave(surface - 78, a * 1.2, ph * 0.8 + 1.4, swell * 1.3, ESPRESSO);
      wave(surface - 36, a, -ph * 1.1 + 0.5, swell, CREMA);
      wave(surface, a * 0.8, ph * 1.3, swell * 0.7, rgb(CREAM, CREAM, 0));
    }

    var onCream = seg(surface, lineY + 30, lineY - 60);
    var threadAlpha = 1 - seg(pIris, 0, 0.22);
    if (threadAlpha > 0) thread(outCubic(seg(t, 0, 900)), amp, real, rgb(GOLD, INK, onCream), gap, threadAlpha);

    if (pIris > 0) {
      if (!irisReady) prepareIris();
      if (pIris > 0.12) reveal();
      var zoom = 1 + 13 * Math.pow(pIris, 2.7);
      var r = fontPx * 0.105 * zoom * Math.min(1, pIris * 9) + rMax * Math.pow(pIris, 3.4);
      lockup.style.transform = 'scale(' + zoom.toFixed(4) + ')';
      lockup.style.opacity = String(1 - seg(pIris, 0.42, 0.74));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(oX, oY, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = rgb(GOLD, GOLD, 0, 0.9 * (1 - pIris));
      ctx.lineWidth = 1.5 + 3 * pIris;
      ctx.beginPath(); ctx.arc(oX, oY, r, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // ---- run -----------------------------------------------------------------
  root.classList.add('intro-on');
  el.classList.add('intro--live');
  if (isSoft) el.classList.add('intro--soft');
  if (isShort) el.classList.add('intro--short');

  var fontsReady = false;
  function fontsOk() {
    fontsReady = true;
    try { cafeBox = cafe.getBoundingClientRect(); lineY = cafeBox.top + cafeBox.height / 2; } catch (e) { /* keep the first measure */ }
  }
  try {
    if (doc.fonts && doc.fonts.load) {
      Promise.all([doc.fonts.load('700 40px "Playfair Display"'), doc.fonts.load('italic 400 20px "Playfair Display"')]).then(fontsOk, fontsOk);
    } else { fontsOk(); }
  } catch (e) { fontsOk(); }

  var startedAt = null, lastNow = 0, clock = isShort ? T.iris - (isSoft ? 500 : 380) : 0, raf = 0;

  function frame(now) {
    try {
      if (startedAt === null) { startedAt = now; lastNow = now; measure(); }
      var dt = Math.min(now - lastNow, 50);
      lastNow = now;
      var real = now - startedAt;
      if (isShort || clock < FONT_GATE || fontsReady || real > FONT_DEADLINE) clock += dt;
      draw(clock, real);
      if (clock >= T.iris + T.out) { finish(); return; }
      raf = requestAnimationFrame(frame);
    } catch (e) { finish(); }
  }

  function skip() {
    fontsReady = true;
    if (clock < T.iris - 40) clock = T.iris - 40;
  }
  el.addEventListener('pointerdown', skip);
  doc.addEventListener('keydown', function onKey(e) {
    if (state.done) { doc.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip();
  });
  window.addEventListener('resize', function onResize() {
    if (state.done) { window.removeEventListener('resize', onResize); return; }
    measure(); irisReady = false;
  });

  measure();
  draw(clock, 0);                       // first frame before the CSS backdrop is dropped
  el.style.background = 'transparent';
  raf = requestAnimationFrame(frame);
  setTimeout(function () { if (!state.done) { cancelAnimationFrame(raf); finish(); } }, HARD_CAP);
})();
