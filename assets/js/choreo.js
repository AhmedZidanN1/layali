
/* ===== choreography v1 ===== */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) return;
  function raf(fn){var r=null;return function(){if(!r)r=requestAnimationFrame(function(){r=null;fn()})}}
  var rows=[],mark=null,split=false;
  function collect(){
    rows=[].slice.call(document.querySelectorAll('.st-cats .st-row'));
    rows.forEach(function(r){r.classList.add('azr')});
    var b=document.querySelector('.st-mark .azw b');
    if(b&&!split&&b.textContent.trim().length>2){
      var t=b.textContent.trim(); b.textContent='';
      for(var i=0;i<t.length;i++){var s=document.createElement('i');s.textContent=t[i];b.appendChild(s)}
      split=true; mark=b;
    }
  }
  function draw(){
    var vh=innerHeight||1;
    rows.forEach(function(r,i){
      var b=r.getBoundingClientRect();
      if(b.bottom<-200||b.top>vh+200) return;
      var p=(vh-b.top)/(vh+b.height);            // 0..1 through the viewport
      var sp=[-46,58,-34,42][i%4];
      r.style.translate=(sp*(p-.5)*2).toFixed(1)+'px 0';
    });
    if(mark){
      var r=mark.getBoundingClientRect(), t=Math.min(1,Math.max(0,1-(r.top+40)/vh)); // 0 at top, 1 when scrolled past
      var kids=mark.children;
      for(var i=0;i<kids.length;i++){
        var dir=(i%2?1:-1), amt=t*(6+i*2.2);
        kids[i].style.translate=(dir*amt).toFixed(1)+'px '+(-t*(4+i*1.6)).toFixed(1)+'px';
        kids[i].style.rotate=(dir*t*(i%3+1)*2.4).toFixed(2)+'deg';
        kids[i].style.opacity=(1-t*.45).toFixed(2);
      }
    }
  }
  var tick=raf(draw);
  function boot(){ collect(); tick(); }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  setInterval(boot,1500);
  addEventListener('scroll',tick,{passive:true});
  addEventListener('resize',tick,{passive:true});
  addEventListener('hashchange',function(){setTimeout(boot,200)});
})();
