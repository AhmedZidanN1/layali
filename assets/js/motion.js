(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.createElement('div'); bar.id='sprog'; bar.innerHTML='<i></i>';
  document.body.appendChild(bar); var fill = bar.firstChild;
  function prog(){
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h>0 ? Math.min(1, Math.max(0, scrollY/h)) : 0;
    fill.style.width = (p*100).toFixed(2)+'%';
  }
  var SEL = '.card,.sec,.hero h1,.hero p,.hero .cta,.pdp,.grid > *';
  function reveal(){
    var els = document.querySelectorAll('.rv:not(.in)');
    for (var i=0;i<els.length;i++){
      var r = els[i].getBoundingClientRect();
      if (r.top < innerHeight*0.94 && r.bottom > -40 && r.width > 0) els[i].classList.add('in');
    }
  }
  function bind(){
    var els = document.querySelectorAll(SEL);
    for (var i=0;i<els.length;i++){
      var el = els[i];
      if (el.dataset.rv) continue;
      el.dataset.rv='1'; el.classList.add('rv');
      el.style.transitionDelay = (Math.min(i,10)*45)+'ms';
    }
    reveal();
  }
  var heroEls = [];
  function collectHero(){ heroEls = [].slice.call(document.querySelectorAll('.hero-cards .hero-card')); }
  var raf = null;
  function onScroll(){
    if (raf) return;
    raf = requestAnimationFrame(function(){
      raf = null; prog(); reveal();
      if (!reduce) heroEls.forEach(function(el,i){
        var r = el.getBoundingClientRect();
        var d = (innerHeight/2 - (r.top + r.height/2)) / innerHeight;
        el.style.setProperty('--py', (d * (10 + i*6)).toFixed(1)+'px');
      });
    });
  }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  var mo = new MutationObserver(function(){ bind(); collectHero(); });
  function start(){
    bind(); collectHero(); prog();
    var app = document.getElementById('app');
    if (app) mo.observe(app, {childList:true, subtree:true});
    setTimeout(function(){ bind(); reveal(); }, 400);
    setTimeout(function(){ bind(); reveal(); }, 1200);
    setTimeout(reveal, 2500);
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== fonts + wordmark + section motion ==== */
(function(){
  if(!document.getElementById('gfont')){
    var p=document.createElement('link');p.rel='preconnect';p.href='https://fonts.gstatic.com';p.crossOrigin='anonymous';document.head.appendChild(p);
    var l=document.createElement('link');l.id='gfont';l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Reem+Kufi:wght@500;600;700&family=Playfair+Display:ital,wght@1,600;1,700&family=Inter:wght@400;500;600&display=swap';
    document.head.appendChild(l);
  }
  var WM='<span class="wm" style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;gap:3px"><b style="font-family:\'Playfair Display\',Georgia,serif;font-style:italic;font-weight:700;font-size:30px;line-height:1;letter-spacing:.4px;display:block">Layali</b><em style="font-family:\'Reem Kufi\',Tajawal,sans-serif;font-style:normal;font-weight:600;font-size:15px;line-height:1.15;display:block;opacity:.9">لَيالي</em></span>';
  function swap(){
    var n=document.querySelectorAll('.brand-logo img, .brand-logo svg');
    for(var i=0;i<n.length;i++){ n[i].outerHTML=WM; }
  }
  window.__wmSwap=swap;
  if(document.readyState!=='loading') swap(); else document.addEventListener('DOMContentLoaded',swap);
  addEventListener('hashchange',function(){setTimeout(swap,60)});
  setInterval(swap,900);
  var V=['a','b','c','d'];
  function mv(){
    var s=document.querySelectorAll('.sec');
    for(var i=0;i<s.length;i++){ if(s[i].dataset.mv) continue; s[i].dataset.mv='1'; s[i].classList.add('mv-'+V[i%4]); }
  }
  if(document.readyState!=='loading') mv(); else document.addEventListener('DOMContentLoaded',mv);
  addEventListener('hashchange',function(){setTimeout(mv,80)});
  setInterval(mv,900);
})();
