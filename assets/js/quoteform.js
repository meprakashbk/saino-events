/* Quotation form, shared by the home page and the Contact page (both carry the same form markup, id "enq": edit fields in both). The launch address below is set here once for both. A quick form comes first (package, name, phone, email, event, date, venue);
   "Add more details" opens the full 4-step version. Nothing is sent until ENQUIRY_ENDPOINT is set. */
(function(){
  var f=document.getElementById('enq'),steps=[].slice.call(f.querySelectorAll('fieldset')),i=0,mode='quick',bars=f.querySelectorAll('.fbar span');
  var back=document.getElementById('fback'),next=document.getElementById('fnext'),send=document.getElementById('fsend'),more=document.getElementById('fmore'),note=document.getElementById('fnote'),done=document.getElementById('fdone'),consentBox=document.getElementById('fconsent'),fq=document.getElementById('fq');
  /* the element that owns an error: the field itself, or the chip group for radio choices */
  function target(n){var el=f.elements[n];if(!el)return null;if(el.tagName)return el;var r=f.querySelector('input[name="'+n+'"]');return r?r.closest('[role="group"]'):null}
  /* name chip groups by their visible label; link every error message to its field so screen readers announce it */
  [].slice.call(f.querySelectorAll('.grp')).forEach(function(g,k){var gl=g.querySelector('.gl'),ch=g.querySelector('[role="group"]');if(gl&&ch){gl.id=f.id+'-gl-'+k;ch.setAttribute('aria-labelledby',gl.id);if(gl.textContent.indexOf('*')>-1)ch.setAttribute('aria-required','true')}});
  [].slice.call(f.querySelectorAll('.err[data-for]')).forEach(function(e){var n=e.getAttribute('data-for'),t=target(n);e.id=f.id+'-err-'+n;if(t){var d=t.getAttribute('aria-describedby');t.setAttribute('aria-describedby',(d?d+' ':'')+e.id)}});
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  var today=iso(new Date()),far=(new Date().getFullYear()+5)+'-12-31';f.date.min=today;f.mdate.min=today;f.date.max=far;f.mdate.max=far;
  var sending=false;
  /* package and extras: names, prices and contents are read from the package cards, so they are edited in one place */
  var pick=document.getElementById('fpick'),info=document.getElementById('pinfo'),summary=document.getElementById('qpkg'),addons=[].slice.call(document.querySelectorAll('.addon')),plans={};
  [].slice.call(document.querySelectorAll('.plan')).forEach(function(c){var name=c.querySelector('h3').textContent.trim();
    plans[name]={from:c.querySelector('.from').textContent.replace(/from/i,'').trim(),lead:c.querySelector('.lead-in').textContent.trim(),items:[].slice.call(c.querySelectorAll('li')).map(function(l){return l.textContent})}});
  [].slice.call(f.pkg.options).forEach(function(o){var k=plans[o.text];if(k){o.value=o.text}});
  var line=document.getElementById('fchoice'),change=document.getElementById('fchange'),opened=false;
  change.addEventListener('click',function(){opened=!opened;choice();if(opened)f.pkg.focus()});
  function choice(){
    var name=f.pkg.value,k=plans[name],extras=vals('extra');
    info.hidden=!k;info.textContent='';
    if(k){var h=document.createElement('p');h.textContent=k.lead==='Included'?'Included':k.lead+':';var ul=document.createElement('ul');k.items.forEach(function(t){var li=document.createElement('li');li.textContent=t;ul.appendChild(li)});info.appendChild(h);info.appendChild(ul)}
    var parts=[];if(name)parts.push(name);if(extras)parts.push('Extras: '+extras);
    summary.textContent='Your choice: '+parts.join('. ');
    /* quick form: one line until the visitor asks to change it */
    pick.classList.toggle('collapsed',mode==='quick'&&!opened);
    var lp=[];if(name)lp.push('Collection: '+name);if(extras)lp.push('Extras: '+extras);
    line.textContent=lp.join('. ');
    /* quick form: nothing to show until a package or extra is chosen; "Add more details" holds the choices */
    if(mode==='quick')pick.hidden=!done.hidden||(!parts.length&&!opened);
    change.textContent=opened?'Done':parts.length?'Change':'Add';change.setAttribute('aria-expanded',opened);
    summary.hidden=mode==='quick'||i===2||!parts.length||!done.hidden;
  }
  /* the ticks under the packages and in the form are the same choice */
  addons.forEach(function(a){a.addEventListener('change',function(){var b=f.querySelector('[name=extra][value="'+a.value+'"]');b.checked=a.checked;choice()})});
  f.addEventListener('change',function(e){
    if(e.target.name==='extra')addons.forEach(function(a){if(a.value===e.target.value)a.checked=e.target.checked});
    if(e.target.name==='extra'||e.target.name==='pkg')choice();
  });
  /* an error disappears as soon as its field is changed */
  function unflag(e){var n=e.target.name;if(n==='flex')n='date';if(n)err(n,'')}
  f.addEventListener('input',unflag);f.addEventListener('change',unflag);
  function err(n,m){var e=f.querySelector('.err[data-for="'+n+'"]');if(e){e.textContent=m||'';e.classList.toggle('on',!!m)}var t=target(n);if(t){if(m)t.setAttribute('aria-invalid','true');else t.removeAttribute('aria-invalid');if(t.classList)t.classList.toggle('bad',!!m)}}
  function chk(n){return !!f.querySelector('input[name="'+n+'"]:checked')}
  /* k = step index; name, phone number and email are required */
  function valid(k){
    var ok=true,first=null;function bad(n,m){err(n,m);ok=false;if(!first)first=target(n)}
    if(k===0){
      ['name','email','phone'].forEach(function(n){err(n,'')});
      if(!f.name.value.trim())bad('name','Please enter your name.');
      var em=f.email.value.trim(),ph=f.phone.value.trim();
      if(!ph)bad('phone','Please add a phone or WhatsApp number.');
      else if(!/^[+()\d\s.-]+$/.test(ph)||ph.replace(/\D/g,'').length<7)bad('phone','That number does not look right. Please check it.');
      if(!em)bad('email','Please add an email address we can reply to.');
      else if(!/^\S+@\S+\.\S+$/.test(em))bad('email','That email does not look right. Please check it.');
    }
    if(k===1){
      ['type','date','heard'].forEach(function(n){err(n,'')});
      if(f.date.value&&(f.date.value.length>10||f.date.value>far))bad('date','Please check the year of your event.');
      else if(f.date.value&&f.date.value<today)bad('date','That date has passed. Please choose a date from today onwards.');
    }
    if(k===3){
      err('mdate','');
      if(f.mdate.value&&f.mdate.value<today)bad('mdate','Please choose a day from today onwards.');
      else if(f.mdate.value&&f.date.value&&f.mdate.value>f.date.value)bad('mdate','Please choose a day before your event.');
    }
    if(first&&first.focus)first.focus();return ok;
  }
  /* quick form: later step checked first so focus lands on the earliest field with a problem */
  function validQuick(){var ok1=valid(1),ok0=valid(0);return ok0&&ok1}
  /* steps are different lengths: after each change, bring the top of the form back under the header, so the visitor never lands halfway down a short step or is left below a long one */
  function bring(){
    var r=f.getBoundingClientRect();
    if(r.top<80||r.bottom>window.innerHeight)f.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  }
  function quickView(focus){
    mode='quick';i=0;f.classList.add('quick');
    ferr.parentNode.insertBefore(pick,ferr);
    steps.forEach(function(s,k){s.hidden=k>0});
    back.hidden=true;next.hidden=true;send.hidden=false;more.hidden=false;consentBox.hidden=false;fq.hidden=false;
    choice();if(focus){f.name.focus({preventScroll:true});bring()}
  }
  function show(n,focus){
    mode='full';f.classList.remove('quick');fq.hidden=true;more.hidden=true;
    i=n;steps.forEach(function(s,k){s.hidden=k!==n});
    steps[2].insertBefore(pick,steps[2].querySelector('legend').nextSibling);pick.hidden=false;choice();
    bars.forEach(function(b,k){b.classList.toggle('on',k<n)});
    note.textContent='Step '+n+' of 3 · '+steps[n].dataset.title;
    back.hidden=false;back.textContent='Back';next.hidden=n===3;send.hidden=n!==3;consentBox.hidden=n!==3;
    /* move focus to the new step's heading so keyboard and screen-reader users land in the right place */
    if(focus){var lg=steps[n].querySelector('legend');if(lg){lg.setAttribute('tabindex','-1');lg.focus({preventScroll:true})}bring()}
  }
  next.onclick=function(){if(i===1||valid(i))show(i+1,true)};
  back.onclick=function(){if(i<=1)quickView(true);else show(i-1,true)};
  /* "Add more details" carries on from the short form: what is already answered is not asked again, so the short form must be complete first */
  more.onclick=function(){if(validQuick())show(1,true)};
  var dateEnter=false;
  f.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.type==='date'){dateEnter=true;setTimeout(function(){dateEnter=false},300)}
    if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'&&e.target.type!=='radio'&&e.target.type!=='date'){e.preventDefault();if(mode==='quick'||i===3){if(f.requestSubmit)f.requestSubmit();else send.click()}else next.click()}});
  function vals(n){return [].slice.call(f.querySelectorAll('input[name="'+n+'"]:checked')).map(function(x){return x.value}).join(', ')}
  /* ===== LAUNCH: set this to the CRM address that stores the enquiry and sends the emails. =====
     While it is empty nothing is sent and the thank-you screen says it is a preview copy. */
  var ENQUIRY_ENDPOINT='';
  var TERMS_VERSION='draft-2026-12-14-a';/* change whenever terms.html changes */
  var ferr=document.getElementById('ferr'),sendLabel=send.textContent;
  function payload(){
    var d={form:mode,sentAt:new Date().toISOString(),page:location.href.split('#')[0]};
    ['name','partner','email','phone','type','date','venue','guests','pkg','budget','style','inspo','msg','mdate','mtime','heard'].forEach(function(n){d[n]=f[n].value.trim()});
    d.flexibleDate=f.flex.checked;d.replyBy=vals('contact');d.venueBooked=vals('booked');d.services=vals('svc');d.meeting=vals('meet');
    d.pkgFrom=plans[f.pkg.value]?plans[f.pkg.value].from:'';d.extras=vals('extra');
    d.termsText=f.querySelector('.fterms').textContent.trim();
    d.termsVersion=TERMS_VERSION;
    return d;
  }
  /* what was typed stays in this tab only, so a reload does not lose it */
  var DRAFT='saino-enquiry';
  function keep(){
    if(!done.hidden)return;var v={},any=false;
    [].slice.call(f.elements).forEach(function(e){if(!e.name||e.name==='website')return;
      if(e.type==='checkbox'||e.type==='radio'){if(e.checked){(v[e.name]=v[e.name]||[]).push(e.value);any=true}}else if(e.value){v[e.name]=e.value;any=true}});
    try{if(any)sessionStorage.setItem(DRAFT,JSON.stringify({v:v,step:mode==='full'?i:-1}));else sessionStorage.removeItem(DRAFT)}catch(x){}
  }
  function forget(){try{sessionStorage.removeItem(DRAFT)}catch(x){}}
  function restore(){
    var d;try{d=JSON.parse(sessionStorage.getItem(DRAFT))}catch(x){}if(!d||!d.v)return;
    [].slice.call(f.elements).forEach(function(e){if(!e.name||e.name==='website')return;var w=d.v[e.name];
      if(e.type==='checkbox'||e.type==='radio')e.checked=!!w&&w.indexOf(e.value)>-1;else if(w)e.value=w});
    addons.forEach(function(a){a.checked=f.querySelector('[name=extra][value="'+a.value+'"]').checked});
    if(d.step>0)show(d.step,false);else choice();
  }
  f.addEventListener('input',keep);f.addEventListener('change',keep);addEventListener('pagehide',keep);
  function recap(){
    var d=f.date.value.split('-'),when=d.length===3?new Date(d[0],d[1]-1,d[2]).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'date still to be decided';
    var k=plans[f.pkg.value],extras=vals('extra'),hasDate=d.length===3,first=[];
    if(f.type.value)first.push(f.type.value);
    if(hasDate)first.push(when+(f.flex.checked?' (flexible)':''));
    var parts=first.length?[first.join(', ')]:[];
    if(f.pkg.value)parts.push(f.pkg.value);if(extras)parts.push('Extras: '+extras);
    /* type, date and collection are all optional: say something sensible when none were given */
    if(!parts.length)return 'We have your details and will ask about your event when we reply.';
    return 'You asked about: '+parts.join('. ')+'.';
  }
  function showDone(){
    forget();document.getElementById('dsum').textContent=recap();
    document.getElementById('dname').textContent=f.name.value.trim().split(' ')[0];
    document.getElementById('dpreview').hidden=!!ENQUIRY_ENDPOINT;
    steps.forEach(function(s){s.hidden=true});back.hidden=next.hidden=send.hidden=more.hidden=true;f.querySelector('.fnav').hidden=true;note.hidden=true;consentBox.hidden=true;fq.hidden=true;pick.hidden=true;summary.hidden=true;
    bars.forEach(function(b){b.classList.add('on')});done.hidden=false;done.querySelector('h3').setAttribute('tabindex','-1');done.querySelector('h3').focus({preventScroll:true});bring();
  }
  function failed(){sending=false;send.removeAttribute('aria-disabled');send.textContent=sendLabel;ferr.hidden=false}
  f.addEventListener('submit',function(e){
    if(dateEnter){e.preventDefault();return}
    e.preventDefault();if(sending)return;if(mode==='quick'?!validQuick():!valid(3))return;
    sending=true;send.setAttribute('aria-disabled','true');ferr.hidden=true;
    if(!ENQUIRY_ENDPOINT||f.website.value){showDone();return}
    send.textContent='Sending…';
    /* sent as text so a simple script endpoint accepts it without a pre-flight request */
    var stop=window.AbortController?new AbortController():null,timer=setTimeout(function(){if(stop)stop.abort()},20000);
    fetch(ENQUIRY_ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload()),signal:stop?stop.signal:undefined})
      /* thank-you only when the receiver answers {"ok":true}: an error page or a refusal must not look sent */
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(j){clearTimeout(timer);if(!j||j.ok!==true)throw new Error('not saved');send.textContent=sendLabel;showDone()})
      .catch(function(){clearTimeout(timer);failed()});
  });
  function again(){
    forget();f.reset();opened=false;ferr.hidden=true;sending=false;send.removeAttribute('aria-disabled');done.hidden=true;note.hidden=false;f.querySelector('.fnav').hidden=false;
    [].slice.call(f.querySelectorAll('.err')).forEach(function(e){e.classList.remove('on');e.textContent=''});
    [].slice.call(f.querySelectorAll('[aria-invalid]')).forEach(function(x){x.removeAttribute('aria-invalid');if(x.classList)x.classList.remove('bad')});
  }
  document.getElementById('dnew').onclick=function(){again();addons.forEach(function(a){a.checked=false});quickView(true)};
  /* an enquire button under the packages puts that package in the form, even after an enquiry was sent */
  [].slice.call(document.querySelectorAll('[data-pkg]')).forEach(function(a){a.addEventListener('click',function(){
    if(!done.hidden){again();quickView(false)}
    f.pkg.value=a.getAttribute('data-pkg');
    addons.forEach(function(x){f.querySelector('[name=extra][value="'+x.value+'"]').checked=x.checked});
    choice();
  })});
  quickView(false);restore();
})();
