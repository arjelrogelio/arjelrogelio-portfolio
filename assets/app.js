(function(){
var C=window.CATS,P=window.PROJECTS,catName={};C.forEach(function(c){catName[c.id]=c.name});
var MODE=document.body.dataset.page||'home';
var PAGE=24,BEST_PAGE=12;
var state={cat:'all',sub:'',shown:PAGE},list=[],allOrder=[];
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var best=P.filter(function(p){return p.c==='ai-ugc'&&p.b});
var rest=P.filter(function(p){return p.c==='ai-ugc'&&!p.b});
var bestShown=BEST_PAGE;
function inCat(p,c){return p.c===c&&(c!=='ai-ugc'||(MODE==='more'?!p.b:!!p.b))}
function catCount(c){return P.filter(function(p){return inCat(p,c)}).length}
function card(p){var n=p.v.length;return '<button class="card" data-i="'+p.i+'" aria-label="Play '+esc(p.t)+'"><div class="thumb"><img loading="lazy" decoding="async" src="thumbs/'+p.th+'.jpg" alt="'+esc(p.t)+'"><span class="play" aria-hidden="true"></span>'+(p.b?'<span class="badge star">★ Best</span>':'')+(n>1?'<span class="badge r">'+n+' versions</span>':'')+(p.du?'<span class="badge">'+esc(p.du)+'</span>':'')+'</div><div class="meta"><div class="k">'+esc(p.cl||(p.b?'Best AI UGC ads':catName[p.c]))+'</div><h3>'+esc(p.t)+'</h3></div></button>'}
// ---------- home page ----------
if(MODE==='home'){
  // "All" order: best AI UGC ads first, then round-robin across categories (remaining AI UGC ads live on ai-ugc.html)
  var byCat={};P.forEach(function(p){if(p.c==='ai-ugc'&&!p.b)return;if(p.b)return;(byCat[p.c]=byCat[p.c]||[]).push(p)});
  allOrder=best.slice();var kal=byCat['kallaway-reels']||[];allOrder=allOrder.concat(kal);delete byCat['kallaway-reels'];var more=true,k=0;while(more){more=false;C.forEach(function(c){var a=byCat[c.id]||[];if(a[k]){allOrder.push(a[k]);more=true}});k++}
  function filtered(){if(state.cat==='all')return allOrder;return P.filter(function(p){return inCat(p,state.cat)&&(!state.sub||p.s===state.sub)})}
  function renderFilters(){var h='<button class="chip" role="tab" data-c="all" aria-selected="'+(state.cat==='all')+'">All<span class="n">'+allOrder.length+'</span></button>';
  C.forEach(function(c){h+='<button class="chip" role="tab" data-c="'+c.id+'" aria-selected="'+(state.cat===c.id)+'">'+esc(c.name)+'<span class="n">'+catCount(c.id)+'</span></button>'});$('filters').innerHTML=h;
  var subs=[];if(state.cat!=='all'&&state.cat!=='ai-ugc'){P.forEach(function(p){if(inCat(p,state.cat)&&p.s&&subs.indexOf(p.s)<0)subs.push(p.s)})}
  $('subfilters').innerHTML=subs.length>1?['<button class="sub" data-s="" aria-pressed="'+(!state.sub)+'">All</button>'].concat(subs.map(function(s){return '<button class="sub" data-s="'+esc(s)+'" aria-pressed="'+(state.sub===s)+'">'+esc(s)+'</button>'})).join(''):'';
  var c=C.filter(function(c){return c.id===state.cat})[0];$('blurb').textContent=c?c.blurb:'Everything in one place: AI ads, UGC, reels, real estate, YouTube, podcasts and vlogs. My best AI UGC ads and my recent Kallaway-style reels come first; more AI UGC ads are on the next page.';
  $('aiugc-more').hidden=!(state.cat==='ai-ugc'||state.cat==='all')}
  function renderGrid(){list=filtered();$('grid').innerHTML=list.slice(0,state.shown).map(card).join('');var left=list.length-state.shown;$('more').style.display=left>0?'':'none';$('more').textContent='Show more ('+Math.max(left,0)+' left)';$('count').textContent='Showing '+Math.min(state.shown,list.length)+' of '+list.length}
  $('filters').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;state.cat=b.dataset.c;state.sub='';state.shown=PAGE;renderFilters();renderGrid();b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
  $('subfilters').addEventListener('click',function(e){var b=e.target.closest('.sub');if(!b)return;state.sub=b.dataset.s;state.shown=PAGE;renderFilters();renderGrid()});
  $('more').addEventListener('click',function(){state.shown+=PAGE;renderGrid()});
  var feat=P.filter(function(p){return p.f});$('featured').innerHTML=feat.map(card).join('');
  function renderBest(){$('best-grid').innerHTML=best.slice(0,bestShown).map(card).join('');var left=best.length-bestShown;$('best-more').style.display=left>0?'':'none';$('best-more').textContent='Show all '+best.length+' best AI UGC ads';$('best-count').textContent='Showing '+Math.min(bestShown,best.length)+' of '+best.length}
  $('best-more').addEventListener('click',function(){bestShown=best.length;renderBest()});
  renderBest();renderFilters();renderGrid();
  // deep link ?cat=ai-ugc
  var q=new URLSearchParams(location.search).get('cat');if(q&&C.some(function(c){return c.id===q})){state.cat=q;renderFilters();renderGrid();$('work').scrollIntoView()}
} else {
  // ---------- more AI UGC ads page ----------
  var sub='';
  function moreList(){return rest.filter(function(p){return !sub||p.s===sub})}
  function renderMore(){var subs=[];rest.forEach(function(p){if(p.s&&subs.indexOf(p.s)<0)subs.push(p.s)});
    $('subfilters').innerHTML=['<button class="sub" data-s="" aria-pressed="'+(!sub)+'">All<span class="n"> '+rest.length+'</span></button>'].concat(subs.map(function(s){var n=rest.filter(function(p){return p.s===s}).length;return '<button class="sub" data-s="'+esc(s)+'" aria-pressed="'+(sub===s)+'">'+esc(s)+'<span class="n"> '+n+'</span></button>'})).join('');
    list=moreList();$('grid').innerHTML=list.slice(0,state.shown).map(card).join('');var left=list.length-state.shown;$('more').style.display=left>0?'':'none';$('more').textContent='Show more ('+Math.max(left,0)+' left)';$('count').textContent='Showing '+Math.min(state.shown,list.length)+' of '+list.length}
  $('subfilters').addEventListener('click',function(e){var b=e.target.closest('.sub');if(!b)return;sub=b.dataset.s;state.shown=PAGE;renderMore()});
  $('more').addEventListener('click',function(){state.shown+=PAGE;renderMore()});
  renderMore();
}
// ---------- lightbox (shared) ----------
var cur=null,curList=null,lastFocus=null;

// ---------- protected playback ----------
var activeHls=null,hlsPromise=null,playToken=0,shieldObserver=null;
function loadHls(){
 if(window.Hls)return Promise.resolve(window.Hls);
 if(!hlsPromise)hlsPromise=new Promise(function(resolve,reject){
   var s=document.createElement('script');s.src='assets/hls-1.7.5.min.js';s.async=true;
   s.onload=function(){if(window.Hls)resolve(window.Hls);else{hlsPromise=null;reject(new Error('Video player unavailable'));}};
   s.onerror=function(){hlsPromise=null;s.remove();reject(new Error('Video player unavailable'));};
   document.head.appendChild(s);
 });
 return hlsPromise;
}
function stopStream(){
 playToken++;
 if(activeHls){activeHls.destroy();activeHls=null;}
 if(shieldObserver){shieldObserver.disconnect();shieldObserver=null;}
 var v=document.querySelector('#lb-media video');
 if(v){v.pause();v.removeAttribute('src');v.load();}
}
function streamHtml(p){
 return '<video poster="thumbs/'+p.th+'.jpg" controls controlslist="nodownload noremoteplayback" disablepictureinpicture disableremoteplayback playsinline webkit-playsinline draggable="false" preload="metadata" title="'+esc(p.t)+'"></video>';
}
function startStream(p){
 var m=$('lb-media'),v=m.querySelector('video'),token=playToken,src=p.src;
 if(!v)return;
 v.disablePictureInPicture=true;v.disableRemotePlayback=true;
 function showError(){
   if(token!==playToken||m.querySelector('.stream-error'))return;
   var e=document.createElement('p');e.className='stream-error';e.textContent='This video could not be loaded. Please close this window and try again.';m.appendChild(e);
 }
 function native(){
   if(token!==playToken)return;
   if(activeHls){activeHls.destroy();activeHls=null;}
   if(v.canPlayType('application/vnd.apple.mpegurl')){
     var t=v.currentTime||0;
     v.src=src;
     if(t)v.addEventListener('loadedmetadata',function(){try{v.currentTime=t;}catch(e){}},{once:true});
   }else showError();
 }
 var ua=navigator.userAgent||'';
 var ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(ios&&v.canPlayType('application/vnd.apple.mpegurl')){native();return;}
 loadHls().then(function(H){
   if(token!==playToken)return;
   if(!H.isSupported()){native();return;}
   var h=new H({enableWorker:true});activeHls=h;
   var net=0,media=0;
   h.on(H.Events.ERROR,function(ev,data){
     if(token!==playToken||!data.fatal)return;
     if(data.type===H.ErrorTypes.NETWORK_ERROR&&net<2){net++;h.startLoad();}
     else if(data.type===H.ErrorTypes.MEDIA_ERROR&&media<1){media++;h.recoverMediaError();}
     else native();
   });
   h.loadSource(src);h.attachMedia(v);
 }).catch(function(){native();});
}
function shieldDrive(){
 var m=$('lb-media'),f=m.querySelector('iframe');if(!f)return;
 var sh=document.createElement('div');sh.className='drive-popout-block';sh.setAttribute('aria-hidden','true');
 m.appendChild(sh);
 function place(){
   if(!f.isConnected)return;
   var a=m.getBoundingClientRect(),b=f.getBoundingClientRect();
   sh.style.left=(b.right-a.left-m.clientLeft+m.scrollLeft-60)+'px';
   sh.style.top=(b.top-a.top-m.clientTop+m.scrollTop)+'px';
 }
 place();
 if(window.ResizeObserver){shieldObserver=new ResizeObserver(place);shieldObserver.observe(m);shieldObserver.observe(f);}
 f.addEventListener('load',place);
 requestAnimationFrame(place);
}
window.addEventListener('resize',function(){
 var m=$('lb-media'),f=m&&m.querySelector('iframe'),sh=m&&m.querySelector('.drive-popout-block');
 if(!f||!sh)return;
 var a=m.getBoundingClientRect(),b=f.getBoundingClientRect();
 sh.style.left=(b.right-a.left-m.clientLeft+m.scrollLeft-60)+'px';
 sh.style.top=(b.top-a.top-m.clientTop+m.scrollTop)+'px';
});
document.addEventListener('contextmenu',function(e){
 if(e.target&&e.target.closest&&e.target.closest('#lb-media,.intro-player,.thumb,video'))e.preventDefault();
});
document.addEventListener('dragstart',function(e){
 if(e.target&&e.target.closest&&e.target.closest('#lb-media,.intro-player,.thumb,video'))e.preventDefault();
});

var INTRO={i:-1,c:'intro',s:'',t:'Intro video',d:'A short introduction to who I am and the video editing and AI video work I do.',tl:[],cl:'',du:'1:46',o:'h',th:'11j8UJqeaYnLLh_OPchQLvPYXmxpvehrA',v:[['11j8UJqeaYnLLh_OPchQLvPYXmxpvehrA','Intro video',0]]};
function openIntro(){stopStream();cur=INTRO;curList=[INTRO];lastFocus=document.activeElement;$('lb').hidden=false;document.body.classList.add('lock');$('lb-cat').textContent='Intro video';$('lb-title').textContent=INTRO.t;$('lb-desc').textContent=INTRO.d;$('lb-tools').innerHTML='';$('lb-vers').innerHTML='';$('lb-media').className='lb-media h';$('lb-media').innerHTML='<iframe src="https://drive.google.com/file/d/'+INTRO.v[0][0]+'/preview?autoplay=1" allow="autoplay; fullscreen" allowfullscreen title="Arjel Rogelio intro video"></iframe>';shieldDrive();$('lb').classList.add('is-intro');history.replaceState(null,'',location.pathname+location.search+'#p='+INTRO.v[0][0]);setTimeout(function(){document.querySelector('.lb-x').focus()},30)}
document.addEventListener('click',function(e){if(e.target.closest('[data-intro]'))openIntro()});
function openP(i,ctx){var p=P[i];if(!p)return;$('lb').classList.remove('is-intro');cur=p;curList=ctx||list;lastFocus=document.activeElement;$('lb').hidden=false;document.body.classList.add('lock');
$('lb-cat').textContent=p.b?'AI UGC Ads · Best AI UGC ads':catName[p.c]+(p.s?' · '+p.s:'');$('lb-title').textContent=p.t;$('lb-desc').textContent=p.d+(p.cl?' Client/project: '+p.cl+'.':'');
$('lb-tools').innerHTML=p.tl.map(function(t){return '<span>Made with '+esc(t)+'</span>'}).join('');
$('lb-vers').innerHTML=p.v.length>1?p.v.map(function(v,j){return '<button data-j="'+j+'" aria-pressed="'+(j===0)+'">'+esc(v[1])+'</button>'}).join(''):'';
showV(0);history.replaceState(null,'',location.pathname+location.search+'#p='+p.v[0][0]);setTimeout(function(){document.querySelector('.lb-x').focus()},30)}
function showV(j){var v=cur.v[j];var m=$('lb-media');stopStream();m.className='lb-media '+(v[2]?'s':cur.o);if(cur.src){m.innerHTML=streamHtml(cur);startStream(cur);}else{m.innerHTML='<iframe src="https://drive.google.com/file/d/'+v[0]+'/preview" allow="autoplay; fullscreen" allowfullscreen title="'+esc(cur.t+' · '+v[1])+'"></iframe>';shieldDrive();}
[].forEach.call($('lb-vers').children,function(b){b.setAttribute('aria-pressed',b.dataset.j==j)})}
function closeLb(){stopStream();$('lb').hidden=true;$('lb-media').innerHTML='';document.body.classList.remove('lock');history.replaceState(null,'',location.pathname+location.search);if(lastFocus)lastFocus.focus()}
function step(d){if(!cur||!curList||cur===INTRO)return;var idx=curList.indexOf(cur);if(idx<0)idx=0;var n=curList[(idx+d+curList.length)%curList.length];openP(n.i,curList)}
document.addEventListener('click',function(e){var c=e.target.closest('.card');if(c){var ctx=c.closest('#best-grid')?best:(c.closest('#featured')?P.filter(function(p){return p.f}):list);openP(+c.dataset.i,ctx);return}if(e.target.closest('[data-close]'))closeLb()});
$('lb-vers').addEventListener('click',function(e){var b=e.target.closest('button');if(b)showV(+b.dataset.j)});
$('lb-prev').addEventListener('click',function(){step(-1)});$('lb-next').addEventListener('click',function(){step(1)});
document.addEventListener('keydown',function(e){if($('lb').hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
var m=location.hash.match(/^#p=([\w-]+)/);if(m){var hit=P.filter(function(p){return p.v.some(function(v){return v[0]===m[1]})})[0];if(m[1]===INTRO.v[0][0])openIntro();else if(hit)openP(hit.i,hit.b?best:(MODE==='more'?rest:allOrder))}
})();