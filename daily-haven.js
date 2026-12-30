/* The Daily Haven (Dec 26, 2026). Homepage: "Real life. Uncut." Polaroid row that slides left to right as you scroll. Posts: small sneak peek strip.
   Data: /daily-haven.json  {"days":[{"date":"YYYY-MM-DD","items":[{"time":"7:02 AM","label":"Gym","src":"/images/daily/x.jpg","type":"image|video","poster":"optional.jpg"}]}]}
   Newest day first. Any element with [data-daily-haven] gets the strip. It stays hidden until there is at least 1 day. */
(function(){
  var CSS = '\
.dh{background:#FBF6F2;padding:52px 20px 56px;font-family:Inter,system-ui,sans-serif;color:#0A0A0A}\
.dh-in{max-width:1100px;margin:0 auto}\
.dh-head{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}\
.dh-ey{font-size:15px;letter-spacing:.2em;color:#8A4A57;font-weight:600;margin-bottom:6px;text-transform:uppercase}\
.dh-h{font-family:"Playfair Display",Georgia,serif;font-size:34px;line-height:1.15;margin:0;font-weight:400}\
.dh-h em{color:#C47E8A}\
.dh-sub{font-size:18px;color:#6b5a5d;margin-top:4px}\
.dh-past{margin-left:auto;font-size:17px;color:#8A4A57;font-weight:600;text-decoration:none;border-bottom:1px solid #C47E8A;padding-bottom:2px}\
.dh-row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;scrollbar-width:none}\
.dh-row::-webkit-scrollbar{display:none}\
.dh-card{position:relative;flex:0 0 200px;height:260px;border-radius:18px;overflow:hidden;background:#3a1d24;scroll-snap-align:start;cursor:pointer;border:0;padding:0}\
.dh-card img,.dh-card video{width:100%;height:100%;object-fit:cover;object-position:top;display:block}\
.dh-card:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(0,0,0,.6))}\
.dh-cap{position:absolute;left:14px;right:14px;bottom:12px;z-index:1;color:#fff;font-size:18px;font-weight:600;text-align:left;line-height:1.35}\
.dh-play{position:absolute;top:10px;right:10px;z-index:1;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center}\
.dh-post{margin:44px 0 0;border-radius:22px}\
.dh-lb{position:fixed;inset:0;z-index:9999;background:rgba(10,10,10,.94);display:flex;align-items:center;justify-content:center}\
.dh-lb figure{margin:0;max-width:min(92vw,520px);text-align:center}\
.dh-lb img,.dh-lb video{max-width:100%;max-height:78vh;border-radius:14px;display:block;margin:0 auto}\
.dh-lb figcaption{color:#fff;font-size:19px;margin-top:12px}\
.dh-lb button{position:absolute;background:none;border:0;color:#fff;font-size:34px;cursor:pointer;padding:12px}\
.dh-x{top:10px;right:14px}.dh-prev{left:6px;top:50%;transform:translateY(-50%)}.dh-next{right:6px;top:50%;transform:translateY(-50%)}\
\
/* homepage: compact "Real life. Uncut." row of Polaroids inside the About section */\
.dhh{padding:10px 0 70px;font-family:Inter,system-ui,sans-serif;color:#0A0A0A;overflow:hidden}\
.dhh-in{max-width:1240px;margin:0 auto;padding:0 32px}\
.dhh-top{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;border-top:1px solid #0A0A0A;padding-top:26px}\
.dhh-ey{font-size:12px;letter-spacing:.3em;font-weight:600;color:#8A4A57;text-transform:uppercase}\
.dhh h2{font-family:"Playfair Display",Georgia,serif;font-weight:900;font-size:clamp(40px,5.6vw,78px);line-height:.95;letter-spacing:-.02em;margin:10px 0 0}\
.dhh h2 .lhv{font-weight:400}\
.dhh-r{max-width:420px}\
.dhh-r p{font-size:16px;line-height:1.6;color:#3d3436;margin:0 0 10px}\
.dhh-r a{font-size:12px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:#0A0A0A;text-decoration:none;border-bottom:1px solid #C47E8A;padding-bottom:3px}\
.dhh-nav{display:flex;justify-content:flex-end;align-items:center;gap:12px;margin-top:24px}\
.dhh-nav span{font-size:17px;color:#3d3436;margin-right:4px}\
.dhh-nav button{width:50px;height:50px;border-radius:50%;border:1px solid #0A0A0A;background:#0A0A0A;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:opacity .25s,background .25s}\
.dhh-nav button:hover{background:#8A4A57;border-color:#8A4A57}\
.dhh-nav button:focus-visible{outline:2px solid #C47E8A;outline-offset:3px}\
.dhh-nav button[disabled]{opacity:.25;cursor:default;background:#0A0A0A;border-color:#0A0A0A}\
/* a real sideways scroller: swipe, trackpad, mouse drag or arrows */\
.dhh-row{padding:30px 0 60px;margin-bottom:-34px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;cursor:grab}\
.dhh-row::-webkit-scrollbar{display:none}\
.dhh-row.drag{cursor:grabbing;user-select:none;-webkit-user-select:none}.dhh-row.drag .dhp{pointer-events:none}\
.dhh-track{display:flex;align-items:flex-start;gap:30px;width:max-content;padding:0 32px}\
.dhp{flex:0 0 auto;width:250px;background:#fff;padding:11px 11px 0;border-radius:3px;box-shadow:0 2px 4px rgba(0,0,0,.06),0 16px 36px rgba(40,30,20,.17);cursor:zoom-in;border:0;text-align:left;font:inherit;color:inherit;transform:rotate(var(--r));transition:transform .45s cubic-bezier(.2,1.2,.3,1),box-shadow .4s}\
.dhp:hover{transform:rotate(0) scale(1.05);box-shadow:0 4px 8px rgba(0,0,0,.08),0 28px 60px rgba(40,30,20,.26)}\
.dhp-dl{display:flex;justify-content:space-between;align-items:center;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;padding:2px 2px 8px;white-space:nowrap}\
.dhp-dl b{font-family:"Playfair Display",serif;letter-spacing:.06em;font-size:12.5px;font-weight:900;text-transform:none}\
.dhp-dl span{color:#8A4A57}\
.dhp-ph{position:relative;background:#efe8df;overflow:hidden}\
.dhp-ph img,.dhp-ph video{display:block;width:100%;height:auto}\
.dhp-cap{padding:11px 4px 16px;font-family:"Playfair Display",serif;font-style:italic;font-size:17px;line-height:1.3}\
/* classy video tag: black glass pill, white letters, a soft pulsing dot */\
.dhv{position:absolute;left:10px;bottom:10px;display:inline-flex;align-items:center;gap:7px;padding:6px 11px 6px 9px;border-radius:100px;background:rgba(10,10,10,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:600 9.5px/1 Inter,system-ui,sans-serif;letter-spacing:.22em;border:1px solid rgba(255,255,255,.22)}\
.dhv i{width:0;height:0;border-left:7px solid #fff;border-top:4.5px solid transparent;border-bottom:4.5px solid transparent;font-style:normal}\
.dhv:after{content:"";width:6px;height:6px;border-radius:50%;background:#e7a3b0;animation:dhvP 1.6s ease-in-out infinite}\
@keyframes dhvP{50%{opacity:.25;transform:scale(.7)}}\
@media(max-width:760px){.dhh{padding:6px 0 50px}.dhh-in{padding:0 18px}.dhp{width:46vw}.dhp-cap{font-size:13px;padding:8px 2px 11px}.dhp-dl b{font-size:10px}.dhp-dl{font-size:7.5px}.dhh-track{gap:18px;padding:0 18px}}\
@media(max-width:600px){.dh{padding:40px 16px 44px}.dh-h{font-size:30px}.dh-card{flex-basis:72%;height:300px}.dh-past{margin-left:0}}';
  function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function fmt(d){var p=d.split('-');var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return m[+p[1]-1]+' '+(+p[2])}
  function todayStr(){var t=new Date();return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2)}
  function cap(it){return esc((it.time?it.time+' · ':'')+(it.label||''))}
  function media(it,lb){
    if(it.type==='video'){return '<video src="'+esc(it.src)+'"'+(it.poster?' poster="'+esc(it.poster)+'"':'')+(lb?' controls autoplay playsinline':' muted playsinline preload="metadata"')+'></video>'}
    return '<img src="'+esc(it.src)+'" alt="'+esc(it.label||'Lisa Haven, The Daily Haven')+'" loading="lazy">';
  }
  function cards(items){return items.map(function(it,i){return '<button class="dh-card" data-i="'+i+'" aria-label="Open '+cap(it)+'">'+media(it)+(it.type==='video'?'<span class="dh-play">▶</span>':'')+'<span class="dh-cap">'+cap(it)+'</span></button>'}).join('')}
  function lightbox(items,i){
    var lb=document.createElement('div');lb.className='dh-lb';
    function show(){lb.innerHTML='<button class="dh-x" aria-label="Close">×</button>'+(items.length>1?'<button class="dh-prev" aria-label="Previous">‹</button><button class="dh-next" aria-label="Next">›</button>':'')+'<figure>'+media(items[i],true)+'<figcaption>'+cap(items[i])+'</figcaption></figure>'}
    show();document.body.appendChild(lb);
    function close(){lb.remove();document.removeEventListener('keydown',key)}
    function go(d){i=(i+d+items.length)%items.length;show()}
    function key(e){if(e.key==='Escape')close();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)}
    lb.addEventListener('click',function(e){var t=e.target;if(t.classList.contains('dh-x')||t===lb)close();else if(t.classList.contains('dh-next'))go(1);else if(t.classList.contains('dh-prev'))go(-1)});
    document.addEventListener('keydown',key);
  }
  function wire(root,items){root.addEventListener('click',function(e){var c=e.target.closest('.dh-card');if(c)lightbox(items,+c.getAttribute('data-i'))})}

  var CDN='https://lisahavenphotos.b-cdn.net',STREAM='https://vz-53ab6b5d-ca8.b-cdn.net/';
  function px(u,w){return u&&u.charAt(0)==='/'?(window.HImg&&HImg.on?HImg.url(u,w||1080):CDN+u):u}
  function vsrc(it){return it.bunny?STREAM+it.bunny+'/original':it.src}
  function pmedia(it,lb){
    var img=it.type==='video'?(it.poster||''):it.src,w=it.w||900,h=it.h||1600;
    if(it.type==='video'){
      if(lb)return '<video src="'+esc(vsrc(it))+'" poster="'+esc(px(img))+'" controls autoplay playsinline onerror="if(this.src.indexOf(\''+esc(it.src)+'\')<0)this.src=\''+esc(it.src)+'\'"></video>';
      return '<video data-v="'+esc(vsrc(it))+'" data-o="'+esc(it.src)+'" poster="'+esc(px(img,640))+'" muted loop playsinline preload="none" width="'+w+'" height="'+h+'"></video><span class="dhv"><i></i>VIDEO</span>';
    }
    return '<img src="'+esc(px(img,lb?1080:640))+'" alt="'+esc(it.label||'Lisa Haven, The Daily Haven')+'" loading="lazy" decoding="async" width="'+w+'" height="'+h+'" onerror="this.onerror=null;this.src=\''+esc(img)+'\'">';
  }
  /* videos play silently while on screen, so people see they move */
  var vio=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
    if(e.isIntersecting){if(!v.src){v.src=v.dataset.v;v.addEventListener('error',function f(){v.removeEventListener('error',f);v.src=v.dataset.o;v.play().catch(function(){})})}var p=v.play();if(p&&p.catch)p.catch(function(){})}else{v.pause()}})},{rootMargin:'200px'}):null;
  function wireVideos(root){root.querySelectorAll('video[data-v]').forEach(function(v){v.muted=true;if(vio)vio.observe(v);else{v.src=v.dataset.v;v.autoplay=true}})}
  function homeLightbox(items,i){
    var lb=document.createElement('div');lb.className='dh-lb';
    function show(){var it=items[i];lb.innerHTML='<button class="dh-x" aria-label="Close">×</button>'+(items.length>1?'<button class="dh-prev" aria-label="Previous">‹</button><button class="dh-next" aria-label="Next">›</button>':'')+'<figure>'+pmedia(it,true)+'<figcaption>'+esc(it.label||'')+'</figcaption></figure>';
      var im=lb.querySelector('figure img');if(im)im.removeAttribute('loading')}
    show();document.body.appendChild(lb);
    function close(){lb.remove();document.removeEventListener('keydown',key)}
    function go(d){i=(i+d+items.length)%items.length;show()}
    function key(e){if(e.key==='Escape')close();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)}
    lb.addEventListener('click',function(e){var t=e.target;if(t.classList.contains('dh-x')||t===lb)close();else if(t.classList.contains('dh-next'))go(1);else if(t.classList.contains('dh-prev'))go(-1)});
    var sx=null,sy=0;
    lb.addEventListener('touchstart',function(e){sx=e.touches.length===1&&!e.target.closest('video')?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
    lb.addEventListener('touchend',function(e){if(sx===null)return;var t=e.changedTouches[0],dx=t.clientX-sx;if(items.length>1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-sy))go(dx<0?1:-1);sx=null});
    document.addEventListener('keydown',key);
  }
  function home(el,days){
    var all=[];days.forEach(function(d){d.items.forEach(function(it){all.push(Object.assign({_d:fmt(d.date)},it))})});
    /* "home": 1, 2, 3... in daily-haven.json puts Lisa's best photos first on the homepage; the rest follow, newest first */
    all=all.map(function(x,i){return [x.home||1000+i,x]}).sort(function(a,b){return a[0]-b[0]}).map(function(x){return x[1]});
    /* homepage teaser: newest 23 photos, with the videos placed up front so people see them move */
    var items=all.filter(function(x){return x.type!=='video'}).slice(0,23),vids=all.filter(function(x){return x.type==='video'}).slice(0,3);
    vids.forEach(function(v,k){items.splice(Math.min(items.length,8+k*4),0,v)});
    var order=items; /* best and newest first, on the left. The row waits until people have seen it, then slides gently */
    el.className='dhh';
    el.innerHTML='<div class="dhh-in"><div class="dhh-top"><div><div class="dhh-ey">✦ The Daily Haven · '+(days[0].date===todayStr()?'Today':fmt(days[0].date))+'</div><h2>Real life. <span class="lhv">Uncut.</span></h2></div><div class="dhh-r"><p>The days behind the 3 businesses. The wins, the dinners, the chaos and my girls. New stories drop every day.</p><a href="/daily-haven">See all of my day →</a></div></div></div>'
      +'<div class="dhh-in"><div class="dhh-nav"><span>Slide to see more</span><button type="button" class="dhh-l" aria-label="Slide photos left"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6"/></svg></button><button type="button" class="dhh-n" aria-label="Slide photos right"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.5 4 6 6-6 6"/></svg></button></div></div>'
      +'<div class="dhh-row"><div class="dhh-track">'+order.map(function(it,k){var r=((k*37)%9-4)*.6;return '<button class="dhp" style="--r:'+r+'deg" data-i="'+k+'" aria-label="Open '+esc(it.label||'')+'"><div class="dhp-dl"><b>Lisa <span class="lhv">Haven</span> ♥</b><span>'+esc(it._d)+'</span></div><div class="dhp-ph">'+(k>4?pmedia(it).replace('<img src=','<img data-s=').replace(' poster=',' data-p='):pmedia(it))+'</div><div class="dhp-cap">'+esc(it.label||'')+'</div></button>'}).join('')+'</div></div>';
    el.hidden=false;
    /* photos further along the row download only when they are about to slide into view */
    var late=el.querySelectorAll('[data-s],[data-p]');function wake(x){if(x.dataset.s){x.src=x.dataset.s;x.removeAttribute('data-s')}if(x.dataset.p){x.poster=x.dataset.p;x.removeAttribute('data-p')}}
    if('IntersectionObserver' in window){var lo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){wake(e.target);lo.unobserve(e.target)}})},{root:el.querySelector('.dhh-row'),rootMargin:'0px 500px'});late.forEach(function(x){lo.observe(x)})}else late.forEach(wake);
    var row=el.querySelector('.dhh-row'),L=el.querySelector('.dhh-l'),N=el.querySelector('.dhh-n'),cur=null,raf=0,mine=false;
    var still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    function over(){return Math.max(0,row.scrollWidth-row.clientWidth)}
    /* glides by itself as the page scrolls, until the reader slides it. Then it is all theirs. */
    function take(){mine=true;if(raf){cancelAnimationFrame(raf);raf=0}}
    function target(){if(still)return 0;var r=el.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));p=Math.min(1,Math.max(0,(p-.62)/.38));return over()*p*.3}
    function tick(){raf=0;if(mine)return;var t=target();cur=cur===null?t:cur+(t-cur)*.12;row.scrollLeft=cur;if(Math.abs(t-cur)>.5)raf=requestAnimationFrame(tick)}
    function kick(){if(!raf&&!mine)raf=requestAnimationFrame(tick)}
    function ends(){L.disabled=row.scrollLeft<4;N.disabled=row.scrollLeft>over()-4}
    addEventListener('scroll',kick,{passive:true});addEventListener('resize',function(){kick();ends()});kick();
    row.addEventListener('scroll',function(){ends()},{passive:true});ends();
    row.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)take()},{passive:true});
    row.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))take()});
    var tx=0,ty=0;
    row.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
    row.addEventListener('touchmove',function(e){var dx=Math.abs(e.touches[0].clientX-tx),dy=Math.abs(e.touches[0].clientY-ty);if(dx>4&&dx>dy)take()},{passive:true});
    function by(d){take();row.scrollBy({left:d*Math.max(220,row.clientWidth*.7),behavior:still?'auto':'smooth'})}
    L.addEventListener('click',function(){by(-1)});N.addEventListener('click',function(){by(1)});
    /* mouse: grab and drag; a drag never opens a photo */
    var down=null,moved=false;
    row.addEventListener('dragstart',function(e){e.preventDefault()});
    row.addEventListener('pointerdown',function(e){moved=false;if(e.pointerType==='mouse'&&e.button===0)down={x:e.clientX,s:row.scrollLeft}});
    addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-down.x;if(!moved&&Math.abs(d)>6){moved=true;take();down.s=row.scrollLeft;down.x=e.clientX;d=0;row.classList.add('drag')}if(moved)row.scrollLeft=down.s-d});
    function up(){if(!down)return;down=null;row.classList.remove('drag');setTimeout(function(){moved=false},0)}
    addEventListener('pointerup',up);addEventListener('pointercancel',up);
    el.addEventListener('click',function(e){if(moved)return;var c=e.target.closest('.dhp');if(c)homeLightbox(items,+c.getAttribute('data-i'))});
    wireVideos(el);
  }
  function strip(el,day,isPost){
    var label=day.date===todayStr()?'Today · '+fmt(day.date):fmt(day.date);
    el.className='dh'+(isPost?' dh-post':'');
    var items=isPost?day.items.slice(0,3):day.items;
    var sub=isPost?'A sneak peek of my day.':'My life in frames.';
    var link=isPost?'<a class="dh-past" href="/daily-haven">See all of today →</a>':'<a class="dh-past" href="/daily-haven">See past days →</a>';
    el.innerHTML='<div class="dh-in"><div class="dh-head"><div><div class="dh-ey">✦ '+label+'</div><h2 class="dh-h">The Daily <em>Haven</em></h2><div class="dh-sub">'+sub+'</div></div>'+link+'</div><div class="dh-row">'+cards(items)+'</div></div>';
    el.hidden=false;wire(el,items);
  }
  function archive(el,days){
    el.innerHTML=days.map(function(d,k){return '<section class="dh-day" data-k="'+k+'"><div class="dh-ey">✦ '+fmt(d.date)+', '+d.date.slice(0,4)+'</div><div class="dh-row">'+cards(d.items)+'</div></section>'}).join('');
    el.querySelectorAll('.dh-day').forEach(function(s){wire(s,days[+s.getAttribute('data-k')].items)});
  }
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  fetch('/daily-haven.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){
    var days=(j.days||[]).filter(function(d){return d.items&&d.items.length}).sort(function(a,b){return a.date<b.date?1:-1});
    if(!days.length)return;
    document.querySelectorAll('[data-daily-haven]').forEach(function(el){if(el.getAttribute('data-daily-haven')==='post')strip(el,days[0],true);else home(el,days)});
    var a=document.querySelector('[data-daily-haven-archive]');if(a)archive(a,days);
  }).catch(function(){});
})();
