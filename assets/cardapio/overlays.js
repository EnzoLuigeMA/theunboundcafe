/*
 * The Unbound House Café — /cardapio · the two overlays:
 *   #index  full list of items + prices (the fast way to order)
 *   #sheet  immersive detail of a dish with a photo
 */
(function () {
  'use strict';

  var doc = document;
  var UB = window.UB;
  if (!UB || !UB.items.length) return;

  var CLOSE_MS = UB.reduce ? 320 : 620;
  var supportsDialog = typeof HTMLDialogElement !== 'undefined' && !!HTMLDialogElement.prototype.showModal;

  function h(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function pair(node, en, pt) {
    node.setAttribute('data-en', en); node.setAttribute('data-pt', pt);
    node.textContent = UB.lang === 'pt' ? pt : en;
    return node;
  }

  function openDialog(dialog) {
    if (dialog.open) return;
    dialog.showModal();
    doc.documentElement.style.overflow = 'hidden';
    void dialog.offsetWidth;                 // let the closed state paint first
    dialog.classList.add('is-open');
  }
  function closeDialog(dialog, after) {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    dialog.classList.remove('is-open');
    setTimeout(function () {
      dialog.classList.remove('is-closing');
      dialog.close();
      if (!doc.querySelector('dialog[open]')) doc.documentElement.style.overflow = '';
      if (after) after();
    }, CLOSE_MS);
  }
  function wire(dialog) {
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close]')) closeDialog(dialog);
    });
  }

  // ---------- index drawer ----------
  var index = doc.getElementById('index');
  var list = doc.getElementById('index-list');
  var chips = doc.getElementById('index-chips');

  if (index && list && chips && supportsDialog) {
    UB.sections.forEach(function (s, i) {
      var chip = h('button', 'chip');
      chip.type = 'button';
      chip.appendChild(h('em', '', s.section.numeral));
      chip.appendChild(pair(h('span'), s.section.nav.en, s.section.nav.pt));
      chips.appendChild(chip);

      var group = h('section', 'index__group');
      group.style.setProperty('--g', i);
      var title = h('h3');
      title.appendChild(h('em', '', s.section.numeral));
      title.appendChild(h('span', '', s.section.title));
      group.appendChild(title);
      var ul = h('ul');
      s.entries.forEach(function (entry) {
        var li = h('li'), b = h('button', 'index__item');
        b.type = 'button';
        b.appendChild(h('b', '', entry.item.name));
        b.appendChild(h('span', '', entry.item.price));
        var d = entry.item.detail;                      // text, or { en, pt } that follows the language toggle
        if (d) b.appendChild(typeof d === 'string' ? h('small', '', d) : pair(h('small'), d.en, d.pt));
        b.addEventListener('click', function () {
          closeDialog(index);
          UB.goTo(entry);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      group.appendChild(ul);
      list.appendChild(group);
      chip.addEventListener('click', function () { list.scrollTop = group.offsetTop - list.offsetTop; });
    });
    wire(index);

    doc.addEventListener('click', function (e) {
      var opener = e.target.closest('#dock, [data-index-open]');
      if (!opener) return;
      openDialog(index);
      var cur = typeof UB.current === 'number' && UB.current >= 0 ? UB.current : 0;
      var g = list.children[cur];
      list.scrollTop = g ? g.offsetTop - list.offsetTop : 0;
    });
  } else {
    var dock = doc.getElementById('dock');
    if (dock) dock.hidden = true;
  }

  // ---------- detail sheet ----------
  var sheet = doc.getElementById('sheet');
  if (!sheet || !supportsDialog) return;

  var photoItems = UB.items.filter(function (e) { return !!e.item.photo; });
  var img = sheet.querySelector('.sheet__img');
  var kicker = sheet.querySelector('.sheet__kicker');
  var name = sheet.querySelector('.sheet__name');
  var detail = sheet.querySelector('.sheet__detail');
  var price = sheet.querySelector('.sheet__price');
  var desc = sheet.querySelector('.sheet__desc');
  var panel = sheet.querySelector('.sheet__panel');
  var active = null;

  function fill(entry) {
    var item = entry.item, l = UB.lang;
    active = entry;
    img.src = '/assets/menu/' + item.photo + '-1280.webp';
    img.alt = item.alt ? item.alt[l] : '';
    img.style.objectPosition = item.focus || '50% 50%';
    kicker.textContent = entry.section.numeral + ' · ' + entry.section.title;
    name.textContent = item.name;
    detail.textContent = item.detail ? (typeof item.detail === 'string' ? item.detail : item.detail[l]) : '';
    price.textContent = item.price;
    desc.textContent = item[l];
    panel.scrollTop = 0;
  }

  function step(dir) {
    if (!active) return;
    var i = photoItems.indexOf(active);
    var next = photoItems[(i + dir + photoItems.length) % photoItems.length];
    sheet.classList.add('is-swapping', 'is-stepped');
    setTimeout(function () {
      fill(next);
      sheet.classList.remove('is-swapping');
    }, 220);
  }

  wire(sheet);
  sheet.addEventListener('click', function (e) {
    var s = e.target.closest('[data-step]');
    if (s) step(parseInt(s.getAttribute('data-step'), 10));
  });
  sheet.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  doc.addEventListener('unbound:lang', function () { if (active && sheet.open) fill(active); });

  doc.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (!opener) return;
    var entry = UB.items[parseInt(opener.getAttribute('data-open'), 10)];
    if (!entry) return;
    sheet.classList.remove('is-stepped');
    fill(entry);
    openDialog(sheet);
  });
})();
