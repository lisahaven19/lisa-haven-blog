/* Top 3 posts (Lisa, Dec 30, 2026). Fills any [data-top3] box on /blog and /start-here, and gives the homepage its list through window.havenTop3().
   The Turkey post always sits on top (Lisa's pick). The next 2 are the most read posts, picked live from the real read counter. */
(function(){
  var PIN='midface-lift-in-turkey-review';
  var BACKUP=['how-to-ask-chatgpt-better-questions','from-zero-to-three-companies']; /* used only if the counter does not answer */
  var job=null;
  window.havenTop3=function(){
    return job||(job=Promise.all([
      fetch('/blog-posts.json').then(function(r){return r.ok?r.json():[]}),
      fetch('/api/views?all=1').then(function(r){return r.ok?r.json():null}).catch(function(){return null})
    ]).then(function(a){
      var c=(a[1]&&a[1].counts)||null,by={};(a[0]||[]).forEach(function(p){if(!p.draft)by[p.slug]=p});
      var rest=c?Object.keys(by).filter(function(s){return s!==PIN}).sort(function(x,y){return (c[y]||0)-(c[x]||0)}):BACKUP;
      return [PIN].concat(rest).filter(function(s){return by[s]}).slice(0,3).map(function(s,i){return {post:by[s],reads:c?(c[s]||0):0,tag:s===PIN?'Reader favorite':(i===1&&c?'Most read':'Top 3')}});
    }));
  };
  var esc=function(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML.replace(/"/g,'&quot;')};
  var boxes=document.querySelectorAll('[data-top3]');if(!boxes.length)return;
  var st=document.createElement('style');st.textContent='\
.ht3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}\
.ht3 a{display:flex;flex-direction:column;background:#fff;padding:14px 14px 0;border-radius:4px;text-decoration:none;color:#0A0A0A;box-shadow:0 24px 54px rgba(40,30,20,.14);transition:transform .45s cubic-bezier(.2,1.2,.3,1),box-shadow .45s}\
.ht3 a:hover{transform:translateY(-8px);box-shadow:0 34px 70px rgba(40,30,20,.2)}\
.ht3 a:focus-visible{outline:3px solid #8A4A57;outline-offset:4px}\
.ht3 .p{position:relative;aspect-ratio:4/5;overflow:hidden;background:#efe8df}\
.ht3 .p img,.ht3 .p video{width:100%;height:100%;object-fit:cover;object-position:center top;display:block}\
.ht3 .t{font:600 16px/1.2 Inter,system-ui,sans-serif;color:#8A4A57;margin-bottom:10px}\
.ht3 .b{padding:20px 8px 24px;display:flex;flex-direction:column;flex:1}\
.ht3 h3{font:700 24px/1.22 "Playfair Display",Georgia,serif;margin:0 0 16px}\
.ht3 .m{margin-top:auto;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font:500 16px/1.3 Inter,system-ui,sans-serif;color:#5b4d50}\
.ht3 .m b{color:#8A4A57;font-weight:700}\
@media(max-width:900px){.ht3{grid-template-columns:1fr;max-width:460px;margin:0 auto}}';
  document.head.appendChild(st);
  window.havenTop3().then(function(list){
    if(!list.length)return;
    if(!list.some(function(x){return x.reads})&&document.querySelector('[data-top3] .hv-reads'))return; /* counter did not answer: keep the cards already on the page */
    var h='<div class="ht3">'+list.map(function(x){var p=x.post,im=p.cardPhoto||p.cover||p.image;
      return '<a href="/blog/'+encodeURIComponent(p.slug)+'/"><div class="p">'+(p.video?'<video data-lsrc="'+esc(p.cardVideo||p.video)+'"'+(im?' poster="'+esc(im)+'"':'')+' muted loop playsinline preload="none" aria-hidden="true"></video>':'<img src="'+esc(im)+'" alt="'+esc(p.title)+'" loading="lazy" decoding="async">')+'</div><div class="b"><span class="t">✦ '+x.tag+'</span><h3>'+esc(p.title)+'</h3><div class="m">'+(x.reads?'<b class="hv-reads">👁 '+x.reads.toLocaleString('en-US')+' reads</b>':'')+'<span>'+esc(p.readTime||'')+'</span></div></div></a>'}).join('')+'</div>';
    boxes.forEach(function(b){b.innerHTML=window.HImg?HImg.tag(h,'card'):h;var s=b.closest('[data-top3-section]');if(s)s.hidden=false});
  }).catch(function(){});
})();
