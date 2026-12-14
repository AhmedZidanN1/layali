
/* ===== product 3D stage v1: big product, scroll-driven 3D, exploded layers, copy reveal ===== */
(function(){
  if(!document.getElementById("az3dstyle")){var st=document.createElement("style");st.id="az3dstyle";st.textContent="\n/* ===== product 3D stage v1 ===== */\n.az3d{position:relative;min-height:100vh;display:flex;align-items:center;justify-content:center;gap:min(6vw,64px);padding:8vh 6vw;perspective:1500px;overflow:hidden;background:radial-gradient(60% 60% at 50% 45%,rgba(255,255,255,.06),transparent 70%)}\n.az3d-in{display:flex;align-items:center;justify-content:center;gap:min(6vw,64px);width:100%;max-width:1180px;flex-wrap:wrap}\n.az3d-stage{position:relative;width:min(72vw,440px);aspect-ratio:4/5;transform-style:preserve-3d;will-change:transform;flex:0 0 auto}\n.az3d-layer{position:absolute;inset:0;background-repeat:no-repeat;background-position:center;background-size:contain;will-change:transform,opacity;border-radius:22px}\n.az3d-layer.l0{filter:drop-shadow(0 40px 70px rgba(0,0,0,.65))}\n.az3d-layer.l1,.az3d-layer.l2,.az3d-layer.l3{opacity:.5;filter:drop-shadow(0 20px 40px rgba(0,0,0,.4))}\n.az3d-ring{position:absolute;inset:auto 0 -6% 0;height:26px;border-radius:50%;background:radial-gradient(50% 50% at 50% 50%,rgba(0,0,0,.6),transparent 70%);transform:translateZ(-60px)}\n.az3d-copy{max-width:min(46vw,420px);flex:1 1 300px}\n.az3d-copy .k{font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);opacity:.9}\n.az3d-copy h3{font-size:clamp(24px,3.4vw,40px);line-height:1.35;margin:10px 0 6px}\n.az3d-copy .p{font-family:\"Inter\",Tajawal,sans-serif;font-size:clamp(20px,2.4vw,28px);font-weight:600;color:var(--accent);margin:0 0 18px}\n.az3d-copy p.d{font-size:15px;line-height:1.95;color:var(--muted);margin:0 0 14px;will-change:transform,opacity}\n.az3d-copy a.go2{display:inline-block;margin-top:10px;padding:12px 22px;border-radius:999px;background:var(--accent);color:#111;font-weight:800}\n@media(max-width:760px){.az3d{padding:6vh 18px}.az3d-stage{width:min(84vw,360px)}.az3d-copy{max-width:100%}}\n@media(prefers-reduced-motion:reduce){.az3d-layer,.az3d-stage,.az3d-copy p.d{transform:none!important;opacity:1!important}}\n";document.head.appendChild(st);}
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lerp(a,b,t){return a+(b-a)*t}
  function build(){
    if(document.querySelector('.az3d')) return;
    var host=document.querySelector('.st-hero');
    if(!host||!host.parentNode) return;
    fetch('data/products.json',{cache:'default'}).then(function(r){return r.json()}).then(function(d){
      var P=(d.products||[]).filter(function(p){return p.img&&p.price_egp});
      if(!P.length) return;
      var p=P[0];
      var sec=document.createElement('section');
      sec.className='az3d';
      sec.innerHTML='<div class="az3d-in"><div class="az3d-stage">'+
        '<div class="az3d-layer l3"></div><div class="az3d-layer l2"></div><div class="az3d-layer l1"></div>'+
        '<div class="az3d-layer l0"></div><div class="az3d-ring"></div></div>'+
        '<div class="az3d-copy"><div class="k">المنتج في ٣د</div><h3>'+p.name+'</h3>'+
        '<div class="p">'+p.price_egp.toLocaleString('en-US')+' ج.م</div>'+
        '<p class="d">اسحب لتحت: المنتج بيلف ويتقرب، وبيتفكك لطبقات بتتحرك كل واحدة بسرعة مختلفة.</p>'+
        '<p class="d">'+((p.sub||'')?'القسم: '+p.sub+' — ':'')+'الطلب على واتساب، وبنأكد السعر والشحن قبل التنفيذ.</p>'+
        '<a class="go2" href="p/'+p.slug+'.html">شوف صفحة المنتج</a></div></div>';
      host.parentNode.insertBefore(sec,host.nextSibling);
      var url='url("'+p.img+'")';
      [].forEach.call(sec.querySelectorAll('.az3d-layer'),function(el){el.style.backgroundImage=url});
      init(sec);
    }).catch(function(){});
  }
  function init(sec){
    var stage=sec.querySelector('.az3d-stage'), layers=[].slice.call(sec.querySelectorAll('.az3d-layer')),
        copy=[].slice.call(sec.querySelectorAll('.az3d-copy p.d')), ring=sec.querySelector('.az3d-ring'),
        tx=0,ty=0,raf=null;
    sec.addEventListener('pointermove',function(e){
      if(reduce||matchMedia('(pointer:coarse)').matches) return;
      var r=sec.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width-.5); ty=((e.clientY-r.top)/r.height-.5);
      tick();
    });
    sec.addEventListener('pointerleave',function(){tx=0;ty=0;tick();});
    function draw(){
      raf=null;
      var r=sec.getBoundingClientRect(), vh=innerHeight||1;
      var t=Math.min(1,Math.max(0,1-(r.top+0)/(vh)));           // 0 when section top at viewport bottom
      var p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));    // progress through the section
      var e=Math.min(1,Math.max(0,(1-t)*1.15));
      if(reduce){ return; }
      stage.style.transform='rotateY('+lerp(-26,26,p).toFixed(2)+'deg) rotateX('+lerp(9,-7,p).toFixed(2)+'deg) '+
        'scale('+lerp(.88,1.1,p).toFixed(3)+') translateZ('+lerp(-40,60,p).toFixed(1)+'px) '+
        'translate3d('+(tx*26).toFixed(1)+'px,'+(ty*18).toFixed(1)+'px,0)';
      var spread=lerp(0,1,Math.max(0,(p-.25)/.6));
      layers.forEach(function(el,i){
        var z=(3-i)*lerp(10,120,spread), x=(i-1.5)*lerp(0,46,spread), y=(i-1.5)*lerp(0,14,spread);
        el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,'+z.toFixed(1)+'px)';
        el.style.opacity=(i===0?1:(.15+.45*(1-spread))).toFixed(2);
      });
      if(ring) ring.style.transform='translateZ('+lerp(-60,-140,spread).toFixed(0)+'px) scale('+lerp(.9,1.15,p).toFixed(2)+')';
      copy.forEach(function(el,i){
        var k=Math.min(1,Math.max(0,(p-.18-i*.12)/.28));
        el.style.opacity=k.toFixed(2); el.style.transform='translateY('+((1-k)*26).toFixed(1)+'px)';
      });
    }
    function tick(){ if(!raf) raf=requestAnimationFrame(draw); }
    addEventListener('scroll',tick,{passive:true});
    addEventListener('resize',tick,{passive:true});
    tick();
  }
  var tries=0;
  function boot(){
    var ex=document.querySelectorAll('.az3d');
    if(ex.length>1){ for(var i=ex.length-1;i>0;i--){ if(ex[i].parentNode) ex[i].parentNode.removeChild(ex[i]); } }
    var sec0=document.querySelector('.az3d'), hero0=document.querySelector('.st-hero');
    if(sec0 && hero0 && sec0.previousElementSibling!==hero0 && sec0.parentNode){ sec0.parentNode.removeChild(sec0); }
    if(document.querySelector('.az3d')) return;
    if(!document.querySelector('.st-hero')){ if(tries++<60) setTimeout(boot,250); return; }
    tries=0; build();
  }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  setInterval(boot,1500);
})();
