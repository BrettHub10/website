// Artwork filters and viewer. Without JS, every piece shows and each card links to the large image.
(function () {
  var all = Array.prototype.slice.call(document.querySelectorAll('a.art'));
  var cards = all.slice(); // what's visible under the current filter; the viewer steps through these

  // Filters
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filters button'));
  function applyFilter(key) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === key)); });
    cards = [];
    all.forEach(function (c) {
      var on = key === 'all' || (' ' + c.dataset.kind + ' ').indexOf(' ' + key + ' ') > -1;
      c.hidden = !on;
      if (on) cards.push(c);
    });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.dataset.filter); });
  });

  var dlg = document.querySelector('.viewer');
  if (!dlg || !dlg.showModal) return;
  var media = dlg.querySelector('.viewer-media');
  var title = dlg.querySelector('.viewer-title');
  var meta = dlg.querySelector('.viewer-meta');
  var caption = dlg.querySelector('.viewer-caption');
  var links = dlg.querySelector('.viewer-links');
  var current = -1;

  function el(tag, attrs) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function show(i) {
    current = (i + cards.length) % cards.length;
    var d = cards[current].dataset;
    media.textContent = '';
    if (d.video) {
      var v = el('video', { src: d.video, poster: d.full, controls: '', autoplay: '', loop: '', playsinline: '', preload: 'metadata' });
      media.appendChild(v);
    } else {
      media.appendChild(el('img', { src: d.full, width: d.w, height: d.h, alt: d.title }));
    }
    title.textContent = d.title;
    meta.textContent = '';
    [d.date, d.medium, d.size, d.credit].forEach(function (t) {
      if (!t) return;
      meta.appendChild(document.createTextNode(t));
      meta.appendChild(el('br', {}));
    });
    caption.textContent = d.caption || '';
    links.textContent = '';
    if (d.ig) {
      var a = el('a', { href: d.ig, target: '_blank', rel: 'noopener' });
      a.textContent = d.igvideo ? 'Watch on Instagram' : 'View on Instagram';
      links.appendChild(a);
    }
    if (location.hash !== '#' + cards[current].id) history.replaceState(null, '', '#' + cards[current].id);
  }

  function close() {
    media.textContent = '';
    if (dlg.open) dlg.close();
    history.replaceState(null, '', location.pathname);
  }

  all.forEach(function (c) {
    c.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      show(cards.indexOf(c));
      if (!dlg.open) dlg.showModal();
    });
  });

  dlg.querySelector('.viewer-close').addEventListener('click', close);
  dlg.querySelector('.viewer-prev').addEventListener('click', function () { show(current - 1); });
  dlg.querySelector('.viewer-next').addEventListener('click', function () { show(current + 1); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  document.addEventListener('keydown', function (e) {
    if (!dlg.open) return;
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  // Deep link: /artwork/#piece-id opens that piece.
  var start = location.hash.slice(1);
  if (start) {
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].id === start) { show(i); dlg.showModal(); break; }
    }
  }
})();
