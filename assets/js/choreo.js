/* ===== choreography v3 ===== */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce) return;
  function raf(fn){var r=null;return function(){if(!r)r=requestAnimationFrame(function(){r=null;fn()})}}
  var rows=[],mark=null,split=false;

  /* --- style --- */
  if(!document.getElementById('azxstyle')){
    var st=document.createElement('style'); st.id='azxstyle';
    st.textContent=
      '\n.st-cats .st-mini{transition:transform .45s cubic-bezier(.2,.7,.2,1),box-shadow .45s;will-change:transform}'+'\n.azsec{will-change:transform,opacity}';
    document.head.appendChild(st);
  }

  /* --- centred card lifts (grid-level choreography) --- */
  function centreCard(row){
    var imgs=[].slice.call(row.querySelectorAll('.st-mini img'));
    if(!imgs.length) return null;
    var best=null,bd=1e9;
    imgs.forEach(function(im){
      var r=im.getBoundingClientRect();
      if(r.width<70||r.width>420||r.top>innerHeight||r.bottom<0) return;
      var d=Math.abs((r.left+r.width/2)-innerWidth/2);
      if(d<bd){bd=d;best=im}
    });
    return best;
  }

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
    /* rows: parallax + exploded card nearest the centre */
    rows.forEach(function(r,i){
      var rb=r.getBoundingClientRect();
      if(rb.bottom<-300||rb.top>innerHeight+300) return;
      var p=(innerHeight-rb.top)/(innerHeight+rb.height);
      r.style.translate=([-46,58,-34,42][i%4]*(p-.5)*2).toFixed(1)+'px 0';
      var im=centreCard(r);
      [].forEach.call(r.querySelectorAll('.st-mini'),function(c){
        if(im&&im.parentElement===c){
          var ir=im.getBoundingClientRect();
          var near=Math.max(0,1-Math.abs((ir.top+ir.height/2)/innerHeight-.55)*2.2);
          c.style.transform='translateY('+(-near*16).toFixed(1)+'px) scale('+(1+near*.06).toFixed(3)+')';
          c.style.zIndex=near>.35?'3':'';
          c.style.boxShadow=near>.35?'0 26px 50px rgba(0,0,0,'+(near*.28).toFixed(2)+')':'';
        }else{
          c.style.transform=''; c.style.zIndex=''; c.style.boxShadow='';
        }
      });
    });

    /* hero: cover backdrop scales, wordmark letters drift */
    var hero=document.querySelector('.st-hero');
    if(hero){
      var hr=hero.getBoundingClientRect(), t=Math.min(1,Math.max(0,-hr.top/(hr.height*.9||1)));
      ['.st-glow','.st-grid'].forEach(function(sel){
        var n=document.querySelector(sel); if(!n) return;
        n.style.transform='scale('+(1+t*.26).toFixed(3)+')';
        n.style.opacity=(1-t*.5).toFixed(2);
      });
    }
    if(mark){
      var r=mark.getBoundingClientRect(), tt=Math.min(1,Math.max(0,1-(r.top+40)/vh));
      var kids=mark.children;
      for(var i=0;i<kids.length;i++){
        var dir=(i%2?1:-1), amt=tt*(6+i*2.2);
        kids[i].style.translate=(dir*amt).toFixed(1)+'px '+(-tt*(4+i*1.6)).toFixed(1)+'px';
        kids[i].style.rotate=(dir*tt*(i%3+1)*2.4).toFixed(2)+'deg';
        kids[i].style.opacity=(1-tt*.45).toFixed(2);
      }
    }
    /* section headings: clip reveal, alternating direction */
    [].forEach.call(document.querySelectorAll('.st-cats h2,.st-decon h2,.st-cats .st-rowhead'),function(h,i){
      h.classList.add('azsec');
      var b=h.getBoundingClientRect(), k=Math.min(1,Math.max(0,(vh-b.top-60)/(vh*.45)));
      h.style.opacity=(.34+k*.66).toFixed(2);
      h.style.transform='translateX('+((1-k)*(i%2?34:-34)).toFixed(1)+'px)';
    });
  }

  var tick=raf(draw);
  function boot(){ collect(); tick(); }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
  setInterval(boot,1500);
  addEventListener('scroll',tick,{passive:true});
  addEventListener('resize',tick,{passive:true});
  addEventListener('hashchange',function(){setTimeout(boot,200)});
})();
