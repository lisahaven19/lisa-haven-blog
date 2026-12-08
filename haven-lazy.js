/* Lazy videos for lisahaven.co
   A card video is written as <video data-lsrc="..."> instead of src. It only downloads
   when it comes near the screen, and pauses when it scrolls far away, so pages open fast.
   Works for videos added later by page scripts too. */
(function(){
  if (window.__lhLazy) return; window.__lhLazy = true;
  var seen = new WeakSet();
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute('src') && v.dataset.lsrc) { v.preload = 'auto'; v.src = v.dataset.lsrc; }
        v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function(){});
      } else if (v.getAttribute('src') && !v.paused) {
        v.pause();
      }
    });
  }, { rootMargin: '300px 0px' }) : null;
  function watch(v){
    if (seen.has(v)) return; seen.add(v);
    if (!io) { v.src = v.dataset.lsrc; return; }
    v.preload = 'none';
    io.observe(v);
  }
  function scan(root){ (root.querySelectorAll ? root.querySelectorAll('video[data-lsrc]') : []).forEach(watch); }
  scan(document);
  new MutationObserver(function(ms){
    ms.forEach(function(m){ m.addedNodes.forEach(function(n){
      if (n.nodeType !== 1) return;
      if (n.matches && n.matches('video[data-lsrc]')) watch(n); else scan(n);
    }); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
