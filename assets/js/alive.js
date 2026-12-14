
/* ===== alive layer v1: moving cover, pointer tilt, section choreography ===== */
(function(){
  var LAT="Layali", AR="لَيالي";
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!document.getElementById('gfont')){
    var p=document.createElement('link');p.rel='preconnect';p.href='https://fonts.gstatic.com';p.crossOrigin='anonymous';document.head.appendChild(p);
    var l=document.createElement('link');l.id='gfont';l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Reem+Kufi:wght@500;600;700&family=Amiri:wght@400;700&family=Playfair+Display:ital,wght@1,600;1,700&family=Inter:wght@400;500;600&display=swap';
    document.head.appendChild(l);
  }
  window.__AZWM=function(C){var l=(C&&C.latin)||"",a=(C&&C.name)||"";return '<span class="azw" style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;gap:3px"><b style="font-family:\'Playfair Display\',Georgia,serif;font-style:italic;font-weight:700;font-size:clamp(42px,7.6vw,80px);letter-spacing:.5px;line-height:1;display:block">'+l+'</b><em style="font-family:\'Reem Kufi\',Tajawal,sans-serif;font-style:normal;font-weight:600;font-size:clamp(18px,2.7vw,27px);line-height:1.5;padding-bottom:.06em;display:block;opacity:.95">'+a+'</em></span>'};
  function wm(cls){return '<span class="azw '+(cls||'')+'"><b>'+LAT+'</b><em>'+AR+'</em></span>'}
  var V=['a','b','c','d'], secs=[];
  if(!document.getElementById("azstyle")){var st=document.createElement("style");st.id="azstyle";st.textContent=".brand .azw,.brand-logo .azw{display:inline-flex!important;flex-direction:column!important;align-items:center!important;line-height:1!important;gap:3px!important}.brand .azw b,.brand-logo .azw b{font-family:\"Playfair Display\",Georgia,serif!important;font-style:italic!important;font-weight:700!important;font-size:24px!important;letter-spacing:.4px!important;line-height:1!important;display:block!important}.brand .azw em,.brand-logo .azw em{font-family:\"Reem Kufi\",Tajawal,sans-serif!important;font-style:normal!important;font-weight:600!important;font-size:13px!important;line-height:1.5!important;display:block!important;opacity:.92!important}";document.head.appendChild(st);}
  function swap(){
    var m=document.querySelectorAll('.st-mark');
    for(var i=0;i<m.length;i++){
      if(m[i].querySelector('svg')||m[i].querySelector('img')||!m[i].querySelector('.azw')){ m[i].innerHTML=wm(); m[i].setAttribute('aria-label',AR); }
    }
    var b=document.querySelectorAll('.brand-logo');
    for(var j=0;j<b.length;j++){
      if(b[j].querySelector('svg')||b[j].querySelector('img')||!b[j].querySelector('.azw')){ b[j].innerHTML=wm(); }
    }
  }

  /* keep the drawn svg from coming back: watch the mark and the header */
  function watch(){
    if(!('MutationObserver' in window)) return;
    var mo=new MutationObserver(function(){ swap(); });
    ['.st-mark','.brand-logo'].forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(n){
        if(n.dataset.azw2) return; n.dataset.azw2='1';
        mo.observe(n,{childList:true,subtree:true});
      });
    });
  }
  function choreo(){
    var all=document.querySelectorAll('section');
    secs=[];
    for(var i=0;i<all.length;i++){
      var s=all[i], c=' '+s.className+' ';
      if(/ st-hero | pm-stage | showcase | st-decon | pm-reel /.test(c)) { secs.push(s); continue; } // pinned/own motion
      if(!s.dataset.az){ s.dataset.az='1'; s.classList.add('az-io','v-'+V[i%4]); }
      secs.push(s);
    }
    var g=document.querySelectorAll('.st-row,.grid,.st-cats .st-row');
    for(var k=0;k<g.length;k++){ if(g[k].dataset.azs) continue; g[k].dataset.azs='1'; g[k].classList.add('az-stag');
      var kids=g[k].children; for(var z=0;z<kids.length;z++){ kids[z].style.transitionDelay=(Math.min(z,9)*70)+'ms'; } }
    io();
  }
  var obs=null;
  function io(){
    if(!('IntersectionObserver' in window)){ [].forEach.call(document.querySelectorAll('.az-io,.az-stag'),function(e){e.classList.add('in')}); return; }
    if(obs) obs.disconnect();
    obs=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); obs.unobserve(e.target); } }); },{threshold:.12,rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(document.querySelectorAll('.az-io:not(.in),.az-stag:not(.in)'),function(e){ obs.observe(e); });
  }
  /* pointer tilt: only on cards whose transform is free */
  function tilt(){
    if(matchMedia('(pointer:coarse)').matches||reduce) return;
    var c=document.querySelectorAll('.card,.st-cats .st-row > *,.grid > a,.st-float');
    [].forEach.call(c,function(el){
      if(el.dataset.azt) return; el.dataset.azt='1';
      if(getComputedStyle(el).transform!=='none') return;
      el.classList.add('az-tilt');
      el.addEventListener('pointermove',function(ev){
        var r=el.getBoundingClientRect();
        var dx=(ev.clientX-r.left)/r.width-.5, dy=(ev.clientY-r.top)/r.height-.5;
        el.style.transform='perspective(760px) rotateY('+(dx*9).toFixed(2)+'deg) rotateX('+(-dy*9).toFixed(2)+'deg) translateZ(6px)';
      });
      el.addEventListener('pointerleave',function(){ el.style.transform=''; });
    });
  }
  /* moving cover: wordmark scales and lifts, glow drifts */
  var mark=null, glow=null, raf=null;
  function onScroll(){
    if(raf) return;
    raf=requestAnimationFrame(function(){
      raf=null;
      if(reduce) return;
      var y=scrollY||pageYOffset;
      if(!mark) mark=document.querySelector('.st-mark');
      if(!glow) glow=document.querySelector('.st-glow');
      if(mark && y<innerHeight*1.6){ var t=Math.min(1,y/(innerHeight||1)); mark.style.transform='translate3d(0,'+(t*-46).toFixed(1)+'px,0) scale('+(1+t*.14).toFixed(3)+')'; mark.style.opacity=(1-t*.55).toFixed(3); }
      if(glow && y<innerHeight*2){ glow.style.transform='translate3d(0,'+(y*.18).toFixed(1)+'px,0) scale('+(1+Math.min(y,innerHeight)/innerHeight*.2).toFixed(3)+')'; }
    });
  }
  function boot(){ swap(); watch(); choreo(); tilt(); onScroll(); }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',function(){ mark=null; glow=null; },{passive:true});
  addEventListener('hashchange',function(){ setTimeout(function(){ swap(); watch(); choreo(); tilt(); },120); });
  setInterval(function(){ swap(); watch(); choreo(); },700);
})();
