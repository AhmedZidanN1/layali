(function(){
  if (window.__m3d) return; window.__m3d = 1;
  var C = window.STORE || {};
  var style = document.createElement('style');
  style.textContent = [
    '.m3d-logo{display:block;margin:0 auto 6px;color:var(--fg);transform-style:preserve-3d;will-change:transform;filter:drop-shadow(0 18px 40px rgba(0,0,0,.5));text-align:center;font-weight:900;line-height:1;font-size:clamp(40px,7vw,96px);letter-spacing:-.02em}',
    '.m3d-logo svg{width:100%;height:auto;display:block}',
    'html,body{overflow-x:hidden}',
    '.m3d-more{background:#0d0c0b;color:#f4efe8;padding:64px 5vw 78px}',
    '.m3d-more-in{max-width:1180px;margin:0 auto}',
    '.m3d-more-h{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:22px}',
    '.m3d-more-h h2{font-size:clamp(20px,2.4vw,28px)}',
    '.m3d-more-h a{font-size:13px;color:var(--st-accent,#7B9FD4);text-decoration:none}',
    '.m3d-more-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px}',
    '.m3d-mc{display:block;text-decoration:none;color:inherit;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);border-radius:16px;padding:12px;transition:transform .35s,box-shadow .35s}',
    '.m3d-mc:hover{transform:translateY(-5px) rotateX(3deg);box-shadow:0 22px 44px rgba(0,0,0,.45)}',
    '.m3d-mc-img{display:block;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#151413}',
    '.m3d-mc-img img{width:100%;height:100%;object-fit:cover}',
    '.m3d-mc b{display:block;margin-top:10px;font-size:13px;line-height:1.5;font-weight:600}',
    '.m3d-mc i{display:block;margin-top:6px;font-style:normal;font-size:13px;color:var(--st-accent,#7B9FD4)}',
    '.st-decon{height:106vh;overflow:clip}',
    '.st-pin{padding:0 5vw}',
    '.st-bands{transform:scale(.8);transform-origin:center;width:88%;max-width:88%;margin-inline:auto}',
    '.st-bands{max-width:100%;margin-inline:auto}',
    'section.st-hero{display:none!important}',
    '.hero{perspective:1200px;padding-top:18px}',
    '.hero-inner{align-self:center}',
    '.hero-inner{transform-style:preserve-3d}',
    '.hero-cards{transform-style:preserve-3d}',
    '.hero-card{transition:transform .12s linear;will-change:transform}',
    '.m3d-marquee{overflow:hidden;border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.02);margin:34px 0}',
    '.m3d-track{display:flex;gap:14px;width:max-content;animation:m3dscroll 34s linear infinite;padding:14px 0}',
    '.m3d-track img{width:130px;height:130px;object-fit:cover;border-radius:16px;background:#111}',
    '.m3d-track:hover{animation-play-state:paused}',
    '@keyframes m3dscroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    '.m3d-in{opacity:0;transform:translateY(46px) rotateX(10deg)}',
    '.m3d-show{opacity:1;transform:none;transition:opacity .8s ease,transform .9s cubic-bezier(.2,.7,.2,1)}',
    'section{perspective:1000px}',
    '.card{transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s}',
    '.card:hover{transform:translateZ(26px) rotateY(-6deg) rotateX(4deg) scale(1.03);box-shadow:0 26px 60px rgba(0,0,0,.45)}',
    '@media (prefers-reduced-motion: reduce){.m3d-track{animation:none}.m3d-in{opacity:1;transform:none}}'
  ].join('\n');
  document.head.appendChild(style);

  var hero, cards, bg, logoEl, ticking = false;

  function buildLogo(){
    var inner = document.querySelector('.hero-inner');
    if (!inner || !C.logo || inner.querySelector('.m3d-logo')) return;
    var d = document.createElement('div');
    d.className = 'm3d-logo';
    d.textContent = (C.name || '').trim();
    var h1 = inner.querySelector('h1');
    if (h1) inner.insertBefore(d, h1); else inner.insertBefore(d, inner.firstChild);
    logoEl = d;
  }

  function buildMarquee(items){
    if (document.querySelector('.m3d-marquee')) return;
    var host = document.querySelector('.hero');
    if (!host || !items || !items.length) return;
    var imgs = items.slice(0, 12).map(function(p){
      return '<img src="' + (p.img || '') + '" alt="' + (p.name || '') + '" loading="lazy">';
    }).join('');
    var m = document.createElement('div');
    m.className = 'm3d-marquee';
    m.innerHTML = '<div class="m3d-track">' + imgs + imgs + '</div>';
    host.parentNode.insertBefore(m, host.nextSibling);
  }

  function onScroll(){
    if (ticking) return; ticking = true;
    requestAnimationFrame(function(){
      ticking = false;
      var y = window.scrollY || 0, vh = window.innerHeight || 800;
      var t = Math.min(1, y / (vh * 1.1));
      if (bg) bg.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0) scale(' + (1 + t * 0.12) + ')';
      if (logoEl) logoEl.style.transform = 'perspective(900px) translate3d(0,' + (y * -0.06) + 'px,' + (t * 140) + 'px) rotateX(' + (t * -12) + 'deg) scale(' + (1 - t * 0.18) + ')';
      if (cards) {
        [].forEach.call(cards.children, function(c, i){
          var dir = i % 2 ? 1 : -1;
          c.style.transform = 'translate3d(' + (dir * t * 60) + 'px,' + (y * -0.12 * (1 + i * 0.15)) + 'px,' + (t * (120 + i * 90)) + 'px) rotateY(' + (dir * t * 18) + 'deg) rotateX(' + (t * 10) + 'deg)';
        });
      }
    });
  }


  function buildMore(items){
    if (document.querySelector('.m3d-more')) return;
    var decon = document.querySelector('.st-decon');
    if (!decon || !items || items.length < 3) return;
    var pick = items.slice(0, 6);
    var sec = document.createElement('section');
    sec.className = 'm3d-more';
    sec.innerHTML = '<div class="m3d-more-in">' +
      '<div class="m3d-more-h"><h2>منتجات تانية</h2><a href="#/c/all">كل المنتجات ←</a></div>' +
      '<div class="m3d-more-grid">' + pick.map(function(p){
        return '<a class="m3d-mc" href="p/' + p.slug + '.html">' +
          '<span class="m3d-mc-img"><img src="' + p.img + '" alt="' + (p.name || '') + '" loading="lazy"></span>' +
          '<b>' + (p.name || '') + '</b><i>' + Math.round(p.price_egp).toLocaleString('en-US') + ' ج.م</i></a>';
      }).join('') + '</div></div>';
    decon.parentNode.insertBefore(sec, decon.nextSibling);
  }

  function observe(){
    var els = document.querySelectorAll('section > .wrap, .sec-h, .rail, .deck');
    [].forEach.call(els, function(el){
      if (el.__m3d) return; el.__m3d = 1;
      var r = el.getBoundingClientRect();
      if (r.top < (window.innerHeight || 800) * 0.92) return; // already on screen: never hide it
      el.classList.add('m3d-in');
      var io = new IntersectionObserver(function(en){
        en.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('m3d-show'); io.unobserve(e.target); } });
      }, { threshold: 0.08 });
      io.observe(el);
      setTimeout(function(){ el.classList.add('m3d-show'); }, 4000);
    });
  }

  function attach(){
    var h = document.querySelector('.hero');
    if (h && h !== hero) {
      hero = h;
      cards = h.querySelector('.hero-cards');
      bg = h.querySelector('.hero-bg');
      logoEl = null;
      buildLogo();
      fetch('data/products.json').then(function(r){ return r.json(); }).then(function(d){ buildMarquee(d.products || []); buildMore(d.products || []); }).catch(function(){});
      onScroll();
    }
    observe();
  }

  document.addEventListener('mousemove', function(e){
    if (!logoEl) return;
    var cx = (e.clientX / window.innerWidth - 0.5), cy = (e.clientY / window.innerHeight - 0.5);
    logoEl.style.rotate = (cx * 6) + 'deg ' + (-cy * 5) + 'deg';
  }, { passive: true });

  window.addEventListener('scroll', onScroll, { passive: true });
  setInterval(attach, 400);
  attach();
})();
