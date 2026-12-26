/* The Daily Haven (Dec 26, 2026): today's photos and short videos, "My life in frames."
   Data: /daily-haven.json  {"days":[{"date":"YYYY-MM-DD","items":[{"time":"7:02 AM","label":"Gym","src":"/images/daily/x.jpg","type":"image|video","poster":"optional.jpg"}]}]}
   Newest day first. Any element with [data-daily-haven] gets the strip. It stays hidden until there is at least 1 day. */
(function(){
  var CSS = '\
.dh{background:#FBF6F2;padding:52px 20px 56px;font-family:Inter,system-ui,sans-serif;color:#0A0A0A}\
.dh-in{max-width:1100px;margin:0 auto}\
.dh-head{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}\
.dh-ey{font-size:12px;letter-spacing:.2em;color:#8A4A57;font-weight:600;margin-bottom:6px;text-transform:uppercase}\
.dh-h{font-family:"Playfair Display",Georgia,serif;font-size:34px;line-height:1.15;margin:0;font-weight:400}\
.dh-h em{color:#C47E8A}\
.dh-sub{font-size:15px;color:#6b5a5d;margin-top:4px}\
.dh-past{margin-left:auto;font-size:14px;color:#8A4A57;font-weight:600;text-decoration:none;border-bottom:1px solid #C47E8A;padding-bottom:2px}\
.dh-row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;scrollbar-width:none}\
.dh-row::-webkit-scrollbar{display:none}\
.dh-card{position:relative;flex:0 0 200px;height:260px;border-radius:18px;overflow:hidden;background:#3a1d24;scroll-snap-align:start;cursor:pointer;border:0;padding:0}\
.dh-card img,.dh-card video{width:100%;height:100%;object-fit:cover;object-position:top;display:block}\
.dh-card:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(0,0,0,.6))}\
.dh-cap{position:absolute;left:14px;right:14px;bottom:12px;z-index:1;color:#fff;font-size:14px;font-weight:600;text-align:left;line-height:1.35}\
.dh-play{position:absolute;top:10px;right:10px;z-index:1;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center}\
.dh-post{margin:44px 0 0;border-radius:22px}\
.dh-lb{position:fixed;inset:0;z-index:9999;background:rgba(10,10,10,.94);display:flex;align-items:center;justify-content:center}\
.dh-lb figure{margin:0;max-width:min(92vw,520px);text-align:center}\
.dh-lb img,.dh-lb video{max-width:100%;max-height:78vh;border-radius:14px;display:block;margin:0 auto}\
.dh-lb figcaption{color:#fff;font-size:15px;margin-top:12px}\
.dh-lb button{position:absolute;background:none;border:0;color:#fff;font-size:34px;cursor:pointer;padding:12px}\
.dh-x{top:10px;right:14px}.dh-prev{left:6px;top:50%;transform:translateY(-50%)}.dh-next{right:6px;top:50%;transform:translateY(-50%)}\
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
    document.querySelectorAll('[data-daily-haven]').forEach(function(el){strip(el,days[0],el.getAttribute('data-daily-haven')==='post')});
    var a=document.querySelector('[data-daily-haven-archive]');if(a)archive(a,days);
  }).catch(function(){});
})();
