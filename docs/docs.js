/* The documentation's contents: find a topic, show where you are, copy code. */
(function () {
  var toc = document.querySelector('.toc'), find = document.querySelector('.toc-find');
  if (!toc) return;
  if (window.matchMedia('(max-width: 860px)').matches) toc.open = false;
  var tops = [].slice.call(toc.querySelectorAll('nav > ul > li')), none = toc.querySelector('.toc-none');
  // A topic matches by its heading, or by the words under it.
  var text = {};
  var id = null;
  [].forEach.call(document.querySelectorAll('.doc > *'), function (n) {
    if (/^H[23]$/.test(n.tagName)) id = n.id;
    if (id) text[id] = (text[id] || '') + ' ' + n.textContent.toLowerCase();
  });
  function has(a, words) { var t = text[a.getAttribute('href').slice(1)] || ''; return words.every(function (w) { return t.indexOf(w) >= 0; }); }
  find.hidden = false;
  find.addEventListener('input', function () {
    var words = find.value.toLowerCase().split(/\s+/).filter(Boolean), any = false;
    tops.forEach(function (li) {
      var own = has(li.querySelector('a'), words), sub = false;
      [].forEach.call(li.querySelectorAll('li'), function (s) { var ok = has(s.querySelector('a'), words); s.hidden = !ok; sub = sub || ok; });
      li.hidden = !own && !sub; any = any || !li.hidden;
    });
    none.hidden = any;
  });
  find.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    var all = [].slice.call(toc.querySelectorAll('nav a')).filter(function (a) { return a.getClientRects().length && has(a, words); });
    // The one whose heading says it, before one that mentions it.
    var hit = all.filter(function (a) { var t = a.textContent.toLowerCase(); return words.every(function (w) { return t.indexOf(w) >= 0; }); })[0] || all[0];
    if (hit) hit.click();
  });

  var links = [].slice.call(toc.querySelectorAll('nav a')), heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var due = false;
  function where() {
    due = false;
    var at = 0;
    heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 120) at = i; });
    links.forEach(function (a, i) { a.classList.toggle('here', i === at); });
  }
  window.addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(where); } }, { passive: true });
  where();

  // A link to each part, shown when pointed at. Added here, so the page's
  // Markdown version and its headings stay plain.
  [].forEach.call(document.querySelectorAll('.doc h2[id], .doc h3[id], .doc h4[id]'), function (h) {
    var a = document.createElement('a');
    a.className = 'anchor'; a.href = '#' + h.id; a.textContent = '#';
    a.setAttribute('aria-label', 'Link to this part');
    h.append(' ', a);
  });

  [].forEach.call(document.querySelectorAll('.code'), function (box) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Copy';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(box.querySelector('code').textContent).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select and copy'; });
      setTimeout(function () { b.textContent = 'Copy'; }, 1600);
    });
    box.appendChild(b);
  });
})();
