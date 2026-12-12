(function(){
  'use strict';
  var C = window.STORE || {};
  var P = [], HERO = [], cat = 'all', q = '', sort = 'pop';
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function titleHTML(t){
    var safe = esc(t).replace(/&lt;(\/?)(br|span|em|strong)&gt;/g, function(_, c, tag){ return '<'+c+tag+'>'; });
    return safe;
  }
  function egp(n){return Math.round(n).toLocaleString('en-US')+' '+(C.currency||'ج.م')}
  function img(p,small){ if(small && p.img_s) return p.img_s; if(p.img) return p.img; return 'assets/img/'+p.id+'.webp' }
  function wa(p){var t='أهلاً، عايز أطلب من '+(C.name||'')+':\n'+p.name+'\nكود: '+p.id+'\nالسعر: '+Math.round(p.price_egp)+' ج.م\nالاسم: \nالعنوان: ';return 'https://wa.me/'+(C.phone||'201159476566')+'?text='+encodeURIComponent(t)}

  /* ---------- motion ---------- */
  var sy = 0, ticking = false;
  function onScroll(){
    sy = window.scrollY || window.pageYOffset;
    if(!ticking){ ticking = true; requestAnimationFrame(function(){ ticking=false; apply(); }); }
  }
  function apply(){
    var top = $('.top');
    if(top) top.classList.toggle('solid', sy > 40);
    var bg = $('.hero-bg');
    if(bg && !reduce) bg.style.transform = 'translate3d(0,'+(sy*0.22)+'px,0) scale(1.02)';
    $$('[data-parallax]').forEach(function(el){
      if(reduce) return;
      var r = el.getBoundingClientRect();
      var p = (r.top + r.height/2 - innerHeight/2) / innerHeight;
      el.style.transform = 'translate3d(0,'+(p*-30)+'px,0)';
    });
    var railOuter = $('.rail-outer');
    if(railOuter && !reduce && innerWidth > 880){
      var r = railOuter.getBoundingClientRect();
      var total = railOuter.offsetHeight - innerHeight;
      var prog = Math.min(1, Math.max(0, -r.top / total));
      var rail = $('.rail');
      if(rail){
        var max = rail.scrollWidth - innerWidth + 60;
        rail.style.transform = 'translate3d('+(prog*max*-1)+'px,0,0)';
      }
    }
  }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);

  /* pointer tilt */
  function tilt(el, max){
    if(reduce) return;
    el.addEventListener('pointermove', function(e){
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left)/r.width - .5, py = (e.clientY - r.top)/r.height - .5;
      el.style.transform = 'perspective(900px) rotateY('+(px*max)+'deg) rotateX('+(-py*max)+'deg) translateZ(0)';
    });
    el.addEventListener('pointerleave', function(){ el.style.transform = ''; });
  }

  /* reveal */
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:0.01, rootMargin:'0px 0px 0px 0px'});

  function shortName(n){
    n = String(n||'');
    var cut = n.split(/[،,]/)[0];
    if(cut.length > 62){
      cut = cut.slice(0,62);
      var sp = cut.lastIndexOf(' ');
      if(sp > 30) cut = cut.slice(0,sp);
      cut += '…';
    }
    return cut;
  }
  function cardHTML(p, i){
    return '<a class="card" data-reveal href="#/p/'+p.id+'" style="transition-delay:'+Math.min(i*45,320)+'ms">'
      + '<div class="shot"><img loading="lazy" src="'+img(p,true)+'" alt="'+esc(p.name)+'">'
      + (p.rating ? '<span class="badge">★ '+p.rating.toFixed(1)+'</span>' : '')
      + '</div><div class="body"><p class="name">'+esc(shortName(p.name))+'</p><div class="price">'+egp(p.price_egp)+'</div></div>'
      + '<span class="quick">اطلب على واتساب</span></a>';
  }

  function filtered(){
    var out = P.filter(function(p){
      if(cat !== 'all' && p.cat !== cat) return false;
      if(q && (p.name||'').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if(sort === 'low') out.sort(function(a,b){return a.price_egp-b.price_egp});
    else if(sort === 'high') out.sort(function(a,b){return b.price_egp-a.price_egp});
    else out.sort(function(a,b){return (b.evals||0)-(a.evals||0)});
    return out;
  }

  function renderGrid(){
    var items = filtered();
    var host = $('#grid');
    if(!host) return;
    host.innerHTML = items.slice(0, 120).map(cardHTML).join('');
    $('#count').textContent = items.length + ' منتج';
    $$('[data-reveal]', host).forEach(function(el){ io.observe(el); });
    $$('.card', host).forEach(function(c){ tilt(c, 6); });
  }

  function viewHome(){
    var feats = P.slice(1, 11);
    var hero = P.filter(function(p){return p.id === HERO[0]})[0] || P[0];
    document.title = (C.name||'') + ' — ' + (C.tagline||'');
    $('#app').innerHTML =
      '<header class="top"><div class="wrap">'
      + '<a class="brand" href="#/"><span class="brand-logo">'+(C.logo||esc(C.name||''))+'</span></a>'
      + '<nav class="nav"><a href="#c/all">المنتجات</a><a href="#new">الجديد</a><a href="#terms">الشروط</a>'
      + '<a class="wa" href="https://wa.me/'+(C.phone||'201159476566')+'" target="_blank" rel="noopener">واتساب</a><a class="cta-sm" href="tel:+'+(C.phone||'201159476566')+'">اتصل بينا</a></nav></div></header>'
      + '<section class="hero"><div class="hero-bg"><img src="'+img(hero)+'" alt=""></div><div class="wrap">'
      + '<div><span class="eyebrow">'+(esc(C.tagline||'تشكيلة جديدة'))+'</span>'
      + '<h1 class="display">'+titleHTML(C.heroTitle||'لبسك يحكي عنك')+'</h1>'
      + '<p class="lede">'+(esc(C.heroSub||''))+'</p>'
      + '<div class="hero-actions"><a class="btn btn-primary" href="#c/all">اتفرج على '+P.length+' منتج</a>'
      + '<a class="btn btn-ghost" href="tel:+'+(C.phone||'201159476566')+'">اطلب بالتليفون</a></div></div>'
      + '<div class="hero-card" id="heroCard"><img src="'+img(hero)+'" alt="'+esc(hero.name)+'">'
      + '<span class="tag">'+egp(hero.price_egp)+'</span></div>'
      + '</div></section>'
      + '<div class="rail-outer"><div class="rail-sticky"><div class="wrap" style="width:100%">'
      + '<div class="section-head"><div><h2 class="big">مختارين بعناية</h2><p>اسحب لتحت والرف بيتحرك معاك</p></div></div>'
      + '<div class="rail">'+feats.map(cardHTML).join('')+'</div></div></div></div>'
      + '<section class="section" id="all"><div class="wrap">'
      + '<div class="section-head"><div><h2 class="big">كل المنتجات</h2><p id="count"></p></div></div>'
      + '<div class="controls"><label class="search"><span>⌕</span><input id="q" placeholder="دوّر على حاجة…" aria-label="بحث"></label>'
      + '<button class="chip" data-cat="all" aria-pressed="true">الكل</button>'
      + cats().map(function(c){return '<button class="chip" data-cat="'+esc(c)+'" aria-pressed="false">'+esc(c)+'</button>'}).join('')
      + '<select class="chip" id="sort"><option value="pop">الأكثر طلبًا</option><option value="low">الأرخص</option><option value="high">الأغلى</option></select></div>'
      + '<div class="grid" id="grid"></div></div></section>'
      + '<footer><div class="wrap foot"><div><strong>'+(C.name||'')+'</strong> — '+(esc(C.tagline||''))+'</div>'
      + '<div>الطلب على واتساب أو بالتليفون '+(C.phoneDisplay||'')+' · <a href="#terms">الشروط</a></div></div></footer>';
    renderGrid();
    if(location.search.indexOf('static') > -1) setTimeout(revealAll, 30);
    var ym = location.search.match(/[?&]y=(\d+)/);
    if(ym) setTimeout(function(){ document.documentElement.scrollTop = +ym[1]; document.body.scrollTop = +ym[1]; window.scrollTo(0, +ym[1]); onScroll(); }, 600);
    var hc = $('#heroCard'); if(hc) tilt(hc, 9);
    $('#q').addEventListener('input', function(e){ q = e.target.value.trim().toLowerCase(); renderGrid(); });
    $$('[data-cat]').forEach(function(b){ b.addEventListener('click', function(){
      cat = b.dataset.cat;
      $$('[data-cat]').forEach(function(x){ x.setAttribute('aria-pressed', String(x===b)); });
      renderGrid();
    });});
    $('#sort').addEventListener('change', function(e){ sort = e.target.value; renderGrid(); });
    onScroll();
  }

  function cats(){
    var s = {}; P.forEach(function(p){ if(p.cat) s[p.cat] = 1; });
    return Object.keys(s).slice(0,6);
  }

  function viewPDP(id){
    var p = P.filter(function(x){return x.id === id})[0];
    if(!p){ location.hash = '#/'; return; }
    document.title = p.name.slice(0,64) + ' — ' + (C.name||'');
    var rel = P.filter(function(x){return x.cat===p.cat && x.id!==p.id}).slice(0,4);
    $('#app').innerHTML =
      '<header class="top solid"><div class="wrap"><a class="brand" href="#/"><span class="brand-logo">'+(C.logo||'')+'</span></a>'
      + '<nav class="nav"><a href="?only=grid">كل المنتجات</a><a class="cta-sm" href="'+wa(p)+'" target="_blank" rel="noopener">اطلب دلوقتي</a></nav></div></header>'
      + '<main class="wrap"><div class="pdp"><div class="shot"><img src="'+img(p)+'" alt="'+esc(p.name)+'"></div>'
      + '<div><h1>'+esc(p.name)+'</h1><div class="price">'+egp(p.price_egp)+'</div>'
      + (p.rating?'<div class="muted" style="color:var(--muted);font-size:14px;margin-top:6px">★ '+p.rating.toFixed(1)+(p.evals?' · '+p.evals+' طلب':'')+'</div>':'')
      + '<p class="desc">'+esc(p.desc||'')+'</p>'
      + '<a class="btn btn-primary" style="width:100%;justify-content:center" href="'+wa(p)+'" target="_blank" rel="noopener">اطلب على واتساب</a>'
      + '<a class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:10px" href="tel:+'+(C.phone||'201159476566')+'">أو كلّمنا '+(C.phoneDisplay||'')+'</a>'
      + '<ul class="notes"><li>بنأكد التوفر والسعر النهائي قبل التنفيذ</li><li>الشحن حسب المحافظة</li><li>الدفع بتتفق عليه معانا على واتساب</li><li>كود المنتج: '+p.id+'</li></ul>'
      + '</div></div>'
      + '<section class="section" style="padding-top:20px"><h2 class="big">من نفس المتجر</h2><div class="grid" style="margin-top:24px">'+rel.map(cardHTML).join('')+'</div></section>'
      + '</main>';
    $$('[data-reveal]').forEach(function(el){ io.observe(el); });
    $$('.card').forEach(function(c){ tilt(c,6); });
    window.scrollTo(0,0); onScroll();
  }

  function revealAll(){ $$('[data-reveal]').forEach(function(el){ el.classList.add('in'); }); }
  function route(){
    var h = location.hash.replace(/^#/,'');
    var m = h.match(/^\/p\/([^?]+)/);
    if(m) return viewPDP(m[1]);
    if(h.indexOf('/c/') === 0) return location.href = '?only=grid';
    if(h.indexOf('terms') === 0) return location.href = 'terms.html';
    viewHome();
  }

  fetch('data/products.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
    P = (d.products||d||[]).filter(function(p){return !p.hidden}).map(function(p){ p.price_egp = +p.price_egp; p.rating = +p.rating||0; p.evals = +p.evals||0; return p; });
    HERO = d.hero || [];
    addEventListener('hashchange', route);
    if(location.search.indexOf('only=grid') > -1){
      $('#app').innerHTML = '<div class="wrap" style="padding-top:40px"><div class="section-head"><div><h2 class="big">كل المنتجات</h2><p id="count"></p></div></div>'
        + '<div class="controls"><label class="search"><span>⌕</span><input id="q" placeholder="دوّر على حاجة…"></label>'
        + '<button class="chip" data-cat="all" aria-pressed="true">الكل</button>'
        + cats().map(function(c){return '<button class="chip" data-cat="'+esc(c)+'" aria-pressed="false">'+esc(c)+'</button>'}).join('')
        + '<select class="chip" id="sort"><option value="pop">الأكثر طلبًا</option><option value="low">الأرخص</option><option value="high">الأغلى</option></select></div>'
        + '<div class="grid" id="grid"></div></div>';
      renderGrid(); revealAll();
      $('#q').addEventListener('input', function(e){ q = e.target.value.trim().toLowerCase(); renderGrid(); revealAll(); });
      $$('[data-cat]').forEach(function(b){ b.addEventListener('click', function(){ cat=b.dataset.cat; $$('[data-cat]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))}); renderGrid(); revealAll(); }); });
      return;
    }
    route();
  }).catch(function(e){
    $('#app').innerHTML = '<p style="padding:120px 24px">تعذّر تحميل المنتجات.</p>';
  });
})();
