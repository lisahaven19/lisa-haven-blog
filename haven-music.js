/* Site music for lisahaven.co
   Song: "Midnight Whisper Lounge" by CocosMusic (Pixabay license). Picked by Lisa Dec 13, 2026.
   - On by default on every page. Browsers do not allow sound until the visitor's
     first tap, click or key, so we try right away and otherwise start at that first touch.
   - The song keeps its place from page to page.
   - The sound button turns it off (remembered on every page) or back on.
   - It pauses while a video with sound plays, then comes back. */
(function(){
  if(window.__lhMusic) return; window.__lhMusic = true;
  var SRC = '/audio/lisahaven-site-music-v2.mp3', VOL = 0.35;
  var a = new Audio(); a.loop = true; a.preload = 'metadata'; a.volume = 0; window.__lhAudio = a;
  /* the song only downloads when it is about to play, so pages open fast */
  function load(){ if (!a.getAttribute('src')) { a.src = SRC; } }
  var off = false, fadeT = null, pausedForVideo = false;
  try { off = localStorage.getItem('lhMusicOff') === '1'; } catch(e){}
  try { var t = parseFloat(sessionStorage.getItem('lhMusicT') || '0'); if (t > 0) a.addEventListener('loadedmetadata', function(){ try{ a.currentTime = t % (a.duration || 1e9); }catch(e){} }, { once:true }); } catch(e){}

  /* button: use the homepage one if it is there, or add a small floating one */
  var btn = document.getElementById('snd'), lab = document.getElementById('sndLabel');
  if (!btn) {
    var css = document.createElement('style');
    css.textContent =
      '.lh-snd{position:fixed;left:22px;bottom:22px;z-index:9990;display:flex;align-items:center;gap:10px;padding:11px 16px 11px 14px;border-radius:100px;border:1px solid rgba(196,126,138,.45);background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(40,30,20,.12);cursor:pointer;font:600 10.5px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#0a0a0a;transition:transform .3s,box-shadow .3s}' +
      '.lh-snd:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(40,30,20,.18)}' +
      '.lh-snd .eq{display:flex;align-items:flex-end;gap:2.5px;height:13px}' +
      '.lh-snd .eq i{display:block;width:2.5px;height:4px;background:#a35f6d;border-radius:1px}' +
      '.lh-snd.nx-on .eq i{animation:lhEq 1s ease-in-out infinite}' +
      '.lh-snd.nx-on .eq i:nth-child(2){animation-delay:.2s}.lh-snd.nx-on .eq i:nth-child(3){animation-delay:.45s}.lh-snd.nx-on .eq i:nth-child(4){animation-delay:.7s}' +
      '@keyframes lhEq{0%,100%{height:4px}50%{height:13px}}' +
      '@media(max-width:640px){.lh-snd{left:14px;bottom:14px;padding:10px}.lh-snd .lbl{display:none}}';
    document.head.appendChild(css);
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'lh-snd'; btn.id = 'snd';
    btn.innerHTML = '<span class="eq"><i></i><i></i><i></i><i></i></span><span class="lbl" id="sndLabel">Sound off</span>';
    (document.body || document.documentElement).appendChild(btn);
    lab = btn.querySelector('#sndLabel');
  }
  /* remove any old click handler on the homepage button */
  var fresh = btn.cloneNode(true); btn.parentNode.replaceChild(fresh, btn); btn = fresh; lab = btn.querySelector('#sndLabel') || lab;

  function ui(on){
    btn.classList.toggle('nx-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
    btn.title = on ? 'Turn music off' : 'Turn music on';
    if (lab) lab.textContent = on ? 'Sound off' : 'Sound on';
  }
  function fadeTo(v, ms, done){
    clearInterval(fadeT); var st = a.volume, t0 = Date.now();
    fadeT = setInterval(function(){ var k = Math.min(1, (Date.now() - t0) / ms); a.volume = st + (v - st) * k; if (k >= 1) { clearInterval(fadeT); if (done) done(); } }, 40);
  }
  function play(){
    load(); var p = a.play();
    if (p && p.then) return p.then(function(){ ui(true); fadeTo(VOL, 2500); });
    ui(true); fadeTo(VOL, 2500); return Promise.resolve();
  }
  var evs = ['pointerdown','touchend','keydown','click'];
  function first(e){
    if (off || pausedForVideo) return;
    if (e && e.target && e.target.closest && e.target.closest('#snd')) return;
    play().then(function(){ evs.forEach(function(n){ document.removeEventListener(n, first, true); }); }).catch(function(){});
  }
  ui(!off);
  /* wait until the page has finished loading before trying */
  function start(){ if (!off) play().catch(function(){ evs.forEach(function(n){ document.addEventListener(n, first, true); }); }); }
  /* try as soon as the page opens, then once more when it finishes loading */
  if (!off) load();
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
  addEventListener('load', function(){ if (a.paused && !off && !pausedForVideo) start(); });
  if (!off) evs.forEach(function(n){ document.addEventListener(n, first, true); });

  btn.addEventListener('click', function(){
    if (off || a.paused) {
      off = false; try{ localStorage.removeItem('lhMusicOff'); }catch(e){}
      play().catch(function(){});
    } else {
      off = true; try{ localStorage.setItem('lhMusicOff','1'); }catch(e){}
      ui(false); fadeTo(0, 900, function(){ a.pause(); });
    }
  });

  /* keep the song's place when moving to another page */
  function save(){ try{ if (!a.paused) sessionStorage.setItem('lhMusicT', String(a.currentTime)); }catch(e){} }
  addEventListener('pagehide', save); setInterval(save, 2000);

  /* quiet the music while a video with sound plays */
  document.addEventListener('play', function(e){
    var m = e.target; if (m === a || !m || m.muted || m.volume === 0) return;
    if (!a.paused) { pausedForVideo = true; fadeTo(0, 500, function(){ a.pause(); }); }
  }, true);
  document.addEventListener('volumechange', function(e){
    var m = e.target; if (m === a || !m || m.paused) return;
    if (!m.muted && m.volume > 0 && !a.paused) { pausedForVideo = true; fadeTo(0, 500, function(){ a.pause(); }); }
    else if (m.muted && pausedForVideo && !off) { pausedForVideo = false; play().catch(function(){}); }
  }, true);
  ['pause','ended'].forEach(function(n){ document.addEventListener(n, function(e){
    if (e.target === a || !pausedForVideo || off) return;
    pausedForVideo = false; play().catch(function(){});
  }, true); });

  document.addEventListener('visibilitychange', function(){
    if (document.hidden) { save(); a.pause(); }
    else if (!off && !pausedForVideo && a.currentTime > 0) a.play().catch(function(){});
  });
})();
