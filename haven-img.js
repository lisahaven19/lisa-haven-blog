/* Fast photos (Dec 30, 2026). Every site photo loads from Bunny (lisahavenphotos.b-cdn.net) as a light, sharp WebP in the right size for the screen.
   build-images.js makes the sizes on every deploy and turns ON to true. If Bunny or a size ever fails, the photo falls back to the original on lisahaven.co. */
(function(root){
  var ON=false/*build*/;
  var CDN='https://lisahavenphotos.b-cdn.net',W=[640,1080,1800];
  var SIZES={card:'(max-width:640px) 92vw, (max-width:980px) 46vw, 400px',post:'(max-width:760px) 94vw, 760px',half:'(max-width:760px) 47vw, 380px'};
  var OK=/^\/images\/(uploads|daily|widgets|press)\/[\w.\/-]+\.(jpe?g|png)$/i;
  function at(p,w){return CDN+'/images/w/'+w+p.slice(7)+'.webp'}
  function url(p,w){return ON&&OK.test(p)?at(p,w||1080):p}
  function tag(html,kind){
    if(!ON||!html)return html;
    return String(html).replace(/<img\b[^>]*>/gi,function(t){
      var m=t.match(/\ssrc="([^"]+)"/);
      if(!m||!OK.test(m[1])||/\ssrcset=|\sonerror=/i.test(t))return t;
      var p=m[1],set=W.map(function(w){return at(p,w)+' '+w+'w'}).join(', ');
      return t.replace(m[0],' src="'+at(p,1080)+'" srcset="'+set+'" sizes="'+(SIZES[kind]||SIZES.post)+'" data-o="'+p+'" onerror="this.onerror=null;this.removeAttribute(\'srcset\');this.src=this.dataset.o"');
    }).replace(/\sposter="([^"]+)"/gi,function(t,p){return OK.test(p)?(kind==='card'?' data-poster="':' poster="')+at(p,1080)+'"':t});
  }
  var api={tag:tag,url:url,on:ON};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HImg=api;
})(this);

/* Never leave readers (or Lisa) on an old copy: when the page comes back on screen, check for a newer version of the site and reload once. */
(function(){
  if(typeof window==='undefined'||!window.fetch)return;
  var mine=null,last=Date.now();
  function ask(){return fetch('/version.txt',{cache:'no-store'}).then(function(r){return r.ok?r.text():null}).then(function(t){return t&&t.length<40?t.trim():null}).catch(function(){return null})}
  addEventListener('load',function(){ask().then(function(v){mine=v})});
  function check(){last=Date.now();ask().then(function(v){
    if(!v||!mine||v===mine)return;
    var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.value)return; /* never while someone is typing */
    location.reload()})}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-last>60000)check()});
  addEventListener('pageshow',function(e){if(e.persisted)check()});
})();
