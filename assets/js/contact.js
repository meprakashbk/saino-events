/* Contact page: the short "Ask a question" form (this file) and the "Request a quotation" form (same form as the home page, in quoteform.js). Nothing is sent until the launch addresses are set: ENQUIRY_ENDPOINT below, and ENQUIRY_ENDPOINT in quoteform.js (the same address). */
(function(){
  var f=document.getElementById('ctform');if(!f)return;
  /* ===== LAUNCH: set this to the same CRM address as the home page form. While empty, nothing is sent and the thank-you says it is a preview copy. ===== */
  var ENQUIRY_ENDPOINT='';
  var TERMS_VERSION='draft-2026-12-14-a';
  var send=document.getElementById('ctsend'),fail=document.getElementById('ctfail'),done=document.getElementById('ctdone'),sending=false,label=send.textContent,box=document.getElementById('ctbox'),enq=document.getElementById('enq');
  /* "Ask a question" (the default) is the short form here. "Request a quotation" shows the home page's quotation form instead; name, phone and email carry across so nothing is typed twice */
  function isQuote(){var q=box.querySelector('input[name="intent"]:checked');return !!q&&q.value==='Request a quotation'}
  function carry(from,to){['name','phone','email'].forEach(function(n){var a=from.elements[n],b=to.elements[n];if(a&&b&&a.value&&!b.value){b.value=a.value;b.dispatchEvent(new Event('input',{bubbles:true}))}})}
  function intentView(){var on=isQuote();if(on)carry(f,enq);else carry(enq,f);f.hidden=on;enq.hidden=!on}
  [].slice.call(box.querySelectorAll('input[name="intent"]')).forEach(function(r){r.addEventListener('change',intentView)});
  /* the "Get a quotation" buttons on every page open this form with "Request a quotation" already chosen */
  function chooseQuote(){var r=box.querySelector('input[name="intent"][value="Request a quotation"]');if(r&&!r.checked){r.checked=true;intentView()}}
  if(/[?&]intent=quote(&|$)/.test(location.search))chooseQuote();
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="intent=quote"]');if(!a)return;e.preventDefault();chooseQuote();var m=document.getElementById('message');if(m)m.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});var n=(isQuote()?enq:f).querySelector('input[name="name"]');if(n)n.focus({preventScroll:true});var nv=document.getElementById('nav');if(nv&&nv.classList.contains('open')){nv.classList.remove('open');var bb=document.getElementById('burger');if(bb)bb.setAttribute('aria-expanded','false')}});
  /* where the visitor came from: the site's name only, plus any campaign tags in the address; nothing else is read */
  function source(){
    var s={},q={};try{q=new URLSearchParams(location.search)}catch(e){}
    ['utm_source','utm_medium','utm_campaign'].forEach(function(k){var v=q.get&&q.get(k);if(v)s[k]=v.slice(0,80)});
    try{if(document.referrer){var u=new URL(document.referrer);if(u.hostname&&u.hostname!==location.hostname)s.referrer=u.hostname.slice(0,80)}}catch(e){}
    return s;
  }
  var msgs={name:'Please add your name, so we know who to reply to.',phone:'Please add a phone or WhatsApp number.',email:'Please add an email address we can reply to.',emailbad:'That email address does not look right. Please check it.',msg:'Please type your question.',phonebad:'That number looks too short. Please check it.'};
  function mark(n,m){var e=f.querySelector('.err[data-for="'+n+'"]'),i=f[n];if(!e)return;if(m){e.textContent=m;e.classList.add('on');i.setAttribute('aria-invalid','true');i.classList.add('bad')}else{e.textContent='';e.classList.remove('on');i.removeAttribute('aria-invalid');i.classList.remove('bad')}}
  function valid(){
    var bad=null;
    function chk(n,m){if(m){mark(n,m);if(!bad)bad=f[n]}else mark(n,'')}
    var name=f.name.value.trim(),phone=f.phone.value.trim(),email=f.email.value.trim();
    chk('name',name?'':msgs.name);
    chk('phone',!phone?msgs.phone:(phone.replace(/\D/g,'').length<7?msgs.phonebad:''));
    chk('email',!email?msgs.email:(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)?'':msgs.emailbad));
    chk('msg',!f.msg.value.trim()?msgs.msg:'');
    if(bad){bad.focus()}return !bad;
  }
  ['name','phone','email','msg'].forEach(function(n){f[n].addEventListener('input',function(){if(f[n].classList.contains('bad'))mark(n,'')})});
  function payload(){
    var d={form:'contact',sentAt:new Date().toISOString(),page:location.href.split('#')[0]};
    ['name','email','phone','msg'].forEach(function(n){d[n]=f[n].value.trim()});
    d.intent='Ask a question';d.source=source();
    d.termsText=f.querySelector('.ctterms').textContent.trim();d.termsVersion=TERMS_VERSION;return d;
  }
  function showDone(){
    document.getElementById('ctname').textContent=f.name.value.trim().split(' ')[0];
    document.getElementById('ctprev').hidden=!!ENQUIRY_ENDPOINT;
    f.hidden=true;done.hidden=false;var h=done.querySelector('h2');h.setAttribute('tabindex','-1');h.focus();
  }
  f.addEventListener('submit',function(e){
    e.preventDefault();if(sending)return;if(!valid())return;
    sending=true;send.setAttribute('aria-disabled','true');fail.hidden=true;
    if(!ENQUIRY_ENDPOINT||f.website.value){showDone();return}
    send.textContent='Sending…';
    var stop=window.AbortController?new AbortController():null,timer=setTimeout(function(){if(stop)stop.abort()},20000);
    fetch(ENQUIRY_ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload()),signal:stop?stop.signal:undefined})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(j){clearTimeout(timer);if(!j||j.ok!==true)throw new Error('not saved');send.textContent=label;showDone()})
      .catch(function(){clearTimeout(timer);sending=false;send.removeAttribute('aria-disabled');send.textContent=label;fail.hidden=false});
  });
  intentView();
  document.getElementById('ctagain').addEventListener('click',function(){f.reset();sending=false;send.removeAttribute('aria-disabled');intentView();done.hidden=true;f.hidden=false;f.name.focus()});
})();
