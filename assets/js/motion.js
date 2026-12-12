(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // progress bar
  var bar = document.createElement('div'); bar.id='sprog'; bar.innerHTML='<i></i>';
  document.body.appendChild(bar); var fill = bar.firstChild;
  function prog(){
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h>0 ? Math.min(1, Math.max(0, scrollY/h)) : 0;
    fill.style.width = (p*100).toFixed(2)+'%';
  }
  // reveals
  var io = null;
  function bind(){
    var els = document.querySelectorAll('.card,.sec,.hero h1,.hero p,.hero .cta,.pdp,.grid > *');
    for (var i=0;i<els.length;i++){
      var el = els[i];
      if (el.dataset.rv) continue;
      el.dataset.rv='1'; el.classList.add('rv');
      el.style.transitionDelay = (Math.min(i,12)*40)+'ms';
      if (io) io.observe(el);
    }
  }
  if (!reduce && 'IntersectionObserver' in window){
    io = new IntersectionObserver(function(list){
      list.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px',threshold:.08});
  }
  // parallax + tilt
  var heroEls = [];
  function collectHero(){
    heroEls = [].slice.call(document.querySelectorAll('.hero-cards .hero-card'));
  }
  var raf = null;
  function onScroll(){
    if (raf) return;
    raf = requestAnimationFrame(function(){
      raf = null; prog();
      if (!reduce) heroEls.forEach(function(el,i){
        var r = el.getBoundingClientRect();
        var d = (innerHeight/2 - (r.top + r.height/2)) / innerHeight;
        el.style.setProperty('--py', (d * (10 + i*6)).toFixed(1)+'px');
      });
    });
  }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  // re-bind after the store re-renders
  var mo = new MutationObserver(function(){ bind(); collectHero(); });
  function start(){
    bind(); collectHero(); prog();
    var app = document.getElementById('app');
    if (app) mo.observe(app, {childList:true, subtree:true});
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
