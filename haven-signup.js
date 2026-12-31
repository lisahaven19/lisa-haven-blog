/*
 * lisahaven.co shared sign up (Join The Haven)
 * ------------------------------------------------------------
 * 1 file for every page. Add this line before </body> on any page:
 *   <script src="/haven-signup.js"></script>
 * Post pages add data-auto-popup to that script tag for the 60 second pop-up.
 *
 * What it does:
 *  - Every "Join the Inner Circle", "Join The Haven" and "Subscribe Free"
 *    button or link opens the branded sign up pop-up right where the reader is.
 *    (Any link to #newsletter or #post-signup, or anything with data-open-signup.)
 *  - Any element with data-haven-signup gets the Beehiiv form placed inside it.
 *  - Post pages: pop-up opens on its own after 60 seconds of reading,
 *    only once per visit, and never again after someone signs up.
 */
(function () {
  'use strict';
  if (window.__havenSignup) return;
  window.__havenSignup = true;

  var FORM_ID = '422f6a2e-d4cd-4500-a21b-b5883beb30c2';
  var LOADER = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
  var DELAY = 60000;              // 60 seconds of reading
  var SEEN = 'havenPopSeenVisit'; // sessionStorage: shown once per visit
  var JOINED = 'havenSubscribed'; // localStorage: signed up, never auto show again
  var me = document.currentScript;
  var AUTO = !!(me && me.hasAttribute('data-auto-popup'));

  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ── Styles (brand: cream #F2EDE6, ink #0A0A0A, dusty rose #C47E8A, Playfair Display + Inter) ──
  var css = ''
    + '.hs-pop{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,4,5,0.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;visibility:hidden;transition:opacity .35s ease,visibility 0s linear .35s;}'
    + '.hs-card::-webkit-scrollbar{display:none;}'
    + '.hs-pop.open{opacity:1;visibility:visible;transition:opacity .35s ease;}'
    + '.hs-card{position:relative;box-sizing:border-box;width:100%;max-width:520px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow-x:hidden;overflow-y:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;border-radius:24px;padding:54px 34px 26px;text-align:center;font-family:"Inter",system-ui,sans-serif;color:#fff;isolation:isolate;'
    + 'background:radial-gradient(120% 70% at 85% 110%,rgba(232,180,184,0.55) 0%,rgba(183,110,121,0.35) 30%,rgba(183,110,121,0) 62%),linear-gradient(160deg,#050505 0%,#0d0809 38%,#2a1219 66%,#6e3a45 86%,#b76e79 100%);'
    + 'box-shadow:0 40px 90px rgba(0,0,0,0.55),0 0 0 1px rgba(232,180,184,0.22),inset 0 1px 0 rgba(255,255,255,0.08);transform:translateY(28px) scale(.97);transition:transform .55s cubic-bezier(0.22,1,0.36,1);}'
    + '.hs-pop.open .hs-card{transform:none;}'
    + '.hs-card::before{content:"";position:absolute;inset:0;border-radius:24px;padding:1px;background:linear-gradient(135deg,rgba(255,255,255,0.18),rgba(232,180,184,0) 35%,rgba(232,180,184,0) 60%,rgba(240,196,200,0.85));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;z-index:-1;}'
    + '.hs-card::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(105deg,rgba(255,255,255,0) 35%,rgba(255,235,238,0.11) 50%,rgba(255,255,255,0) 65%) no-repeat;background-size:250% 100%;background-position:120% 0;pointer-events:none;z-index:-1;}'
    + '.hs-pop.open .hs-card::after{animation:hsSheen 2.6s cubic-bezier(.2,.8,.2,1) .35s 1 both;}'
    + '@keyframes hsSheen{from{background-position:120% 0}to{background-position:-20% 0}}'
    + '.hs-star{display:block;width:22px;height:22px;margin:0 auto 14px;color:#e8b4b8;filter:drop-shadow(0 0 10px rgba(232,180,184,0.7));animation:hsTwinkle 3.2s ease-in-out infinite;}'
    + '@keyframes hsTwinkle{0%,100%{transform:scale(1) rotate(0);opacity:.9}50%{transform:scale(1.18) rotate(45deg);opacity:1}}'
    + '.hs-close{position:absolute;top:14px;right:14px;width:42px;height:42px;border:1px solid rgba(255,255,255,0.16);border-radius:50%;background:rgba(255,255,255,0.06);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;font-size:15px;line-height:40px;cursor:pointer;padding:0;transition:background .3s,transform .3s,border-color .3s;}'
    + '.hs-close:hover,.hs-close:focus-visible{background:rgba(232,180,184,0.22);border-color:rgba(232,180,184,0.6);transform:rotate(90deg);outline:none;}'
    + '.hs-eyebrow{display:flex;align-items:center;justify-content:center;gap:12px;font:600 10.5px/1.4 "Inter",sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#e8b4b8;margin:0 0 16px;}'
    + '.hs-eyebrow::before,.hs-eyebrow::after{content:"";width:34px;height:1px;background:linear-gradient(90deg,rgba(232,180,184,0),#e8b4b8);}'
    + '.hs-eyebrow::after{transform:scaleX(-1);}'
    + '.hs-card h3{font-family:"Playfair Display",Georgia,serif;font-size:36px;font-weight:800;line-height:1.08;letter-spacing:-.01em;margin:0 0 14px;color:#fff;}'
    + '.hs-card h3 em{display:inline-block;font-style:italic;font-weight:600;background:linear-gradient(100deg,#f4d3d6 0%,#e8b4b8 35%,#b76e79 70%,#f0c7cb 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:4px;}'
    + '.hs-card p{font-size:15px;line-height:1.65;color:rgba(255,255,255,0.74);margin:0 auto 22px;max-width:380px;}'
    + '.hs-perks{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:0 0 24px;padding:0;list-style:none;}'
    + '.hs-perks li{font:600 10px/1 "Inter",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#f4d3d6;padding:9px 12px;border:1px solid rgba(232,180,184,0.35);border-radius:100px;background:rgba(255,255,255,0.04);}'
    + '.hs-form{min-height:56px;width:100%;box-sizing:border-box;}'
    + '.hs-form iframe{max-width:100% !important;}'
    + '.hs-note{font-size:10.5px !important;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,0.5) !important;margin:16px 0 0 !important;}'
    + '.hs-thanks{font:600 14px/1.5 "Inter",sans-serif !important;color:#8A4A57 !important;margin:10px 0 0 !important;}'
    + '.hs-card .hs-thanks{color:#f4d3d6 !important;}'
    + '.hs-band .hs-thanks,.hs-mini .hs-thanks,.post-signup .hs-thanks{color:#e8c4cb !important;}'
    + '.hs-later{margin-top:6px;min-height:44px;background:none;border:0;font:500 12.5px "Inter",sans-serif;letter-spacing:.04em;color:rgba(255,255,255,0.55);text-decoration:underline;text-underline-offset:4px;cursor:pointer;transition:color .3s;}'
    + '.hs-later:hover{color:#f4d3d6;}'
    + '@media (max-width:480px){.hs-card{padding:52px 18px 20px;border-radius:20px;}.hs-card::before{border-radius:20px;}.hs-card h3{font-size:29px;}.hs-perks li{font-size:9.5px;padding:8px 10px;}}'
    + '@media (prefers-reduced-motion:reduce){.hs-star,.hs-pop.open .hs-card::after{animation:none;}}'
    + 'html.hs-lock,html.hs-lock body{overflow:hidden !important;}'
    /* Homepage box right under the hero */
    + '.hs-band{background:#0A0A0A;border-left:4px solid #C47E8A;padding:30px 64px;display:flex;align-items:center;justify-content:space-between;gap:32px;flex-wrap:wrap;box-sizing:border-box;}'
    + '.hs-band-text{flex:1 1 320px;min-width:0;}'
    + '.hs-band .hs-eyebrow{color:#e8c4cb;margin-bottom:6px;}'
    + '.hs-band h2{font-family:"Playfair Display",Georgia,serif;font-size:26px;font-weight:700;line-height:1.25;color:#fff;margin:0 0 6px;}'
    + '.hs-band h2 em{color:#C47E8A;font-style:italic;}'
    + '.hs-band p{font-size:14px;line-height:1.6;color:rgba(255,255,255,0.72);margin:0;}'
    + '.hs-band-form{flex:1 1 360px;max-width:520px;min-width:0;min-height:60px;}'
    + '.hs-band .hs-band-note{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin:8px 0 0;}'
    + '@media (max-width:768px){.hs-band{padding:26px 24px;gap:16px;}.hs-band h2{font-size:22px;}.hs-band-form{flex-basis:100%;}}'
    /* Small box halfway through a post */
    + '.hs-mini{margin:36px 0;padding:24px 22px 18px;background:#0A0A0A;border-left:4px solid #C47E8A;text-align:center;box-sizing:border-box;}'
    + '.hs-mini .hs-eyebrow{color:#e8c4cb;margin-bottom:6px;}'
    + '.hs-mini h3{font-family:"Playfair Display",Georgia,serif;font-size:20px;font-weight:700;line-height:1.3;color:#fff;margin:0 0 14px;}'
    + '.hs-mini-form{max-width:480px;margin:0 auto;min-height:60px;}'
    + '@media (max-width:480px){.hs-mini{padding:22px 16px 16px;}}'
    + '.hs-free{display:flex;gap:22px;align-items:center;text-align:left;}'
    + '.hs-free img{width:132px;flex:none;border-radius:6px;box-shadow:0 14px 30px rgba(0,0,0,.45);transform:rotate(-3deg);}'
    + '.hs-free .hs-ft{flex:1;min-width:0;}'
    + '.hs-free h3{font-family:"Playfair Display",Georgia,serif;font-size:23px;line-height:1.2;color:#fff;margin:0 0 6px;}'
    + '.hs-free h3 em{color:#E8C4CB;font-style:italic;font-weight:400;}'
    + '.hs-free p{font-size:13.5px;line-height:1.55;color:rgba(255,255,255,.72);margin:0 0 12px;}'
    + '.hs-dl{display:none;align-items:center;gap:10px;background:linear-gradient(135deg,#E1A9B4,#C47E8A 55%,#8A4A57);color:#0A0A0A !important;text-decoration:none;font:700 12px/1 "Inter",sans-serif;letter-spacing:.16em;text-transform:uppercase;padding:15px 20px;border-radius:2px;margin-top:6px;}'
    + '.hs-free.got .hs-dl{display:inline-flex;}'
    + '.hs-pop.got .hs-dl{display:inline-flex;font-size:15px;letter-spacing:.03em;padding:18px 16px;white-space:nowrap;}'
    + '.hs-pop.got .hs-form,.hs-pop.got .hs-later{display:none;}'
    + '.hs-free.got .hs-mini-form,.hs-free.got .hs-fnote{display:none;}'
    + '@media (max-width:560px){.hs-free{flex-direction:column;text-align:center;}.hs-free img{width:120px;}}';
  var st = document.createElement('style');
  st.id = 'haven-signup-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  // ── Where did this reader come from? (so Beehiiv credits Pinterest, ads, etc.) ──
  // Keeps the first tracking tags of the visit, so a reader who lands from a Pin,
  // reads 2 more posts and then signs up is still credited to Pinterest.
  var UTM = 'havenUtm';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  (function captureSource() {
    if (ss(UTM)) return;
    var q = new URLSearchParams(location.search), found = [];
    UTM_KEYS.forEach(function (k) { var v = q.get(k); if (v) found.push(k + '=' + encodeURIComponent(v.slice(0, 100))); });
    if (!found.length) {
      // no tags: still credit Pinterest when the reader clicked over from a Pin
      var ref = '';
      try { ref = new URL(document.referrer).hostname; } catch (e) {}
      if (/(^|\.)pinterest\.[a-z.]+$|(^|\.)pin\.it$/i.test(ref)) found = ['utm_source=pinterest', 'utm_medium=organic'];
    }
    ss(UTM, found.length ? found.join('&') : 'none');
  })();
  function utmQuery() { var v = ss(UTM); return v && v !== 'none' ? v : ''; }

  // Beehiiv's own helper that hands tracking tags to its forms
  if (!document.querySelector('script[src*="subscribe-forms.beehiiv.com/attribution.js"]')) {
    var at = document.createElement('script');
    at.async = true;
    at.src = 'https://subscribe-forms.beehiiv.com/attribution.js';
    (document.head || document.documentElement).appendChild(at);
  }

  // ── Put the Beehiiv form inside a box ──
  // Beehiiv's own form page, placed directly (used by the pop-up, and as a backup everywhere)
  var directFrames = [];
  function direct(host) {
    if (host.querySelector('iframe.hs-direct')) return;
    var f = document.createElement('iframe');
    f.className = 'hs-direct';
    var tags = utmQuery();
    f.src = 'https://subscribe-forms.beehiiv.com/v3/forms/' + FORM_ID + (tags ? '?' + tags : '');
    f.title = 'Join The Haven sign up form';
    f.setAttribute('frameborder', '0');
    f.setAttribute('scrolling', 'no');
    f.style.cssText = 'display:block;width:100%;height:' + (window.innerWidth < 420 ? 104 : 56) + 'px;border:0;background:transparent;';
    host.appendChild(f);
    directFrames.push(f);
  }
  function hasForm(host) {
    var f = host.querySelector('iframe');
    return !!(f && f.getBoundingClientRect().height > 10);
  }
  function mount(host, directOnly) {
    if (!host || host.getAttribute('data-hs-mounted')) return;
    host.setAttribute('data-hs-mounted', '1');
    // with tracking tags, use the direct form so the tags always reach Beehiiv
    if (directOnly || utmQuery()) { direct(host); return; }
    var s = document.createElement('script');
    s.async = true;
    s.src = LOADER;
    s.setAttribute('data-beehiiv-form', FORM_ID);
    host.appendChild(s);
    // Backup: if Beehiiv's script has not shown the form after 4 seconds, place the form page directly
    setTimeout(function () { if (!hasForm(host)) direct(host); }, 4000);
    // never show 2 forms: if Beehiiv's script finishes late, remove the backup
    setTimeout(function () {
      var d = host.querySelector('iframe.hs-direct'), others = [].filter.call(host.querySelectorAll('iframe'), function (f) { return f !== d && f.getBoundingClientRect().height > 10; });
      if (d && others.length) d.parentNode.removeChild(d);
    }, 9000);
  }

  // Inline boxes load when the reader gets near them (keeps pages fast)
  function mountInline() {
    var hosts = document.querySelectorAll('[data-haven-signup]:not([data-hs-mounted])');
    if (!hosts.length) return;
    if (!('IntersectionObserver' in window)) { hosts.forEach(mount); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } });
    }, { rootMargin: '600px 0px' });
    hosts.forEach(function (h) { io.observe(h); });
  }
  window.havenMountSignups = function () {
    mountInline();
    // free download box: show the download button once the reader has joined
    var boxes = document.querySelectorAll('.hs-free');
    if (ls(JOINED)) boxes.forEach(function (b) { b.classList.add('got'); });
  };
  window.addEventListener('haven:subscribed', function () {
    document.querySelectorAll('.hs-free').forEach(function (b) { b.classList.add('got'); });
    if (pop) pop.classList.add('got');   // the pop-up hands over the free prompts too
  });

  // ── The pop-up ──
  var pop, lastFocus;
  function build() {
    if (pop) return pop;
    pop = document.createElement('div');
    pop.className = 'hs-pop';
    pop.id = 'havenPop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', 'havenPopTitle');
    pop.setAttribute('aria-hidden', 'true');
    pop.innerHTML = ''
      + '<div class="hs-card">'
      + '<button type="button" class="hs-close" aria-label="Close">&#10005;</button>'
      + '<svg class="hs-star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z"/></svg>'
      + '<span class="hs-eyebrow">Free when you join</span>'
      + '<h3 id="havenPopTitle">30 AI prompts to <em>run your business smarter.</em></h3>'
      + '<p>The exact prompts I use to run 3 businesses with AI. Join The Haven, my free weekly letter, and they\'re yours right away.</p>'
      + '<ul class="hs-perks"><li>30 prompts</li><li>Free PDF</li><li>Weekly letter</li></ul>'
      + '<div class="hs-form" id="havenPopForm"></div>'
      + '<a class="hs-dl" href="/downloads/free/30-AI-Prompts-Lisa-Haven.pdf?v=2" download>Download your 30 prompts ↓</a>'
      + '<p class="hs-note">Free · No spam · Unsubscribe anytime</p>'
      + '<button type="button" class="hs-later">Maybe later</button>'
      + '</div>';
    document.body.appendChild(pop);
    if (ls(JOINED)) pop.classList.add('got');
    pop.querySelector('.hs-close').addEventListener('click', close);
    pop.querySelector('.hs-later').addEventListener('click', close);
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    return pop;
  }
  function open() {
    build();
    // close the phone menu if it is open
    var mm = document.getElementById('mobileMenu'), hb = document.getElementById('hamburger');
    if (mm && mm.classList.contains('open')) { mm.classList.remove('open'); if (hb) { hb.classList.remove('open'); hb.setAttribute('aria-expanded', 'false'); } }
    lastFocus = document.activeElement;
    pop.classList.add('open');
    pop.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('hs-lock');
    if (!pop.classList.contains('got')) mount(document.getElementById('havenPopForm'), true);
    ss(SEEN, '1');
    setTimeout(function () { var c = pop.querySelector('.hs-close'); if (c) c.focus(); }, 50);
  }
  function close() {
    if (!pop) return;
    pop.classList.remove('open');
    pop.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('hs-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  window.havenOpenSignup = open;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop && pop.classList.contains('open')) close(); });

  // ── Every sign up button opens the pop-up ──
  var WORDS = /join the inner circle|join the haven|subscribe free/i;
  function isTrigger(el) {
    if (el.hasAttribute('data-open-signup')) return true;
    var href = el.getAttribute('href');
    if (href) {
      var h = href.replace(/^https?:\/\/(www\.)?lisahaven\.co/i, '');
      if (/^\/?#(newsletter|post-signup|join)$/.test(h)) return true;
      return (h === '' || h === '#') && WORDS.test(el.textContent || '');
    }
    return (el.tagName === 'BUTTON') && WORDS.test(el.textContent || '') && !el.closest('form');
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var el = e.target.closest && e.target.closest('a, button, [data-open-signup]');
    if (!el || (pop && pop.contains(el)) || !isTrigger(el)) return;
    e.preventDefault();
    e.stopPropagation();
    open();
  }, true);

  // Someone arriving at lisahaven.co/#newsletter from an old link or email still gets the form
  function hashOpen() {
    if (location.hash === '#newsletter' || location.hash === '#post-signup' || location.hash === '#join') {
      open();
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
  }

  // ── Know when someone signs up (Beehiiv tells the page) ──
  window.addEventListener('message', function (e) {
    if (!/beehiiv\.com$/i.test((e.origin || '').replace(/^https?:\/\//, '').split(':')[0])) return;
    var d = e.data, t = '';
    try { t = typeof d === 'string' ? d : JSON.stringify(d); } catch (x) {}
    var frame = null;
    directFrames.forEach(function (f) { if (f.contentWindow === e.source) frame = f; });
    // size Beehiiv's form page to fit when it reports its height
    if (frame && d && typeof d === 'object') {
      var hgt = d.height || (d.payload && d.payload.height) || (d.data && d.data.height);
      if (typeof hgt === 'number' && hgt > 20 && hgt < 600) frame.style.height = Math.ceil(hgt) + 'px';
    }
    if (/BEEHIIV_SUBSCRIBER_FORM_SUBMITTED|beehiiv:submitted/i.test(t)) {
      ls(JOINED, '1');
      try { window.dispatchEvent(new CustomEvent('haven:subscribed')); } catch (x) {}
      if (frame && !frame.parentNode.querySelector('.hs-thanks')) {
        var ok = document.createElement('p');
        ok.className = 'hs-thanks';
        ok.setAttribute('role', 'status');
        ok.textContent = 'Welcome to The Haven. Your free prompts are ready.';
        frame.parentNode.appendChild(ok);
      }
    }
  });
  if (/[?&](subscribed|joined)=/.test(location.search)) ls(JOINED, '1');

  // ── 60 second pop-up on posts: once per visit, never after signing up ──
  function autoPop() {
    if (!AUTO || ls(JOINED) || ss(SEEN)) return;
    var waited = 0, tick = 1000;
    var t = setInterval(function () {
      if (!document.hidden) waited += tick;   // only counts time the reader is on the page
      if (ls(JOINED) || ss(SEEN)) { clearInterval(t); return; }
      if (waited >= DELAY) {
        clearInterval(t);
        if (pop && pop.classList.contains('open')) return;
        open();
      }
    }, tick);
  }

  function start() { mountInline(); hashOpen(); autoPop(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
