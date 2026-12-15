/* Saino Events: shared script for the inner pages (menu button and footer year) */
(function(){
  var burger=document.getElementById('burger'),nav=document.getElementById('nav');
  if(burger&&nav){
    burger.onclick=function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
    nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');burger.setAttribute('aria-expanded',false)})});
    /* Escape closes the open menu and returns focus to the menu button */
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');burger.setAttribute('aria-expanded',false);burger.focus()}});
  }
  var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
})();

/* ===== motion and media (same behaviour as the home page) ===== */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io2='IntersectionObserver' in window;

  /* scroll progress line */
  var bar=document.getElementById('progress'),ticking=false;
  if(bar){
    var frame=function(){ticking=false;var max=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')'};
    var req=function(){if(!ticking){ticking=true;requestAnimationFrame(frame)}};
    addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();
  }

  /* reveal on scroll; photo walls fade in one after another */
  var wall=document.querySelector('.wall');var gsets=[].slice.call(document.querySelectorAll('.gset'));
  if(io2){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;
      e.target.classList.add('in');
      if(e.target===wall)[].slice.call(wall.querySelectorAll('.tile')).forEach(function(k,i){k.style.transitionDelay=(Math.min(i,8)*0.1)+'s';k.classList.add('in')});
      io.unobserve(e.target)})},{threshold:.08});
    document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
    if(wall)io.observe(wall);gsets.forEach(function(g){var k=0;[].slice.call(g.querySelectorAll('.tile')).forEach(function(t){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=t.getBoundingClientRect().left;t.style.transitionDelay=(Math.min(k++%4,3)*0.1)+'s';t.classList.add('in');o.disconnect()}})},{threshold:.05});o.observe(t)})});
  }else{document.querySelectorAll('.reveal,.wall .tile,.gset .tile').forEach(function(el){el.classList.add('in')})}

  /* videos: play while visible, real play/pause button, native controls for reduced motion */
  var figs=[].slice.call(document.querySelectorAll('.reel'));
  function play(v){var p=v.play();if(p&&p.catch)p.catch(function(){})}
  function poster(r){var v=r.querySelector('video');if(v&&v.getAttribute('data-poster')&&!v.poster)v.poster=v.getAttribute('data-poster')}
  if(figs.length){
    if(io2){var pio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){poster(e.target);pio.unobserve(e.target)}})},{rootMargin:'800px 0px'});figs.forEach(function(r){pio.observe(r)})}else figs.forEach(poster);
    if(reduce||!io2){figs.forEach(function(r){var v=r.querySelector('video');if(v)v.controls=true})}
    else{
      var PAUSE='<svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" fill="currentColor"/><rect x="9.5" y="2" width="3.5" height="12" fill="currentColor"/></svg>',
          PLAY='<svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';
      figs.forEach(function(r){
        var v=r.querySelector('video'),cap=r.querySelector('figcaption');if(!v)return;
        var name=cap?cap.textContent.trim():'video';
        var b=document.createElement('button');b.type='button';b.className='reelbtn';b.innerHTML='<i>'+PAUSE+PLAY+'</i>';
        r.appendChild(b);r.userPaused=false;
        var sync=function(){var p=v.paused;r.classList.toggle('paused',p);b.setAttribute('aria-label',(p?'Play video: ':'Pause video: ')+name)};
        v.addEventListener('play',sync);v.addEventListener('pause',sync);sync();
        b.addEventListener('click',function(){if(v.paused){r.userPaused=false;v.preload='auto';play(v)}else{r.userPaused=true;v.pause()}});
      });
      var rio=new IntersectionObserver(function(es){es.forEach(function(e){var r=e.target,v=r.querySelector('video');if(!v)return;
        if(e.isIntersecting){if(!r.userPaused){v.preload='auto';play(v)}}else v.pause()})},{threshold:.5});
      figs.forEach(function(r){rio.observe(r)});
    }
  }

  /* photo viewer: tap a photo to see it larger (without JS the link opens the photo) */
  var lb=document.getElementById('lb');
  var lbRoot=wall||gsets[0];
  if(lbRoot&&lb&&lb.showModal){
    var all=[].slice.call(document.querySelectorAll('.wall .tile,.gset .tile')),tiles=all,img=lb.querySelector('img'),cap=lb.querySelector('figcaption'),at=0,x0=null;
    /* only the photos the filter shows are stepped through */
    var grp=null;var vis=function(){return all.filter(function(t){return (!grp||t.closest('.gset,.wall')===grp)&&!t.hidden&&t.getClientRects().length})};
    var put=function(i){tiles=vis();at=(i+tiles.length)%tiles.length;var t=tiles[at];img.src=t.getAttribute('href');img.alt=t.querySelector('img').alt;cap.textContent=t.getAttribute('data-caption').replace(/&amp;/g,'&')+' ('+(at+1)+' of '+tiles.length+')'};
    all.forEach(function(t){t.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
      grp=t.closest('.gset,.wall');put(vis().indexOf(t));lb.showModal();document.documentElement.classList.add('lb-open');
      try{history.pushState({lb:1},'')}catch(x){}})});
    addEventListener('popstate',function(){if(lb.open)lb.close()});
    lb.querySelector('.lb-x').onclick=function(){lb.close()};
    lb.querySelector('.lb-prev').onclick=function(){put(at-1)};
    lb.querySelector('.lb-next').onclick=function(){put(at+1)};
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.tagName==='FIGURE')lb.close()});
    lb.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')put(at-1);if(e.key==='ArrowRight')put(at+1)});
    lb.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    lb.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50)put(at+(d<0?1:-1))});
    lb.addEventListener('close',function(){document.documentElement.classList.remove('lb-open');if(history.state&&history.state.lb)history.back()});
  }
})();

/* FAQ: smooth open and close, one answer open at a time (same as the home page).
   Answers stay in the HTML; native <details> still works without JS or with reduced motion. */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.faq details').forEach(function(d){
    var sum=d.querySelector('summary'),body=d.querySelector('p');
    sum.addEventListener('click',function(e){
      if(reduce||!body.animate)return;
      e.preventDefault();
      if(d._a){d._a.cancel();d._a=null}
      var opening=!d.open,ease='cubic-bezier(.2,.7,.2,1)';
      if(opening){
        document.querySelectorAll('.faq details[open]').forEach(function(o){if(o!==d&&!o.classList.contains('closing'))o.querySelector('summary').click()});
        d.open=true;var h=body.offsetHeight,mt=getComputedStyle(body).marginTop;
        body.style.overflow='hidden';
        d._a=body.animate([{height:'0px',opacity:0,marginTop:'0px',transform:'translateY(-8px)'},{height:h+'px',opacity:1,marginTop:mt,transform:'none'}],{duration:450,easing:ease});
        d._a.onfinish=function(){d._a=null;body.style.overflow=''};
        d._a.oncancel=function(){body.style.overflow=''};
      }else{
        var h2=body.offsetHeight,mt2=getComputedStyle(body).marginTop;
        d.classList.add('closing');body.style.overflow='hidden';
        d._a=body.animate([{height:h2+'px',opacity:1,marginTop:mt2,transform:'none'},{height:'0px',opacity:0,marginTop:'0px',transform:'translateY(-8px)'}],{duration:360,easing:ease});
        d._a.onfinish=function(){d.open=false;d.classList.remove('closing');d._a=null;body.style.overflow=''};
        d._a.oncancel=function(){body.style.overflow='';d.classList.remove('closing')};
      }
    });
  });
})();

/* Service detail "More about ..." panels: smooth open and close.
   Content stays in the HTML (readable by search engines); native <details> works without JS or with reduced motion. */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('details.sd-more').forEach(function(d){
    var sum=d.querySelector('summary'),body=d.querySelector('.sd-panel');
    sum.addEventListener('click',function(e){
      if(reduce||!body.animate)return;
      e.preventDefault();
      if(d._a){d._a.cancel();d._a=null}
      var ease='cubic-bezier(.2,.7,.2,1)';
      body.style.overflow='hidden';
      if(!d.open){
        d.open=true;var h=body.offsetHeight;
        d._a=body.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:500,easing:ease});
        d._a.onfinish=function(){d._a=null;body.style.overflow=''};
      }else{
        var h2=body.offsetHeight;d.classList.add('closing');
        d._a=body.animate([{height:h2+'px',opacity:1},{height:'0px',opacity:0}],{duration:380,easing:ease});
        d._a.onfinish=function(){d.open=false;d.classList.remove('closing');d._a=null;body.style.overflow=''};
      }
      d._a.oncancel=function(){body.style.overflow='';d.classList.remove('closing')};
    });
  });
})();

/* Services page: a card whose panel is ready (li.svpanel[data-ready]) opens it in a slide-in panel:
   a sheet from the bottom on phones, a side panel from the right on larger screens. The page never moves.
   Back button, Escape, the close button, a tap outside or a swipe down close it. Previous/next browse ready services.
   Cards without a ready panel go straight to WhatsApp. All panel text stays in the HTML for search engines. */
(function(){
  if(!document.querySelector('.svpanel'))return;
  if(typeof document.createElement('dialog').showModal!=='function'){document.documentElement.classList.add('no-sheet');return}
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ready=[].slice.call(document.querySelectorAll('.svpanel[data-ready]'));
  var dlg=document.createElement('dialog');dlg.className='sheet';dlg.setAttribute('aria-label','Service details');
  dlg.innerHTML='<div class="sheet-box"><div class="sheet-bar"><span class="sheet-grab" aria-hidden="true"></span>'+
    '<div class="sheet-nav"><button type="button" class="sheet-prev" aria-label="Previous service">&larr;</button><span class="sheet-count"></span><button type="button" class="sheet-next" aria-label="Next service">&rarr;</button></div>'+
    '<button type="button" class="sheet-close" aria-label="Close">&times;</button></div><div class="sheet-body"></div>'+
    '<div class="sheet-ask"><p class="sheet-proof"><span aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span> 5.0 on Google &middot; 10 years of events</p>'+
    '<div class="sheet-acts"><a class="sheet-wa" target="_blank" rel="noopener" href="#"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path transform="translate(7.1 7.1) scale(.42)" stroke-width="3.6" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span class="wa-full">Ask on WhatsApp</span><span class="wa-short" aria-hidden="true">Ask on WhatsApp</span></a>'+
    '<a class="sheet-call" href="tel:+447715389859" aria-label="Call Saino Events on 07715 389 859"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>Call</span></a></div></div>'+'</div>';
  document.body.appendChild(dlg);dlg.querySelector('.sheet-box').setAttribute('tabindex','-1');
  var box=dlg.querySelector('.sheet-box'),wa=dlg.querySelector('.sheet-wa'),body=dlg.querySelector('.sheet-body'),cur=null,pushed=false,closing=false,keepY=0,backPending=false,queued=null,hideT=0;
  if('scrollRestoration' in history)history.scrollRestoration='manual'; /* the page must not move when the panel closes */
  if(ready.length<2)dlg.querySelector('.sheet-nav').hidden=true;
  function cardFor(p){return document.querySelector('.sv-card[aria-controls="'+p.id+'"]')}
  // cards: ready ones open the panel, the rest go to WhatsApp
  document.querySelectorAll('.sv-card').forEach(function(c){
    var p=document.getElementById(c.getAttribute('aria-controls'));
    if(p&&p.hasAttribute('data-ready')){
      c.setAttribute('aria-haspopup','dialog');c.removeAttribute('aria-expanded');
      c.addEventListener('click',function(e){e.preventDefault();open(p,true)});
      var warm=function(){var im=p.querySelector('.sd-photo img');if(im&&im.loading==='lazy')im.loading='eager'};
      c.addEventListener('pointerenter',warm);c.addEventListener('touchstart',warm,{passive:true});c.addEventListener('focus',warm);
    }else if(p){
      var ask=p.querySelector('.sd-ask a');
      c.removeAttribute('aria-controls');c.removeAttribute('aria-expanded');
      if(ask){c.href=ask.href;c.target='_blank';c.rel='noopener'}
      var cue=c.querySelector('.sv-cue');if(cue){cue.textContent='Ask about this';cue.classList.add('ask')}
    }
  });
  function show(p){
    if(cur){cur.appendChild(body.firstElementChild)}
    cur=p;var art=p.querySelector('.svdetail');body.appendChild(art);body.scrollTop=0;box.scrollTop=0;
    var grp=ready.filter(function(x){return x.parentNode===p.parentNode}),sec=p.closest('.svgroup,section'),gname=sec&&sec.querySelector('.sechead .eyebrow');
    var cnt=dlg.querySelector('.sheet-count'),gi=grp.indexOf(p);cnt.textContent=(gname?gname.textContent+' · ':'')+(gi+1)+' of '+grp.length;
    // say where the arrows go, and flag when the next one starts a new group
    var n=ready.length,i=ready.indexOf(p),nx=ready[(i+1)%n],pv=ready[(i-1+n)%n];
    var tt=function(x){var h=document.querySelector('.sv-card[aria-controls="'+x.id+'"] h3');return h?h.textContent.trim():x.id};
    var gn=function(x){var e=x.closest('.svgroup,section'),l=e&&e.querySelector('.sechead .eyebrow');return l?l.textContent.trim():''};
    var bn=dlg.querySelector('.sheet-next'),bp=dlg.querySelector('.sheet-prev');
    bn.setAttribute('aria-label','Next: '+tt(nx));bn.title='Next: '+tt(nx);bp.setAttribute('aria-label','Previous: '+tt(pv));bp.title='Previous: '+tt(pv);
    if(gi===grp.length-1&&gn(nx)&&gn(nx)!==gn(p)){var t=document.createElement('span');t.className='sheet-then';t.textContent='Next: '+gn(nx);cnt.appendChild(t)}
    var ask=body.querySelector('.sd-ask a');if(ask){wa.href=ask.href;wa.querySelector('.wa-full').textContent=ask.textContent+' on WhatsApp';wa.setAttribute('aria-label',ask.textContent+' on WhatsApp')}
    dlg.setAttribute('aria-labelledby',art.getAttribute('aria-labelledby'));
    fitWa();
  }
  /* use the short WhatsApp label when the full one does not fit on one line */
  function fitWa(){var f=wa.querySelector('.wa-full');wa.classList.remove('wa-tight');
    if(!dlg.open||!f.offsetWidth)return;var cs=getComputedStyle(wa),room=wa.getBoundingClientRect().right-parseFloat(cs.paddingRight);if(f.getBoundingClientRect().right>room+1)wa.classList.add('wa-tight')}
  window.addEventListener('resize',function(){if(dlg.open)fitWa()});
  function open(p,push){
    if(backPending){queued=p;return} /* a close is still undoing its history step: open this once it has */
    if(closing){clearTimeout(hideT);closing=false;dlg.classList.add('in')} /* opened again while sliding out: stay open */
    show(p);
    if(!dlg.open){
      keepY=window.scrollY;dlg.showModal();document.documentElement.classList.add('sheet-lock');fitWa();
      dlg.classList.add('in');
      /* play the slide-in with the Web Animations API, so it runs even if the browser has not drawn the panel yet */
      if(!reduce&&box.animate){var phone=matchMedia('(max-width:800px)').matches,ease='cubic-bezier(.4,0,.2,1)';
        box.style.transition='none';dlg.style.transition='none';
        var a1=box.animate([{transform:phone?'translateY(100%)':'translateX(100%)'},{transform:'none'}],{duration:450,easing:ease});
        dlg.animate([{backgroundColor:'rgba(2,31,21,0)'},{backgroundColor:'rgba(2,31,21,.55)'}],{duration:450,easing:'ease'});
        a1.onfinish=a1.oncancel=function(){box.style.transition='';dlg.style.transition=''}}
      box.focus({preventScroll:true});dlg.scrollLeft=0;dlg.scrollTop=0; /* opening focuses the panel; never let that scroll the dialog, or the slide is hidden */
    }
    if(push&&history.pushState){history.pushState({sv:p.id},'','#'+p.id);pushed=true}
    else if(history.replaceState)history.replaceState({sv:p.id},'','#'+p.id);
  }
  function finish(){
    if(dlg.open)dlg.close();clearTimeout(hideT);dlg.classList.remove('in');box.style.transform='';document.documentElement.classList.remove('sheet-lock');
    if(cur){cur.appendChild(body.firstElementChild);var c=cardFor(cur);cur=null;if(c)c.focus({preventScroll:true})}
    window.scrollTo(0,keepY);closing=false;
  }
  function hide(){ // animate out
    if(!dlg.open||closing)return;closing=true;dlg.classList.remove('in');box.style.transform='';
    if(reduce)finish();else hideT=setTimeout(finish,460);
  }
  function close(){ // from the close button, Escape, outside tap or swipe: undo our history entry if we added one
    if(pushed){pushed=false;backPending=true;history.back()}
    else{hide();if(history.replaceState)history.replaceState(null,'',location.pathname+location.search)}
  }
  window.addEventListener('popstate',function(e){
    if(backPending){backPending=false;if(queued){var q=queued;queued=null;open(q,true);return}}
    if(dlg.open)window.scrollTo(0,keepY);
    var id=e.state&&e.state.sv,p=id&&document.getElementById(id);
    if(p&&p.hasAttribute('data-ready')){open(p,false);return}
    pushed=false;hide();
  });
  dlg.querySelector('.sheet-close').addEventListener('click',close);
  dlg.addEventListener('cancel',function(e){e.preventDefault();close()});
  /* the browser can close the dialog itself (e.g. Escape pressed twice): tidy up the same way */
  dlg.addEventListener('close',function(){if(!document.documentElement.classList.contains('sheet-lock'))return;
    if(pushed){pushed=false;backPending=true;history.back()}else if(history.replaceState)history.replaceState(null,'',location.pathname+location.search);
    finish()});
  dlg.addEventListener('click',function(e){if(e.target===dlg)close()});
  function step(d){var i=ready.indexOf(cur);show(ready[(i+d+ready.length)%ready.length]);if(history.replaceState)history.replaceState({sv:cur.id},'','#'+cur.id)}
  dlg.querySelector('.sheet-prev').addEventListener('click',function(){step(-1)});
  dlg.querySelector('.sheet-next').addEventListener('click',function(){step(1)});
  // links inside the panel or elsewhere to #service: open it if ready, otherwise show its card
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||a.classList.contains('sv-card'))return;
    var p=document.getElementById(a.getAttribute('href').slice(1));if(!p||!p.classList.contains('svpanel'))return;
    e.preventDefault();
    if(p.hasAttribute('data-ready')){open(p,!dlg.open)}
    else{var card=null;
      document.querySelectorAll('.sv-item').forEach(function(li){if(li.nextElementSibling===p)card=li});
      var go=function(){if(!card)return;card.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});card.classList.add('flash');setTimeout(function(){card.classList.remove('flash')},1600)};
      if(dlg.open){close();setTimeout(go,450)}else go();
    }
  });
  // swipe down to close (phone sheet), only when the content is scrolled to the top
  var y0=null,dy=0;
  box.addEventListener('touchstart',function(e){if(box.scrollTop>0||!matchMedia('(max-width:800px)').matches){y0=null;return}y0=e.touches[0].clientY;dy=0;box.style.transition='none'},{passive:true});
  box.addEventListener('touchmove',function(e){if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);box.style.transform=dy?'translateY('+dy+'px)':''},{passive:true});
  box.addEventListener('touchend',function(){if(y0===null)return;box.style.transition='';if(dy>110)close();else box.style.transform='';y0=null});
  box.addEventListener('touchcancel',function(){if(y0===null)return;box.style.transition='';box.style.transform='';y0=null;dy=0});
  // arriving with #service in the address opens it
  function fromHash(){var id=location.hash.slice(1),p=id&&document.getElementById(id);if(p&&p.hasAttribute&&p.hasAttribute('data-ready'))open(p,false)}
  if(document.readyState==='complete')fromHash();else window.addEventListener('load',fromHash);
  window.addEventListener('hashchange',fromHash);
})();

/* Services page: jump buttons show the section in view; the row scrolls the active button into view; fade hint on phones */
(function(){
  var nav=document.querySelector('.jump');if(!nav||!('IntersectionObserver' in window))return;
  var ul=nav.querySelector('ul'),links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));
  var secs=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))}).filter(Boolean);

  function setActive(ids){var first=true;links.forEach(function(a){
    var on=ids.indexOf(a.getAttribute('href').slice(1))>-1;if(on&&!first)on='also';else if(on)first=false;
    if(on==='also'){a.setAttribute('aria-current','true');return}
    if(on){a.setAttribute('aria-current','true');var l=a.offsetLeft-ul.offsetLeft,r=l+a.offsetWidth;if(l<ul.scrollLeft||r>ul.scrollLeft+ul.clientWidth)ul.scrollLeft=Math.max(0,l-16)}
    else a.removeAttribute('aria-current')})}
  /* the section being read is the one under a line a quarter of the way down the screen, below the sticky bars */
  var tick=false;
  function pick(){tick=false;var jb=nav.getBoundingClientRect().bottom,line=jb+(window.innerHeight-jb)*0.25,cur=[];
    /* if two groups ever sit side by side, both buttons are lit */
    secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=line&&r.bottom>line)cur.push(s.id)});
    if(cur.length)setActive(cur);else links.forEach(function(a){a.removeAttribute('aria-current')})}
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(pick)}},{passive:true});
  window.addEventListener('resize',pick);pick();
  function end(){nav.classList.toggle('at-end',ul.scrollLeft+ul.clientWidth>=ul.scrollWidth-4)}
  ul.addEventListener('scroll',end,{passive:true});window.addEventListener('resize',end);end();
})();
/* floating call/WhatsApp buttons: on pages with an opening section, show them once the visitor scrolls past it */
(function(){
  var fab=document.querySelector('.fab'),hero=document.querySelector('.pagehero');
  if(!fab||!hero||!('IntersectionObserver' in window))return;
  fab.classList.add('fab-wait');
  new IntersectionObserver(function(es){es.forEach(function(e){fab.classList.toggle('on',!e.isIntersecting)})},{rootMargin:'0px 0px -35% 0px'}).observe(hero);
})();

/* Services: cards in the same row fade in one after another, 0.12s apart, like the home page.
   Rows are worked out from where the cards sit, because the number per row changes with the screen. */
(function(){
  var lists=document.querySelectorAll('.svlist');if(!lists.length)return;
  /* two groups side by side count as one row, so the four cards fade in left to right */
  var boxes=[].filter.call(lists,function(ul){return !ul.closest('.duo')}).concat([].slice.call(document.querySelectorAll('.duo')));
  function stagger(){boxes.forEach(function(ul){var top=null,i=0;
    [].forEach.call(ul.querySelectorAll('.svlist>li.sv-item'),function(li){
      var y=Math.round(li.getBoundingClientRect().top+window.scrollY);if(y!==top){top=y;i=0}
      li.style.transitionDelay=Math.min(i,3)*0.12+'s';i++})})}
  stagger();var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(stagger,200)});
})();

/* Weddings page (11 Dec 2026): opening film loads after the page (upright cut on tall screens), with a pause button;
   gallery filter buttons show one look at a time. */
(function(){
  var wh=document.querySelector('.wh');
  if(wh){
    var v=wh.querySelector('video'),b=wh.querySelector('.wh-pause');
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var save=navigator.connection&&navigator.connection.saveData;
    if(v&&!reduce&&!save){
      var start=function(){
        var tall=matchMedia('(max-aspect-ratio:1/1)').matches,av1=v.canPlayType('video/mp4; codecs="av01.0.05M.08"')&&v.getAttribute(tall?'data-port-av1':'data-land-av1');
        v.src=av1||v.getAttribute(tall?'data-port':'data-land');
        v.addEventListener('playing',function(){wh.classList.add('playing')},{once:true});
        var p=v.play();if(p&&p.catch)p.catch(function(){});
        b.hidden=false;
        var sync=function(){var off=v.paused;wh.classList.toggle('paused',off);b.setAttribute('aria-label',off?'Play the background video':'Pause the background video')};
        v.addEventListener('play',sync);v.addEventListener('pause',sync);
        b.addEventListener('click',function(){wh.userPaused=!v.paused;if(v.paused){var q=v.play();if(q&&q.catch)q.catch(function(){})}else v.pause()});
        /* pause when scrolled away, resume when back (unless the visitor paused it) */
        if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){
          if(e.isIntersecting){if(!wh.userPaused){var q=v.play();if(q&&q.catch)q.catch(function(){})}}else if(!v.paused)v.pause()})},{threshold:.15}).observe(wh);
      };
      if(document.readyState==='complete')start();else addEventListener('load',start);
    }
  }
  var f=document.querySelector('.wfilter'),wall=document.getElementById('wall');
  if(f&&wall){
    var bs=[].slice.call(f.querySelectorAll('button')),ts=[].slice.call(wall.querySelectorAll('.tile'));
    bs.forEach(function(b){b.addEventListener('click',function(){
      var k=b.getAttribute('data-f');
      bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      ts.forEach(function(t){t.hidden=!(k==='all'||t.getAttribute('data-cat')===k);t.classList.add('in');t.style.transitionDelay='0s'});
    })});
  }
})();

/* Gallery page: "Show all" opens the rest of a long group */
(function(){
  document.querySelectorAll('.gmore .btn').forEach(function(b){
    var set=b.closest('section').querySelector('.gset'),n=b.getAttribute('data-all');
    b.addEventListener('click',function(){var open=set.classList.toggle('open');b.setAttribute('aria-expanded',open);b.textContent=open?'Show fewer photos':'Show all '+n+' photos';
      if(open)set.querySelectorAll('.tile.more').forEach(function(t){t.classList.add('in')})});
  });
})();
