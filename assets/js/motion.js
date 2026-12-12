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
