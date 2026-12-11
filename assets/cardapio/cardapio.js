/* The Unbound House Café — QR menu (/cardapio)
 * Renders assets/cardapio/menu-data.js, runs the opening and the scroll effects.
 * Everything here is progressive: the menu is readable with no animation at all.
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  var GSAP_BASE = 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/';
  var GSAP_FILES = [
    ['gsap.min.js', 'sha384-HOvlOYPIs/zjoIkWUGXkVmXsjr8GuZLV+Q+rcPwmJOVZVpvTSXQChiN4t9Euv9Vc'],
    ['ScrollTrigger.min.js', 'sha384-P8VzCVnT9NBUkMrpcIZrJbA7EBjJvh/fJS6PmP+4nLIM284DtsImIv8D0fFjIkeh'],
    ['SplitText.min.js', 'sha384-xb96EMJeax+NLXMC88ZBa1xAeAW+kn+horHh/zFlbMLG2UPWhMJJSlv7fi57hS+Q']
  ];
  var PHOTO_BASE = '/assets/menu/';
  var PHOTO_SIZES = '(min-width: 960px) 408px, (min-width: 660px) 294px, calc(100vw - 48px)';
  var PHOTO_SIZES_WIDE = '(min-width: 960px) 860px, (min-width: 660px) 620px, calc(100vw - 48px)';

  var LANG_KEY = 'ubh-lang';
  var INTRO_KEY = 'ubh-intro-seen';
  var LIBS_TIMEOUT_MS = 2800;
  var FONTS_TIMEOUT_MS = 1800;
  var INTRO_HARD_LIMIT_MS = 8000;
  var IMG_SCALE = 1.12;
  var PARALLAX_PCT = 5;

  var UI = {
    zoom: { en: 'Enlarge photo: ', pt: 'Ampliar foto: ' }
  };

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bindings = [];
  var lang = 'pt';
  var hasScrollFx = false;

  /* ── small helpers ─────────────────────────────────────────── */

  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function readStore(store, key) {
    try { return window[store].getItem(key); } catch (e) { return null; }
  }

  function writeStore(store, key, value) {
    try { window[store].setItem(key, value); } catch (e) { /* private mode: not persisted */ }
  }

  function timeout(ms, value) {
    return new Promise(function (resolve) { setTimeout(function () { resolve(value); }, ms); });
  }

  /** Binds a node (or one of its attributes) to an { en, pt } pair. */
  function bind(node, pair, attr) {
    bindings.push({ node: node, pair: pair, attr: attr || null });
    return node;
  }

  function pick(pair) {
    if (pair == null) return '';
    if (typeof pair === 'string') return pair;
    return pair[lang] || pair.pt || pair.en || '';
  }

  /* ── language ──────────────────────────────────────────────── */

  function detectLang() {
    var saved = readStore('localStorage', LANG_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
    var nav = (navigator.language || navigator.userLanguage || 'pt').toLowerCase();
    return nav.indexOf('pt') === 0 ? 'pt' : 'en';
  }

  function applyLang() {
    root.lang = lang === 'pt' ? 'pt-BR' : 'en';

    bindings.forEach(function (b) {
      var value = typeof b.pair === 'function' ? b.pair() : pick(b.pair);
      if (b.attr) b.node.setAttribute(b.attr, value);
      else b.node.textContent = value;
    });

    doc.querySelectorAll('[data-en][data-pt]').forEach(function (node) {
      node.textContent = node.getAttribute('data-' + lang);
    });
    doc.querySelectorAll('[data-en-label][data-pt-label]').forEach(function (node) {
      node.setAttribute('aria-label', node.getAttribute('data-' + lang + '-label'));
    });
    doc.querySelectorAll('.lang__btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
    });
  }

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    writeStore('localStorage', LANG_KEY, lang);

    var menuRoot = doc.getElementById('menu-root');
    var finish = function () {
      applyLang();
      if (menuRoot) menuRoot.classList.remove('is-switching');
      if (hasScrollFx && window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    if (reducedMotion || !menuRoot) { finish(); return; }
    menuRoot.classList.add('is-switching');
    setTimeout(finish, 190);
  }

  function initLangToggle() {
    doc.querySelectorAll('.lang__btn').forEach(function (btn) {
      btn.addEventListener('click', function () { setLang(btn.getAttribute('data-lang')); });
    });
  }

  /* ── rendering ─────────────────────────────────────────────── */

  function priceNode(price) {
    var node = el('p', 'price');
    var match = /^(R\$)\s*(.+)$/.exec(price || '');
    if (!match) { node.textContent = price || ''; return node; }
    node.appendChild(el('span', 'price__cur', match[1]));
    node.appendChild(doc.createTextNode(match[2]));
    return node;
  }

  function itemText(item, parent) {
    if (item.detail) {
      var detail = el('p', 'item__detail');
      parent.appendChild(typeof item.detail === 'string' ? (detail.textContent = item.detail, detail) : bind(detail, item.detail));
    }
    if (item.en || item.pt) {
      parent.appendChild(bind(el('p', 'item__desc'), { en: item.en, pt: item.pt }));
    }
  }

  function renderRow(item) {
    var row = el('article', 'row');
    var head = el('div', 'item__head');
    head.appendChild(el('h3', 'item__name', item.name));
    var leader = el('span', 'item__leader');
    leader.setAttribute('aria-hidden', 'true');
    head.appendChild(leader);
    head.appendChild(priceNode(item.price));
    row.appendChild(head);
    itemText(item, row);
    return row;
  }

  function sparkle() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.setAttribute('aria-hidden', 'true');
    var path = doc.createElementNS(ns, 'path');
    path.setAttribute('d', 'M6 0c.5 3.4 2.6 5.5 6 6-3.4.5-5.500 2.600-6 6-.5-3.400-2.600-5.500-6-6 3.400-.500 5.500-2.600 6-6z');
    svg.appendChild(path);
    return svg;
  }

  function renderCard(item, eager, canZoom) {
    var card = el('article', 'card' + (item.wide ? ' card--wide' : ''));
    var frame = el('div', 'card__frame');
    var media = el(canZoom ? 'button' : 'div', 'card__media');
    var img = el('img', 'card__img');
    var size = item.size || [720, 900];
    var file = PHOTO_BASE + item.photo;

    img.setAttribute('sizes', item.wide ? PHOTO_SIZES_WIDE : PHOTO_SIZES);
    img.setAttribute('srcset', file + '-720.webp 720w, ' + file + '-1280.webp 1280w');
    img.src = file + '-720.webp';
    img.width = size[0];
    img.height = size[1];
    img.decoding = 'async';
    if (eager) img.setAttribute('fetchpriority', 'high');
    else img.loading = 'lazy';
    if (item.focus) img.style.objectPosition = item.focus;
    bind(img, item.alt || item.name, 'alt');

    if (canZoom) {
      media.type = 'button';
      bind(media, function () { return pick(UI.zoom) + item.name; }, 'aria-label');
      media.addEventListener('click', function () { openLightbox(item, img.alt); });
    }
    media.appendChild(img);
    frame.appendChild(media);

    if (item.tag) {
      var tag = el('span', 'tag');
      tag.appendChild(sparkle());
      tag.appendChild(bind(el('span'), item.tag));
      frame.appendChild(tag);
    }
    card.appendChild(frame);

    var body = el('div', 'card__body');
    var head = el('div', 'item__head');
    head.appendChild(el('h3', 'item__name', item.name));
    head.appendChild(priceNode(item.price));
    body.appendChild(head);
    itemText(item, body);
    card.appendChild(body);
    return card;
  }

  /** Marks a last card that would sit alone in a 2-column grid. */
  function markFeature(grid) {
    var cards = grid.children;
    var cells = 0;
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].classList.contains('card--wide')) cells += cells % 2 === 0 ? 2 : 3;
      else cells += 1;
    }
    var last = cards[cards.length - 1];
    if (last && cells % 2 === 1 && !last.classList.contains('card--wide')) last.classList.add('card--feature');
  }

  function renderSection(section, state) {
    var node = el('section', 'section');
    var titleId = 'sec-' + section.id + '-title';
    node.id = 'sec-' + section.id;
    node.setAttribute('aria-labelledby', titleId);

    var header = el('header', 'section__header');
    var marker = el('div', 'section__marker');
    marker.setAttribute('aria-hidden', 'true');
    marker.appendChild(el('span', 'section__num', section.numeral));
    marker.appendChild(el('span', 'section__line'));
    header.appendChild(marker);
    var title = el('h2', 'section__title', section.title);
    title.id = titleId;
    title.lang = 'en';
    header.appendChild(title);
    if (section.subtitle) {
      var subtitle = el('p', 'section__subtitle', section.subtitle);
      subtitle.lang = 'pt-BR';
      header.appendChild(subtitle);
    }
    node.appendChild(header);

    if (section.subsection) {
      var sub = el('p', 'subsection');
      var subTitle = el('span', 'subsection__title', section.subsection.title);
      subTitle.lang = 'en';
      sub.appendChild(subTitle);
      if (section.subsection.subtitle) {
        var subSub = el('span', 'subsection__subtitle', section.subsection.subtitle);
        subSub.lang = 'pt-BR';
        sub.appendChild(subSub);
      }
      node.appendChild(sub);
    }

    var group = null;
    var groupIsCards = null;
    (section.items || []).forEach(function (item) {
      var isCard = Boolean(item.photo);
      if (!group || isCard !== groupIsCards) {
        if (group && groupIsCards) markFeature(group);
        group = el('div', isCard ? 'cards' : 'rows');
        groupIsCards = isCard;
        node.appendChild(group);
      }
      if (isCard) {
        group.appendChild(renderCard(item, !state.firstPhotoDone, state.canZoom));
        state.firstPhotoDone = true;
      } else {
        group.appendChild(renderRow(item));
      }
    });
    if (group && groupIsCards) markFeature(group);

    if (section.note) node.appendChild(bind(el('p', 'note'), section.note));
    return node;
  }

  function renderChips(menu) {
    var nav = doc.getElementById('chips');
    if (!nav) return;
    menu.forEach(function (section) {
      var chip = el('a', 'chip');
      chip.href = '#sec-' + section.id;
      chip.setAttribute('data-target', 'sec-' + section.id);
      var num = el('span', 'chip__num', section.numeral);
      num.setAttribute('aria-hidden', 'true');
      chip.appendChild(num);
      chip.appendChild(bind(el('span'), section.nav || section.title));
      nav.appendChild(chip);
    });
    nav.hidden = false;
  }

  function renderMenu(menu) {
    var mount = doc.getElementById('menu-root');
    if (!mount) return false;
    var lightbox = doc.getElementById('lightbox');
    var state = {
      firstPhotoDone: false,
      canZoom: Boolean(lightbox && typeof lightbox.showModal === 'function')
    };
    var fragment = doc.createDocumentFragment();
    menu.forEach(function (section) { fragment.appendChild(renderSection(section, state)); });
    mount.textContent = '';
    mount.appendChild(fragment);
    renderChips(menu);
    return true;
  }

  /* ── lightbox ──────────────────────────────────────────────── */

  function openLightbox(item, alt) {
    var dialog = doc.getElementById('lightbox');
    if (!dialog || dialog.open) return;
    var img = dialog.querySelector('.lightbox__img');
    var size = item.size || [720, 900];
    img.width = size[0];
    img.height = size[1];
    img.alt = alt || item.name;
    img.src = PHOTO_BASE + item.photo + '-1280.webp';
    dialog.querySelector('.lightbox__caption').textContent = item.name;
    dialog.showModal();
  }

  function initLightbox() {
    var dialog = doc.getElementById('lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    dialog.addEventListener('click', function () { dialog.close(); });
  }

  /* ── sticky nav ────────────────────────────────────────────── */

  function initNav() {
    var nav = doc.getElementById('chips');
    var topbar = doc.getElementById('topbar');
    if (!nav || !topbar) return;
    var chips = Array.prototype.slice.call(nav.querySelectorAll('.chip'));
    var sections = chips.map(function (chip) { return doc.getElementById(chip.getAttribute('data-target')); });
    var visible = {};
    var lockedUntil = 0;
    var observer = null;

    function setActive(id) {
      chips.forEach(function (chip) {
        var isActive = chip.getAttribute('data-target') === id;
        if (isActive === (chip.getAttribute('aria-current') === 'true')) return;
        if (isActive) {
          chip.setAttribute('aria-current', 'true');
          var left = chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2;
          nav.scrollTo({ left: Math.max(0, left), behavior: reducedMotion ? 'auto' : 'smooth' });
        } else {
          chip.removeAttribute('aria-current');
        }
      });
    }

    function pickActive() {
      if (Date.now() < lockedUntil) return;
      var current = null;
      sections.forEach(function (section) { if (section && visible[section.id]) current = section.id; });
      setActive(current);
    }

    function observe() {
      if (!('IntersectionObserver' in window)) return;
      if (observer) observer.disconnect();
      var top = Math.round(topbar.offsetHeight + 8);
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
        pickActive();
      }, { rootMargin: '-' + top + 'px 0px -55% 0px', threshold: 0 });
      sections.forEach(function (section) { if (section) observer.observe(section); });
    }

    function measure() {
      root.style.setProperty('--header-h', topbar.offsetHeight + 'px');
    }

    chips.forEach(function (chip, index) {
      chip.addEventListener('click', function (event) {
        var section = sections[index];
        if (!section) return;
        event.preventDefault();
        lockedUntil = Date.now() + 1100;
        setActive(section.id);
        section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        setTimeout(pickActive, 1150);
      });
    });

    measure();
    observe();
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { measure(); observe(); }, 200);
    });
  }

  /* ── libraries & fonts ─────────────────────────────────────── */

  function loadScript(file) {
    return new Promise(function (resolve, reject) {
      var script = doc.createElement('script');
      script.src = GSAP_BASE + file[0];
      script.integrity = file[1];
      script.crossOrigin = 'anonymous';
      script.async = false;               // keep execution order: core, then plugins
      script.onload = resolve;
      script.onerror = reject;
      doc.head.appendChild(script);
    });
  }

  function loadLibs() {
    if (reducedMotion) return Promise.resolve(false);
    var loaded = Promise.all(GSAP_FILES.map(loadScript))
      .then(function () { return Boolean(window.gsap && window.ScrollTrigger && window.SplitText); })
      .catch(function () { return false; });
    return Promise.race([loaded, timeout(LIBS_TIMEOUT_MS, false)]);
  }

  function fontsReady() {
    if (!doc.fonts || !doc.fonts.load) return Promise.resolve();
    var wanted = Promise.all([
      doc.fonts.load('700 40px "Playfair Display"'),
      doc.fonts.load('400 14px "Playfair Display"'),
      doc.fonts.load('italic 400 18px "Playfair Display"')
    ]).then(function () { return doc.fonts.ready; }).catch(function () { /* fall back to system serif */ });
    return Promise.race([wanted, timeout(FONTS_TIMEOUT_MS)]);
  }

  /* ── scroll effects ────────────────────────────────────────── */

  function initScrollFx() {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    hasScrollFx = true;

    doc.querySelectorAll('.card').forEach(function (card) {
      var frame = card.querySelector('.card__frame');
      var img = card.querySelector('.card__img');
      var text = card.querySelectorAll('.card__body > *');
      var trigger = { trigger: card, start: 'top 86%', once: true };

      gsap.set(img, { scale: IMG_SCALE });
      gsap.fromTo(frame,
        { clipPath: 'inset(0% 0% 100% 0% round 6px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: 1.25, ease: 'expo.out', scrollTrigger: trigger,
          onComplete: function () { gsap.set(frame, { clearProps: 'clipPath' }); } });
      gsap.from(img, { scale: IMG_SCALE + 0.16, duration: 1.7, ease: 'expo.out', scrollTrigger: trigger });
      gsap.from(text, { y: 18, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, delay: 0.18,
        scrollTrigger: trigger });

      gsap.fromTo(img,
        { yPercent: -PARALLAX_PCT },
        { yPercent: PARALLAX_PCT, ease: 'none', immediateRender: true,
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    doc.querySelectorAll('.section').forEach(function (section) {
      var trigger = { trigger: section, start: 'top 84%', once: true };
      gsap.from(section.querySelector('.section__line'), { scaleX: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: trigger });
      gsap.from(section.querySelectorAll('.section__num, .section__title, .section__subtitle, .subsection'),
        { y: 22, autoAlpha: 0, duration: 0.95, ease: 'power3.out', stagger: 0.08, scrollTrigger: trigger });
    });

    var quiet = doc.querySelectorAll('.row, .note');
    gsap.set(quiet, { autoAlpha: 0, y: 16 });
    ScrollTrigger.batch(quiet, {
      start: 'top 93%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, overwrite: true });
      }
    });

    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* ── opening ───────────────────────────────────────────────── */

  function initIntro(libsReady, onLift) {
    var intro = doc.getElementById('intro');
    var done = false;
    var timeline = null;
    var hardLimit = null;
    var lifted = false;

    /** The page is about to show: the right moment to arm the scroll effects. */
    function lift() {
      if (lifted) return;
      lifted = true;
      onLift();
    }

    function finish() {
      if (done) return;
      done = true;
      lift();
      clearTimeout(hardLimit);
      if (timeline) timeline.kill();
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      doc.removeEventListener('keydown', onKey);
    }

    function revealPage(gsap) {
      gsap.from('.hero > *', { y: 26, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, delay: 0.1,
        clearProps: 'all' });
      gsap.from('.topbar', { autoAlpha: 0, duration: 0.9, ease: 'power2.out', clearProps: 'all' });
    }

    function fadeOut(gsap, duration, delay) {
      lift();
      gsap.to(intro, { autoAlpha: 0, duration: duration, delay: delay || 0, ease: 'power2.inOut', onComplete: finish });
    }

    function plainExit() {
      intro.classList.add('intro--show', 'intro--plain');
      setTimeout(function () { intro.classList.add('intro--out'); }, 1100);
      setTimeout(finish, 1750);
    }

    function skip() {
      if (done) return;
      if (timeline && window.gsap) {
        timeline.kill();
        timeline = null;
        fadeOut(window.gsap, 0.35);
      } else {
        intro.classList.add('intro--out');
        setTimeout(finish, 620);
      }
    }

    function onKey(event) {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') skip();
    }

    function playFull(gsap) {
      var title = intro.querySelector('.lockup__title');
      var split = window.SplitText.create(title, { type: 'chars', mask: 'chars' });
      var the = intro.querySelector('.lockup__the');
      var cafe = intro.querySelector('.lockup__cafe-text');

      gsap.set(intro.querySelectorAll('.lockup__the, .lockup__cafe-text, .lockup__by'), { autoAlpha: 0 });
      gsap.set(intro.querySelectorAll('.lockup__rule'), { scaleX: 0 });
      gsap.set(split.chars, { yPercent: 112 });
      intro.classList.add('intro--show');

      timeline = gsap.timeline({ defaults: { ease: 'expo.out' } });
      timeline
        .fromTo(the, { autoAlpha: 0, letterSpacing: '1.1em' }, { autoAlpha: 1, letterSpacing: '0.545em', duration: 1.1, ease: 'power3.out' }, 0.1)
        .to(split.chars, { yPercent: 0, duration: 0.95, stagger: 0.032 }, 0.22)
        .to(intro.querySelectorAll('.lockup__rule'), { scaleX: 1, duration: 0.9 }, 0.95)
        .fromTo(cafe, { autoAlpha: 0, letterSpacing: '1em' }, { autoAlpha: 1, letterSpacing: '0.615em', duration: 0.9, ease: 'power3.out' }, 0.95)
        .fromTo(intro.querySelector('.lockup__by'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power2.out' }, 1.25)
        .addLabel('lift', 2.0)
        .add(lift, 'lift+=0.28')
        .to(intro.querySelector('.lockup'), { y: -56, autoAlpha: 0, duration: 0.6, ease: 'power3.in' }, 'lift')
        .to(intro, { yPercent: -101, duration: 0.9, ease: 'expo.inOut' }, 'lift+=0.05')
        .add(function () { revealPage(gsap); }, 'lift+=0.28')
        .add(finish);
    }

    if (!intro) { lift(); return; }
    if (reducedMotion) { finish(); return; }

    root.classList.add('intro-managed');
    hardLimit = setTimeout(finish, INTRO_HARD_LIMIT_MS);
    intro.addEventListener('pointerdown', skip);
    intro.addEventListener('wheel', function (event) { event.preventDefault(); }, { passive: false });
    doc.addEventListener('keydown', onKey);

    var seen = readStore('sessionStorage', INTRO_KEY) === '1';
    if (seen) intro.classList.add('intro--show');

    Promise.all([libsReady, fontsReady()]).then(function (results) {
      if (done) return;
      var gsap = results[0] ? window.gsap : null;
      if (!gsap) { plainExit(); return; }
      if (seen) { fadeOut(gsap, 0.45, 0.15); return; }
      writeStore('sessionStorage', INTRO_KEY, '1');
      playFull(gsap);
    }).catch(finish);
  }

  /* ── boot ──────────────────────────────────────────────────── */

  function boot() {
    lang = detectLang();
    var menu = window.UNBOUND_MENU;
    var rendered = false;

    try {
      if (Array.isArray(menu) && menu.length) rendered = renderMenu(menu);
    } catch (error) {
      rendered = false;
    }

    applyLang();
    initLangToggle();

    var libsReady = loadLibs();
    var armScrollFx = function () {
      if (!rendered || reducedMotion) return;
      libsReady.then(function (ok) {
        if (!ok || hasScrollFx) return;
        try { initScrollFx(); } catch (error) { hasScrollFx = false; }
      });
    };
    try {
      initIntro(libsReady, armScrollFx);
    } catch (error) {
      var intro = doc.getElementById('intro');
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      armScrollFx();
    }

    if (!rendered) return;
    initLightbox();
    initNav();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
