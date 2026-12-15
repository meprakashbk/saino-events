/* Services drop-down: opens on hover and keyboard focus (CSS), and with the small arrow button for touch and screen readers */
(function(){
  var items=[].slice.call(document.querySelectorAll('header nav li.has-sub'));
  if(!items.length)return;
  function close(li,focus){li.classList.remove('open');var b=li.querySelector('.sub-toggle');if(b){b.setAttribute('aria-expanded','false');if(focus)b.focus()}}
  items.forEach(function(li){
    var b=li.querySelector('.sub-toggle');if(!b)return;
    b.addEventListener('click',function(e){e.stopPropagation();li.classList.remove('esc');var o=!li.classList.contains('open');items.forEach(function(x){close(x)});if(o){li.classList.add('open');b.setAttribute('aria-expanded','true')}});
    li.addEventListener('keydown',function(e){if(e.key==='Escape'&&(li.classList.contains('open')||li.matches(':focus-within,:hover'))){e.stopPropagation();close(li,true);li.classList.add('esc')}});
    li.addEventListener('focusout',function(e){if(!li.contains(e.relatedTarget))li.classList.remove('esc')});
    li.addEventListener('mouseleave',function(){li.classList.remove('esc')});
  });
  document.addEventListener('click',function(e){items.forEach(function(li){if(!li.contains(e.target))close(li)})});
})();
