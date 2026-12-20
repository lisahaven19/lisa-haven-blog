/* Lazy videos for lisahaven.co
   A card video is written as <video data-lsrc="..."> instead of src. It only downloads
   when it comes near the screen, and pauses when it scrolls far away, so pages open fast.
   Works for videos added later by page scripts too. */
(function(){
  if (window.__lhLazy) return; window.__lhLazy = true;
  var seen = new WeakSet();
  /* Videos served from Bunny Stream (fast video network). If Bunny ever fails,
     the video falls back to the copy on lisahaven.co automatically. */
  var BUNNY = 'https://vz-53ab6b5d-ca8.b-cdn.net/';
  var MAP = {
    'how-to-build-mental-toughness-as-a-woman-v2': '1f047386-371a-4553-ba9d-59005489c987',
    'how-to-stop-chatgpt-from-agreeing-with-you-centered': '6e68e910-9079-40de-8da2-bc894d4a27a2',
    'how-you-do-one-thing-is-how-you-do-everything-centered': '4f41d3f9-589e-40f5-b938-25b6a203a295',
    'use-chatgpt-to-rate-your-face': '4960fe00-14a6-4cb8-9f69-04ac0b72a5e8',
    'grok-bot-vs-my-own-ai-bot-card-top': '1330017c-95cf-41fb-81bb-0e6e078ff7cf',
    'how-to-stop-chatgpt-from-agreeing-with-you-centered-card-hd': '688f2c9f-821d-4bae-b7d8-229d7ac946b6',
    'how-you-do-one-thing-is-how-you-do-everything-centered-card-hd': 'c3ef6a22-f547-4ef0-9838-ff2f8e1eb4c7',
    'use-chatgpt-to-rate-your-face-card-top': '2639ccfe-a804-4b83-be23-e137a55b7957'
  };
  function fast(url){
    var m = String(url).match(/\/images\/uploads\/([a-z0-9-]+)\.mp4(#.*)?$/);
    return (m && MAP[m[1]]) ? BUNNY + MAP[m[1]] + '/original' + (m[2] || '') : url;
  }
  function setSrc(v){
    var orig = v.dataset.lsrc, f = fast(orig);
    if (f !== orig) v.addEventListener('error', function once(){ v.removeEventListener('error', once); v.src = orig; if (v.autoplay || v.dataset.auto) v.play().catch(function(){}); });
    v.preload = 'auto'; if (!(v.closest && v.closest('.post-video'))) v.muted = true; v.src = f;
  }

  /* Load at most 2 videos at a time, so the page and the first video show fast
     instead of every card video downloading at once. */
  var queue = [], active = 0, MAXV = 2;
  function enqueue(v){ if (v.__q) return; v.__q = 1; queue.push(v); pump(); }
  function pump(){
    while (active < MAXV && queue.length) {
      var v = queue.shift(); active++;
      (function(v){
        var done = false;
        function fin(){ if (done) return; done = true; active--; clearTimeout(t); pump(); }
        var t = setTimeout(fin, 6000);
        v.addEventListener('canplay', fin, { once: true });
        v.addEventListener('loadeddata', fin, { once: true });
        setSrc(v);
        var p = v.play(); if (p && p.catch) p.catch(function(){});
        v.addEventListener('error', function(){ setTimeout(function(){ if (v.readyState < 2) fin(); }, 4000); });
      })(v);
    }
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute('src') && v.dataset.lsrc) enqueue(v);
        else { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
      } else if (v.getAttribute('src') && !v.paused) {
        v.pause();
      }
    });
  }, { rootMargin: '300px 0px' }) : null;
  function watch(v){
    if (seen.has(v)) return; seen.add(v);
    if (!io) { setSrc(v); return; }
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
