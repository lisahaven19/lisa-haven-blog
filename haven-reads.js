/* Shows how many people read each post, next to its read time, on every post card. */
(function () {
  var counts = null;
  var fmt = function (n) { return Number(n).toLocaleString('en-US'); };
  function slugOf(a) {
    var m = (a.getAttribute('href') || '').match(/\/blog\/([a-z0-9-]+)\/?/) || (a.getAttribute('href') || '').match(/[?&]slug=([a-z0-9-]+)/);
    return m ? m[1] : null;
  }
  function fill() {
    if (!counts) return;
    document.querySelectorAll('a[href*="/blog/"], a[href*="slug="]').forEach(function (a) {
      if (a.querySelector('.hv-reads')) return;
      var slug = slugOf(a); if (!slug || !(slug in counts) || !counts[slug]) return;
      var walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, null), t, el = null;
      while ((t = walker.nextNode())) { if (/\d+\s*min read/i.test(t.nodeValue)) { el = t.parentNode; break; } }
      if (!el) return;
      var s = document.createElement('span');
      s.className = 'hv-reads';
      s.textContent = ' · 👁 ' + fmt(counts[slug]) + ' reads';
      s.style.whiteSpace = 'nowrap';
      // keep an arrow at the end if the read time ends with one
      var tn = null; el.childNodes.forEach(function (c) { if (c.nodeType === 3 && /min read/i.test(c.nodeValue)) tn = c; });
      if (tn && /→\s*$/.test(tn.nodeValue)) { tn.nodeValue = tn.nodeValue.replace(/\s*→\s*$/, ''); s.textContent += ' →'; }
      if (tn) tn.parentNode.insertBefore(s, tn.nextSibling); else el.appendChild(s);
    });
  }
  fetch('/api/views?all=1').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.counts) return;
    counts = d.counts; fill();
    var pending = false;
    new MutationObserver(function () { if (pending) return; pending = true; setTimeout(function () { pending = false; fill(); }, 150); })
      .observe(document.body, { childList: true, subtree: true });
  }).catch(function () {});
})();
