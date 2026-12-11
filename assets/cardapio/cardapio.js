/*
 * The Unbound House Café — /cardapio · builds the five rooms from menu-data.js,
 * language, reveals and scroll-driven motion.
 *
 * Reveals are IntersectionObserver + CSS (they work without GSAP). GSAP only
 * adds the scrubbed layer: chapter cards receding, the stack of dishes, parallax.
 * Content is visible by default; `js-ready` is set only after a successful build.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var data = window.UNBOUND_MENU;
  var mount = doc.getElementById('menu-root');
  if (!Array.isArray(data) || !data.length || !mount) return;

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var DESKTOP = '(min-width: 960px)';
  var STACK_GAP = 14;

  // how each section is staged; unknown ids fall back by content
  var ROOMS = {
    'hot-coffees': { kind: 'pour', tone: 'hot' },
    'iced-coffee': { kind: 'pour', tone: 'iced' },
    'bakery-sweets': { kind: 'stack', tone: 'sweets', cover: 'muffin-chocolate' },
    'savory': { kind: 'type', tone: 'savory' },
    'focaccia': { kind: 'tri', tone: 'focaccia', cover: 'focaccia-margherita' }
  };
  var NUMERAL_EM = { I: 0.42, II: 0.86, III: 1.3, IV: 1.16, V: 0.74 };
  var WIDE_W = {
    'apple-pie': 1200, 'brookie': 1280, 'buckeye': 1086, 'cheesecake-biscoff': 1179, 'cheesecake-coco-p': 1280,
    'cheesecake-frutas-vermelhas': 1179, 'cookie-natal': 1179, 'focaccia-calabresa': 1179, 'focaccia-frango': 864,
    'focaccia-margherita': 1179, 'muffin-cenoura': 1280, 'muffin-chocolate': 1280
  };
  var MAX_ML = 360;
  // photos whose subject sits high in the frame: the name goes to the bottom of the card
  var NAME_LOW = { 'cookie-natal': 1, 'buckeye': 1 };

  // ---------- tiny DOM helpers ----------
  function h(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function bi(node, pair) {                 // bilingual text node
    if (typeof pair === 'string') { node.textContent = pair; return node; }
    node.setAttribute('data-en', pair.en); node.setAttribute('data-pt', pair.pt);
    node.textContent = pair[UB.lang];
    return node;
  }
  function masked(tag, cls, text) {
    var n = h(tag, cls), m = h('span', 'm');
    m.appendChild(h('span', '', text));
    n.appendChild(m);
    return n;
  }
  function rule() { return h('i', 'rule'); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function svg(markup) { var t = doc.createElement('template'); t.innerHTML = markup; return t.content.firstChild; }

  function picture(photo, size, sizes, eager) {
    var img = doc.createElement('img');
    img.src = '/assets/menu/' + photo + '-720.webp';
    img.srcset = '/assets/menu/' + photo + '-720.webp 720w, /assets/menu/' + photo + '-1280.webp ' + (WIDE_W[photo] || 1280) + 'w';
    img.sizes = sizes;
    if (size) { img.width = size[0]; img.height = size[1]; }
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.alt = '';
    return img;
  }

  // ---------- language ----------
  function initialLang() {
    var l = null;
    try { l = localStorage.getItem('ub-lang'); } catch (e) { /* private mode */ }
    if (l === 'en' || l === 'pt') return l;
    return /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
  }

  var UB = (window.UB = { lang: initialLang(), items: [], sections: [], reduce: reduce });

  function applyLang(scope) {
    var l = UB.lang, i, nodes;
    nodes = (scope || doc).querySelectorAll('[data-en]');
    for (i = 0; i < nodes.length; i++) nodes[i].textContent = nodes[i].getAttribute('data-' + l);
    nodes = (scope || doc).querySelectorAll('[data-en-label]');
    for (i = 0; i < nodes.length; i++) nodes[i].setAttribute('aria-label', nodes[i].getAttribute('data-' + l + '-label'));
    nodes = (scope || doc).querySelectorAll('[data-en-alt]');
    for (i = 0; i < nodes.length; i++) nodes[i].alt = nodes[i].getAttribute('data-' + l + '-alt');
    if (!scope) {
      root.lang = l === 'pt' ? 'pt-BR' : 'en';
      nodes = doc.querySelectorAll('.lang__btn');
      for (i = 0; i < nodes.length; i++) nodes[i].setAttribute('aria-pressed', String(nodes[i].getAttribute('data-lang') === l));
      splitCover();
    }
  }
  UB.applyLang = applyLang;

  function setLang(l) {
    if (l === UB.lang) return;
    UB.lang = l;
    try { localStorage.setItem('ub-lang', l); } catch (e) { /* private mode */ }
    doc.body.classList.add('is-swapping');
    setTimeout(function () {
      applyLang();
      doc.body.classList.remove('is-swapping');
      doc.dispatchEvent(new CustomEvent('unbound:lang'));
    }, 170);
  }

  function splitCover() {
    var title = doc.getElementById('cover-title');
    if (!title) return;
    var text = title.getAttribute('data-' + UB.lang) || title.textContent;
    title.textContent = '';
    title.setAttribute('aria-label', text);
    for (var i = 0; i < text.length; i++) {
      var s = h('span', 'ch', text.charAt(i));
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      title.appendChild(s);
    }
  }

  // ---------- builders ----------
  function detailOf(item) { return item.detail || ''; }
  function millilitres(item) {
    var d = typeof item.detail === 'string' ? item.detail : '';
    var m = /(\d+)\s*ml/i.exec(d);
    return m ? parseInt(m[1], 10) : 0;
  }

  function buildPour(entry, iced) {
    var item = entry.item, ml = millilitres(item);
    var li = h('li', 'pour');
    li.setAttribute('data-rv', '');
    li.appendChild(rule());
    var gauge = h('div', 'pour__gauge');
    if (ml) {
      li.style.setProperty('--lvl', Math.max(0.09, Math.min(1, ml / MAX_ML)).toFixed(3));
      gauge.appendChild(svg(
        '<svg viewBox="0 0 32 36" aria-hidden="true"><g clip-path="url(#clip-cup)"><rect class="pour__fill" x="0" y="6" width="32" height="27"/>' +
        (iced ? '<rect class="pour__ice" x="10" y="12" width="7" height="7" rx="1.2" transform="rotate(-14 13 15)"/><rect class="pour__ice" x="16" y="19" width="6.5" height="6.5" rx="1.2" transform="rotate(18 19 22)"/>' : '') +
        '</g><path class="pour__cup" d="M4 6h24l-2.2 24.5a3 3 0 0 1-3 2.5H9.2a3 3 0 0 1-3-2.5z"/>' +
        (iced ? '<path class="pour__cup" d="M19 6 23 0"/>' : '<path class="pour__cup" d="M1.5 6h29"/>') + '</svg>'));
      gauge.appendChild(h('span', '', item.detail));
    }
    li.appendChild(gauge);
    li.appendChild(masked('h4', 'pour__name', item.name));
    li.appendChild(h('p', 'pour__price fade', item.price));
    li.appendChild(bi(h('p', 'pour__desc fade'), { en: item.en, pt: item.pt }));
    return li;
  }

  function buildDish(entry, total, sizes) {
    var item = entry.item;
    var li = h('li', 'dish' + (item.photo ? (NAME_LOW[item.photo] ? ' dish--low' : '') : ' dish--type') + (item.name.length > 22 ? ' dish--long' : ''));
    li.setAttribute('data-rv', '');
    var card = h('article', 'dish__card');
    if (item.photo) {
      var media = h('div', 'dish__media'), zoom = h('div', 'dish__zoom');
      var img = picture(item.photo, item.size, sizes, false);
      if (item.alt) { img.setAttribute('data-en-alt', item.alt.en); img.setAttribute('data-pt-alt', item.alt.pt); img.alt = item.alt[UB.lang]; }
      if (item.focus) card.style.setProperty('--focus', item.focus);
      zoom.appendChild(img); media.appendChild(zoom); card.appendChild(media);
      card.appendChild(h('div', 'dish__shade'));
    } else {
      var rain = h('div', 'rain');
      rain.setAttribute('aria-hidden', 'true');
      for (var r = 0; r < 9; r++) {
        var drop = h('i');
        drop.style.left = (6 + r * 11.3) + '%';
        drop.style.animationDelay = (-(r * 0.61) % 2.6) + 's';
        drop.style.animationDuration = (2.1 + (r % 4) * 0.35) + 's';
        rain.appendChild(drop);
      }
      card.appendChild(rain);
    }
    var no = h('span', 'dish__no', pad2(entry.index + 1) + ' / ' + pad2(total));
    no.setAttribute('aria-hidden', 'true');
    card.appendChild(no);
    card.appendChild(h('p', 'dish__price', item.price));
    var body = h('div', 'dish__body'), top = h('div', 'dish__title'), foot = h('div', 'dish__foot');
    if (item.tag) top.appendChild(bi(h('span', 'dish__tag fade'), item.tag));
    top.appendChild(masked('h4', 'dish__name', item.name));
    if (item.detail) top.appendChild(bi(h('p', 'dish__detail fade'), detailOf(item)));
    foot.appendChild(bi(h('p', 'dish__desc fade'), { en: item.en, pt: item.pt }));
    body.appendChild(top); body.appendChild(foot);
    card.appendChild(body);
    if (item.photo) {
      foot.appendChild(bi(h('span', 'dish__more fade'), { en: 'See details', pt: 'Ver detalhes' }));
      var open = h('button', 'dish__open');
      open.type = 'button';
      open.setAttribute('data-open', String(entry.id));
      open.setAttribute('data-en-label', item.name + ' — ' + item.price + ' — see details');
      open.setAttribute('data-pt-label', item.name + ' — ' + item.price + ' — ver detalhes');
      open.setAttribute('aria-label', open.getAttribute('data-' + UB.lang + '-label'));
      card.appendChild(open);
    }
    card.appendChild(h('div', 'dish__veil'));
    li.appendChild(card);
    return li;
  }

  function buildType(entry) {
    var item = entry.item;
    var li = h('li', 'type');
    li.setAttribute('data-rv', '');
    li.appendChild(rule());
    li.appendChild(h('p', 'type__no fade', pad2(entry.index + 1)));
    li.appendChild(masked('h4', 'type__name', item.name));
    if (item.detail) li.appendChild(bi(h('p', 'type__detail fade'), detailOf(item)));
    li.appendChild(bi(h('p', 'type__desc fade'), { en: item.en, pt: item.pt }));
    li.appendChild(h('p', 'type__price fade', item.price));
    return li;
  }

  function buildChapter(section, cfg, count) {
    var head = h('header', 'chapter');
    head.setAttribute('data-rv', '');
    var inner = h('div', 'chapter__inner');
    var bg = h('div', 'chapter__bg' + (cfg.cover ? ' chapter__bg--photo' : ''));
    bg.setAttribute('aria-hidden', 'true');
    if (cfg.cover) bg.appendChild(picture(cfg.cover, null, '100vw', false));
    if (cfg.tone === 'hot') {
      bg.appendChild(svg('<div class="cuptop"><i></i><i></i><i></i></div>'));
      bg.appendChild(svg('<svg class="steam" viewBox="0 0 120 300" preserveAspectRatio="none"><path pathLength="1" d="M24 300C-8 240 56 200 24 140S56 50 24 0"/><path pathLength="1" d="M60 300C28 240 92 200 60 140S92 50 60 0"/><path pathLength="1" d="M96 300C64 240 128 200 96 140S128 50 96 0"/></svg>'));
    }
    if (cfg.tone === 'iced') bg.appendChild(svg('<div class="ice"><i></i><i></i><i></i><i></i><b></b><b></b><b></b></div>'));
    inner.appendChild(bg);

    var num = h('span', 'chapter__num');
    num.setAttribute('aria-hidden', 'true');
    num.style.setProperty('--nw', NUMERAL_EM[section.numeral] || 1);
    num.appendChild(h('span', '', section.numeral));
    inner.appendChild(num);

    var text = h('div', 'chapter__text');
    var kicker = h('p', 'chapter__kicker');
    kicker.appendChild(bi(h('span'), { en: 'Chapter ' + section.numeral, pt: 'Capítulo ' + section.numeral }));
    kicker.appendChild(h('i'));
    kicker.appendChild(bi(h('span'), { en: pad2(count) + ' items', pt: pad2(count) + ' itens' }));
    text.appendChild(kicker);
    var title = h('h2', 'chapter__title', section.title);
    title.id = section.id + '-title';
    text.appendChild(title);
    text.appendChild(h('p', 'chapter__sub', section.subtitle));
    inner.appendChild(text);

    var marquee = h('div', 'marquee'), track = h('div', 'marquee__track');
    marquee.setAttribute('aria-hidden', 'true');
    var names = section.items.map(function (it) { return it.name; });
    while (names.length < 8) names = names.concat(names);
    names.concat(names).forEach(function (n) { track.appendChild(h('span', '', n)); });
    marquee.appendChild(track);
    inner.appendChild(marquee);

    var veil = h('div', 'chapter__veil');
    inner.appendChild(veil);
    head.appendChild(inner);
    return { head: head, veil: veil, inner: inner, num: num, title: title, bgImg: bg.querySelector('img') };
  }

  function buildRoom(section, sIndex) {
    var hasPhotos = section.items.some(function (it) { return !!it.photo; });
    var cfg = ROOMS[section.id] || { kind: hasPhotos ? 'stack' : 'type', tone: 'focaccia' };
    var room = h('section', 'room room--' + cfg.tone + ' room--' + cfg.kind);
    room.id = section.id;
    room.setAttribute('aria-labelledby', section.id + '-title');

    var chapter = buildChapter(section, cfg, section.items.length);
    room.appendChild(chapter.head);

    var body = h('div', 'room__body');
    var aside = h('div', 'room__aside'), lead = h('div', 'room__lead');
    lead.setAttribute('data-rv', '');
    var sub = section.subsection || { title: section.title, subtitle: section.subtitle };
    lead.appendChild(masked('h3', '', sub.title));
    lead.appendChild(h('p', 'fade', sub.subtitle));
    aside.appendChild(lead);
    body.appendChild(aside);

    var main = h('div', 'room__main');
    var list = h('ul', cfg.kind === 'pour' ? 'pours' : cfg.kind === 'type' ? 'types' : cfg.kind === 'tri' ? 'tri' : 'stack');
    var stage = null;
    if (cfg.kind === 'stack') { stage = h('div', 'stage'); stage.setAttribute('aria-hidden', 'true'); aside.appendChild(stage); }

    var entries = section.items.map(function (item, i) {
      var entry = { id: UB.items.length, item: item, section: section, index: i, kind: cfg.kind, list: list, el: null, stageEl: null };
      UB.items.push(entry);
      if (cfg.kind === 'pour') entry.el = buildPour(entry, cfg.tone === 'iced');
      else if (cfg.kind === 'type') entry.el = buildType(entry);
      else entry.el = buildDish(entry, section.items.length, cfg.kind === 'tri' ? '(min-width: 960px) 30vw, 80vw' : '(min-width: 960px) 1px, 95vw');
      entry.el.id = 'i-' + slug(item.name);
      list.appendChild(entry.el);
      if (stage) {
        var s = h('div', 'stage__img' + (item.photo ? '' : ' stage__img--type'));
        if (item.photo) s.appendChild(picture(item.photo, item.size, '40vw', false));
        else s.textContent = item.name;
        stage.appendChild(s);
        entry.stageEl = s;
      }
      return entry;
    });
    main.appendChild(list);
    if (cfg.kind === 'tri') {
      var hint = h('p', 'tri__hint');
      hint.appendChild(bi(h('span'), { en: 'Swipe', pt: 'Deslize' }));
      hint.appendChild(h('i'));
      hint.appendChild(h('span', '', '→'));
      main.appendChild(hint);
    }
    if (section.note) {
      var note = bi(h('p', 'room__note'), section.note);
      note.setAttribute('data-rv', '');
      main.appendChild(note);
    }
    body.appendChild(main);
    room.appendChild(body);

    UB.sections.push({ section: section, el: room, cfg: cfg, chapter: chapter, entries: entries, list: list, stage: stage, index: sIndex });
    return room;
  }

  function buildToc() {
    var nav = h('nav', 'toc');
    nav.setAttribute('data-en-label', 'Chapters'); nav.setAttribute('data-pt-label', 'Capítulos');
    nav.setAttribute('aria-label', UB.lang === 'pt' ? 'Capítulos' : 'Chapters');
    var kicker = h('p', 'toc__kicker');
    kicker.appendChild(bi(h('span'), { en: 'Contents', pt: 'Sumário' }));
    kicker.appendChild(h('i'));
    nav.appendChild(kicker);
    var list = h('ol', 'toc__list');
    data.forEach(function (section, i) {
      var li = h('li');
      var a = h('a', 'toc__row');
      a.href = '#' + section.id;
      a.setAttribute('data-rv', '');
      a.style.setProperty('--d', (i * 70) + 'ms');
      a.appendChild(rule());
      a.appendChild(h('span', 'toc__num fade', section.numeral));
      var mid = h('span');
      mid.appendChild(masked('span', 'toc__title', section.title));
      mid.appendChild(h('span', 'toc__sub fade', section.subtitle));
      mid.lastChild.style.display = 'block';
      a.appendChild(mid);
      a.appendChild(h('span', 'toc__count fade', pad2(section.items.length)));
      li.appendChild(a);
      list.appendChild(li);
    });
    nav.appendChild(list);
    var all = h('button', 'toc__all');
    all.type = 'button';
    all.setAttribute('data-index-open', '');
    all.appendChild(bi(h('span'), { en: 'See the full menu', pt: 'Ver cardápio completo' }));
    all.appendChild(bi(h('span'), { en: 'Index', pt: 'Índice' }));
    nav.appendChild(all);
    return nav;
  }

  // ---------- navigation ----------
  function barHeight() { var b = doc.getElementById('bar'); return b ? b.offsetHeight : 56; }
  function pageTop(el) { return el.getBoundingClientRect().top + window.pageYOffset; }
  function slotTop(entry) {               // natural position of a sticky stacked card
    var el = entry.el;
    if (entry.kind === 'stack' && getComputedStyle(el).position === 'sticky') {
      var y = pageTop(entry.list), kids = entry.list.children;
      for (var i = 0; i < entry.index; i++) y += kids[i].offsetHeight + STACK_GAP;
      return y;
    }
    return pageTop(el);
  }
  UB.slotTop = slotTop;

  UB.goTo = function (entry) {
    var y = slotTop(entry) - barHeight() - 12;
    if (entry.kind === 'tri' && entry.list.scrollWidth > entry.list.clientWidth) {
      entry.list.scrollLeft = entry.el.offsetLeft - parseFloat(getComputedStyle(entry.list).paddingLeft || 0);
    }
    window.scrollTo(0, Math.max(0, y));
    var target = entry.el.querySelector('.dish__card') || entry.el;
    target.classList.remove('is-flash');
    void target.offsetWidth;
    target.classList.add('is-flash');
    setTimeout(function () { target.classList.remove('is-flash'); }, 2000);
  };
  UB.goToSection = function (index) {
    var s = UB.sections[index];
    if (s) window.scrollTo(0, pageTop(s.el) + 1);
  };

  // ---------- reveals ----------
  function observeReveals() {
    var nodes = doc.querySelectorAll('[data-rv]');
    function show(n) { n.classList.add('is-in'); }
    if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(nodes, show); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.bottom < 0) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(nodes, function (n) { io.observe(n); });
  }

  function observeStage() {
    if (!('IntersectionObserver' in window)) return;
    UB.sections.forEach(function (s) {
      if (!s.stage) return;
      function activate(entry) {
        s.entries.forEach(function (e) {
          var on = e === entry;
          e.el.classList.toggle('is-active', on);
          if (e.stageEl) e.stageEl.classList.toggle('is-active', on);
        });
      }
      var io = new IntersectionObserver(function (list) {
        list.forEach(function (e) {
          if (!e.isIntersecting) return;
          for (var i = 0; i < s.entries.length; i++) if (s.entries[i].el === e.target) activate(s.entries[i]);
        });
      }, { rootMargin: '-42% 0px -42% 0px' });
      s.entries.forEach(function (e) {
        io.observe(e.el);
        e.el.addEventListener('mouseenter', function () { if (window.matchMedia(DESKTOP).matches) activate(e); });
      });
      activate(s.entries[0]);
    });
  }

  // ---------- chrome: bar, dock, progress ----------
  function chrome() {
    var bar = doc.getElementById('bar'), thread = bar && bar.querySelector('.bar__thread');
    var dock = doc.getElementById('dock'), now = doc.getElementById('dock-now');
    var current = -2, ticking = false;
    if (dock) dock.hidden = false;

    // stacked cards that are completely under later ones stop painting
    function bury(s) {
      var first = s.entries[0].el;
      var slot = first.offsetHeight + STACK_GAP;
      var k = Math.floor((barHeight() + 8 - s.list.getBoundingClientRect().top) / slot);   // index of the card on top
      var last = s.entries.length - 1;                 // the last card is never covered, so it never stops painting
      for (var i = 0; i < s.entries.length; i++) s.entries[i].el.classList.toggle('is-buried', i < k && i < last);
    }

    function update() {
      ticking = false;
      var y = window.pageYOffset, vh = window.innerHeight;
      var max = Math.max(1, doc.documentElement.scrollHeight - vh);
      if (bar) bar.classList.toggle('is-solid', y > 24);
      if (thread) thread.style.transform = 'scaleX(' + Math.min(1, y / max).toFixed(4) + ')';
      if (dock) dock.classList.toggle('is-on', y > vh * 0.35);
      var idx = -1;
      for (var i = 0; i < UB.sections.length; i++) {
        var s = UB.sections[i], top = s.el.getBoundingClientRect().top;
        if (top <= vh * 0.55) idx = i;
        // a chapter card fully covered by its own list (or far away) stops painting and animating
        s.chapter.head.classList.toggle('is-idle', top + s.chapter.head.offsetHeight <= 0 || top >= vh * 1.5);
        if (s.cfg.kind === 'stack') bury(s);
      }
      if (idx !== current && now) {
        current = idx;
        var pair = idx < 0 ? { en: 'Full menu', pt: 'Cardápio completo' } : {
          en: UB.sections[idx].section.numeral + ' · ' + UB.sections[idx].section.nav.en,
          pt: UB.sections[idx].section.numeral + ' · ' + UB.sections[idx].section.nav.pt
        };
        bi(now, pair);
        UB.current = idx;
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();

    var buttons = doc.querySelectorAll('.lang__btn');
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
  }

  // ---------- split chapter titles into masked lines ----------
  function splitTitles() {
    var gsap = window.gsap, SplitText = window.SplitText;
    if (!gsap || !SplitText) return;
    try { gsap.registerPlugin(SplitText); } catch (e) { return; }
    UB.sections.forEach(function (s) {
      try {
        SplitText.create(s.chapter.title, {
          type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
          onSplit: function (self) { self.lines.forEach(function (l, i) { l.style.setProperty('--i', i); }); }
        });
        s.chapter.title.classList.add('is-split');
      } catch (e) { /* the clip-path fallback in CSS takes over */ }
    });
  }

  // ---------- scrubbed motion (skipped under Reduce Motion) ----------
  function scrubbed() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || reduce) return;
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    function vh() { return window.innerHeight; }

    var cover = doc.getElementById('cover');
    if (cover) {
      var st = { trigger: cover, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.cover__title', { yPercent: -22, ease: 'none', scrollTrigger: st });
      gsap.to('.cover__lens img', { yPercent: -11, ease: 'none', scrollTrigger: st });
      gsap.to('.cover__tagline', { yPercent: -60, ease: 'none', scrollTrigger: st });
    }

    UB.sections.forEach(function (s) {
      var c = s.chapter;
      gsap.fromTo(c.num, { yPercent: 16 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: s.el, start: 'top bottom', end: 'top top', scrub: true } });
      var cover = { trigger: s.el, start: 'top top', end: function () { return '+=' + vh(); }, scrub: true };
      gsap.to(c.inner, { scale: 0.9, yPercent: -3, ease: 'none', scrollTrigger: cover });
      gsap.to(c.veil, { opacity: 0.66, ease: 'none', scrollTrigger: cover });
      if (c.bgImg) gsap.fromTo(c.bgImg, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: s.el, start: 'top bottom', end: function () { return '+=' + vh() * 2; }, scrub: true } });
    });

    var mm = gsap.matchMedia();
    mm.add('(max-width: 959px)', function () {
      UB.sections.forEach(function (s) {
        if (s.cfg.kind !== 'stack') return;
        s.entries.forEach(function (entry, i) {
          var next = s.entries[i + 1];
          if (!next) return;
          var st = {
            start: function () { return slotTop(next) - vh(); },
            end: function () { return slotTop(next) - barHeight() - 10; },
            scrub: true, invalidateOnRefresh: true
          };
          gsap.to(entry.el.querySelector('.dish__card'), { scale: 0.92, ease: 'none', scrollTrigger: st });
          gsap.to(entry.el.querySelector('.dish__veil'), { opacity: 0.62, ease: 'none', scrollTrigger: st });
        });
      });
    });

    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ST.refresh(); });
  }

  // ---------- boot ----------
  try {
    var frag = doc.createDocumentFragment();
    frag.appendChild(buildToc());
    data.forEach(function (section, i) { frag.appendChild(buildRoom(section, i)); });
    mount.textContent = '';
    mount.appendChild(frag);
    applyLang();
    root.classList.add('js-ready');
  } catch (err) {
    root.classList.add('is-revealed');
    return;                                 // the fallback link to /menu stays
  }

  splitTitles();
  observeReveals();
  observeStage();
  chrome();
  scrubbed();
  doc.dispatchEvent(new CustomEvent('unbound:built'));
})();
