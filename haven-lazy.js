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
    'run-your-business-on-vacation-with-ai': 'd6bf9722-2e3f-4374-83d3-ed4a985431ad',
    'run-your-business-on-vacation-with-ai-card-top': '8742cd6a-1c86-4264-8a9d-9ae5984ef5a8',
    'how-to-build-mental-toughness-as-a-woman-v2': '1f047386-371a-4553-ba9d-59005489c987',
    'how-to-stop-chatgpt-from-agreeing-with-you-centered': '6e68e910-9079-40de-8da2-bc894d4a27a2',
    'how-you-do-one-thing-is-how-you-do-everything-centered': '4f41d3f9-589e-40f5-b938-25b6a203a295',
    'use-chatgpt-to-rate-your-face': '4960fe00-14a6-4cb8-9f69-04ac0b72a5e8',
    'grok-bot-vs-my-own-ai-bot-card-top': '1330017c-95cf-41fb-81bb-0e6e078ff7cf',
    'how-to-stop-chatgpt-from-agreeing-with-you-centered-card-hd': '688f2c9f-821d-4bae-b7d8-229d7ac946b6',
    'how-you-do-one-thing-is-how-you-do-everything-centered-card-hd': 'c3ef6a22-f547-4ef0-9838-ff2f8e1eb4c7',
    'use-chatgpt-to-rate-your-face-card-top': '2639ccfe-a804-4b83-be23-e137a55b7957',
    'how-to-keep-going-when-you-want-to-quit-card-top': 'b56931cc-cc71-470b-96ad-5c18e4019f01',
    'how-to-keep-going-when-you-want-to-quit': '4a60961c-c806-45c7-bda1-cf854fd3becf',
    'grok-bot-vs-my-own-ai-bot-card-hq': '72ab4061-58e8-432d-afc5-e0d91f9d947c',
    'grok-bot-vs-my-own-ai-bot-hq': '4c855993-8009-4b1e-a5ef-82fbaff779c8',
    'how-to-build-mental-toughness-as-a-woman-card-hq': '88bf2ee9-ccf8-48c8-b30f-fd25b595ff31',
    'how-to-build-mental-toughness-as-a-woman-hq': 'bf8f4bf8-e930-4b16-bd02-f0f135a025c8',
    'how-to-build-mental-toughness-as-a-woman-card-top': '9a0b4d24-845f-49ee-84bb-5d82226e5b71',
    'grok-bot-vs-my-own-ai-bot': '4b435294-5c7c-4752-abf8-a9430d7600bf',
    'summarize-youtube-videos-with-gemini-ask-demo': '25a23c6a-24f1-4d86-8cfa-3e1a8ed9f1bf',
    'how-to-plan-a-trip-with-ai-booking-blowouts': '36a7a3d8-d191-4482-88ea-5f49d68eadfe',
    'how-to-plan-a-trip-with-ai-screen-recording': '90f53609-778d-4a18-9594-ab09e5fd69d1',
    'how-to-plan-a-trip-with-ai-card-top': 'f3f5541e-523e-4a1d-80c6-1090105a3dc3',
    'how-to-plan-a-trip-with-ai': '9e6b9685-ca71-438f-9fed-9b79fbb7cc57',
    'how-to-make-an-ai-avatar-of-yourself-before': '872281dc-33c1-46d9-a818-480945c9b846',
    'how-to-make-an-ai-avatar-of-yourself-after': '6fd14e83-f917-4477-a99f-9dccf9366e32',
    'facelift-in-turkey-review-before-and-after': 'f526e40a-df4d-4e26-bf00-28758323ff6c',
    'claude-chrome-extension-resort-tour': '9fa06fd4-e28e-4ca6-b32f-97e1a0c24e3f',
    'claude-chrome-extension-expedia-demo': 'b5a2f64a-77b1-4f5f-926f-2629e13de978',
    'ai-agent-that-drafts-email-replies-screen-recording': 'c8572ed5-e11e-47f6-8e59-f1948424b67b',
    'ai-agent-that-drafts-email-replies-card-hd': 'b549b601-51b9-4827-aa10-b02acf8ae3c0',
    'ai-agent-that-drafts-email-replies': '16632dd8-3853-48e7-ab08-7a183519ca37',
    'how-to-make-a-claude-widget-card-hd': '6262a54a-cc77-4dae-87c6-c6f3f44bb613',
    'how-to-make-a-claude-widget': 'd1b604f0-e21d-450c-84cf-5b05d9ad492b',
    'how-to-use-ai-as-a-mom-card-top': 'fa44be2d-b492-4382-815e-2549ad2795fd',
    'how-to-use-ai-as-a-mom': '2a803565-ea1f-4034-9124-16b0946963ed',
    'summarize-youtube-videos-with-gemini-workflow': '8f14bab5-9095-4804-b407-c2a4d150066f',
    'how-to-build-a-ceo-dashboard': '0c6278a2-cd0e-45e8-a926-b721165af910',
    'how-to-build-a-ceo-dashboard-card-top': '146b02d6-87de-4251-919b-1f2687f9a74e',
    'how-to-get-1-percent-better-every-day': 'fd913455-ee6b-47d1-a4c1-a2a408c42032',
    'how-to-get-1-percent-better-every-day-card-top': 'aa32f617-6ac0-4037-b004-2bc05a41c137',
    'new-york-at-christmas-with-teens': '476becf5-22d9-4f72-abdc-6ddcc1c15791',
    'new-york-at-christmas-with-teens-card-top': '59589dd4-0a16-41c8-8686-774d40eef4ac',
    'new-york-at-christmas-with-teens-spot-skillet': '7863bfa3-6cdd-4d5d-9bdf-26a0178b87ff'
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
        if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); }
        if (!v.getAttribute('src') && v.dataset.lsrc) enqueue(v);
        else { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
      } else if (v.getAttribute('src') && !v.paused) {
        v.pause();
      }
    });
  }, { rootMargin: '300px 0px' }) : null;
  function watch(v){
    if (seen.has(v)) return; seen.add(v);
    if (!io) { if (v.dataset.poster) v.poster = v.dataset.poster; setSrc(v); return; }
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
