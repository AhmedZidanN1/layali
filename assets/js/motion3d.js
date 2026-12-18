(function(){
  if (window.__m3d) return; window.__m3d = 1;
  var C = window.STORE || {};
  var style = document.createElement('style');
  style.textContent = [
    '.m3d-logo{display:block;margin:0 auto 6px;color:var(--fg);transform-style:preserve-3d;will-change:transform;filter:drop-shadow(0 18px 40px rgba(0,0,0,.5));text-align:center;font-weight:900;line-height:1;font-size:clamp(40px,7vw,96px);letter-spacing:-.02em}',
    '.m3d-logo svg{width:100%;height:auto;display:block}',
    'html,body{overflow-x:hidden}',
    '.st-decon{height:106vh;overflow:clip}',
    '.st-pin{padding:0 5vw}',
    '.st-bands{transform:scale(.88);transform-origin:center;max-width:94%}',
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
      fetch('data/products.json').then(function(r){ return r.json(); }).then(function(d){ buildMarquee(d.products || []); }).catch(function(){});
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
