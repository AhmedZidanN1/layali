/* ============ studio layer (design v3) ============
   Adds to every store: a cinematic dark hero with a 3D extruded wordmark,
   a palette switcher that re-tints the page, a scroll-driven product
   deconstruction stage (one catalogue photo, sliced, never retouched),
   and category rows built from the store's own products.json.
   Additive + fail-safe: any error leaves the original storefront untouched.
*/
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = window.STORE || {};
  var SLUG = C.slug || '';
  var DECON_SLUG = "brown-thick-fur-sweater-v-neck";
  var DATA = null;

  var PALETTES = {
    layali:  ['#E7C9A4', '#C9A2B8', '#A8B4C9'],
    mashwar: ['#F2A03D', '#E4572E', '#3E6E8E'],
    dalla:   ['#DFA45F', '#A8B98C', '#C97B5A'],
    arabeya: ['#6FC3B0', '#F2B04A', '#E88C9B'],
    kiswa:   ['#CFC4AC', '#8C9BA5', '#A88C6B'],
    khotwa:  ['#E4572E', '#C9A227', '#6E8CA0'],
    asafeer: ['#7FB069', '#F2C14E', '#6FA8DC'],
    dar:     ['#D8C3A5', '#9CAF88', '#B08D74'],
    hadid:   ['#B7BCC1', '#E4572E', '#4F6D7A'],
    wesla:   ['#7B9FD4', '#6FC3B0', '#C9A227'],
    zeina:   ['#E3B7C4', '#C9A227', '#9B8FB5'],
    aqareb:  ['#C9A227', '#B7BCC1', '#8C5A3B'],
    naqawa:  ['#9FD8C8', '#CBB7D8', '#E8D5A3'],
    attar:   ['#C8A46B', '#8C6B4F', '#7A8C6B']
  };
  var PAL = PALETTES[SLUG] || ['#C8A46B', '#8C9BA5', '#9CAF88'];
  var MOTION = parseInt(document.documentElement.getAttribute('data-motion') || '1', 10) || 1;

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function egp(n) { return Math.round(n).toLocaleString('en-US') + ' ' + (C.currency || 'ج.م'); }
  function shortName(n) { n = String(n || ''); var cut = n.split(/[،,]/)[0]; if (cut.length > 54) { cut = cut.slice(0, 54); var sp = cut.lastIndexOf(' '); if (sp > 24) cut = cut.slice(0, sp); cut += '…'; } return cut; }
  function isHome() { var h = location.hash.replace(/^#/, '') || '/'; return h === '/' || h === ''; }
  function imgOf(p) { var f = String((p && p.img) || '').split('/').pop(); return f ? 'assets/img/' + f.replace(/\.webp$/, '') + '.webp' : ''; }

  /* ---------------- palette ---------------- */
  function applyPalette(i) {
    var c = PAL[i] || PAL[0];
    document.documentElement.style.setProperty('--st-accent', c);
    document.documentElement.setAttribute('data-st-pal', String(i));
    try { localStorage.setItem('st-pal-' + SLUG, String(i)); } catch (e) {}
  }

  /* ---------------- hero ---------------- */
  function buildHero(p) {
    var hero = el('section', 'st-hero');
    hero.innerHTML =
      '<div class="st-glow" aria-hidden="true"></div>' +
      '<div class="st-grid" aria-hidden="true"></div>' +
      '<div class="st-inner">' +
        '<div class="st-lock">' +
          '<div class="st-mark" role="img" aria-label="' + esc(C.name || '') + '">'+(window.__AZWM?window.__AZWM(C):'')+'</div>' +
        '</div>' +
        '<div class="st-ar">' + esc(C.name || '') + '</div>' +
        '<div class="st-tag">' + esc(C.tagline || '') + '</div>' +
        '<div class="st-chips" role="group" aria-label="ألوان المتجر">' +
          PAL.map(function (c, i) { return '<button class="st-chip" type="button" data-pal="' + i + '" style="--c:' + c + '" aria-label="لون ' + (i + 1) + '"><span></span></button>'; }).join('') +
        '</div>' +
        '<a class="st-cta" href="#/c/all">شوف المنتجات<span class="st-arw" aria-hidden="true">←</span></a>' +
      '</div>' +
      (p ? '<a class="st-float" href="p/' + esc(p.slug) + '.html"><img src="' + imgOf(p) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async"><span>' + esc(shortName(p.name)) + '</span><b>' + egp(p.price_egp) + '</b></a>' : '') +
      '<div class="st-scroll" aria-hidden="true"><i></i></div>';
    return hero;
  }

  /* ---------------- deconstruction stage ---------------- */
  function buildDecon(p) {
    p = (DATA.filter(function (x) { return x.slug === DECON_SLUG; })[0]) || p;
    var BANDS = 6, bands = '';
    for (var i = 0; i < BANDS; i++) {
      bands += '<div class="st-band" style="--i:' + i + '"><img src="assets/img/decon.webp?v=2" alt="" aria-hidden="true" loading="lazy" decoding="async"></div>';
    }
    var s = el('section', 'st-decon');
    s.innerHTML =
      '<div class="st-pin">' +
        '<div class="st-bands">' + bands + '</div>' +
        '<div class="st-dcopy">' +
          '<span class="st-kick">المنتج في طبقات</span>' +
          '<h2>' + esc(shortName(p.name)) + '</h2>' +
          '<div class="st-pr">' + egp(p.price_egp) + '</div>' +
          '<p>حرّك لتحت: صورة المنتج بتتفتح لطبقات وبتفصل عن بعضها، وبترجع تتجمّع تاني. نفس الصورة بالظبط، من غير أي تعديل.</p>' +
          '<a class="st-cta st-cta-2" href="p/' + esc(p.slug) + '.html">صفحة المنتج</a>' +
        '</div>' +
      '</div>';
    return s;
  }

  /* ---------------- category rows ---------------- */
  function buildCats(list) {
    var groups = {}, order = [];
    list.forEach(function (p) {
      var k = p.sub || p.cat || 'منتجات';
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(p);
    });
    order = order.filter(function (k) { return groups[k].length >= 3; }).sort(function (a, b) { return groups[b].length - groups[a].length; }).slice(0, 4);
    if (!order.length) return null;
    var s = el('section', 'st-cats');
    var h = '<div class="st-head"><h2>اتفرّج بالقسم</h2><a href="#/c/all">كل المنتجات ←</a></div>';
    order.forEach(function (k) {
      var items = groups[k].slice(0, 6);
      h += '<div class="st-row st-anim"><div class="st-rowhead"><h3>' + esc(k) + '</h3><span>' + groups[k].length + ' منتج</span></div><div class="st-strip">' +
        items.map(function (p) {
          return '<a class="st-mini" href="p/' + esc(p.slug) + '.html"><img src="' + imgOf(p) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async"><b>' + egp(p.price_egp) + '</b></a>';
        }).join('') + '</div></div>';
    });
    s.innerHTML = h;
    return s;
  }

  /* ---------------- motion ---------------- */
  var io = null;
  function watchReveal(root) {
    if (!('IntersectionObserver' in window)) { [].forEach.call(root.querySelectorAll('.st-anim'), function (e) { e.classList.add('st-in'); }); return; }
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('st-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    [].forEach.call(root.querySelectorAll('.st-anim'), function (e) { io.observe(e); });
  }

  function scrollStage() {
    var stage = $('.st-decon'), pin = stage && $('.st-pin', stage);
    if (!stage || !pin) return;
    var raf = 0;
    function upd() {
      raf = 0;
      var r = stage.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var total = r.height - vh;
      if (total <= 0) return;
      var p = Math.min(1, Math.max(0, -r.top / total));
      var open = p < 0.5 ? p * 2 : (1 - p) * 2;
      open = Math.max(0, Math.min(1, open));
      pin.style.setProperty('--p', open.toFixed(3));
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(upd); }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    upd();

    var hero = $('.st-hero'), mark = hero && $('.st-lock', hero);
    if (hero && mark && !reduce) {
      addEventListener('scroll', function () {
        var y = window.scrollY || 0;
        if (y > 900) return;
        mark.style.transform = 'translateY(' + (y * 0.18).toFixed(1) + 'px) rotateX(' + Math.min(26, y * 0.06).toFixed(1) + 'deg)';
      }, { passive: true });
    }
  }

  /* ---------------- mount ---------------- */
  function clear() {
    [].forEach.call(document.querySelectorAll('.st-hero,.st-decon,.st-cats'), function (n) { n.remove(); });
  }
  function mount() {
    clear();
    var app = $('#app');
    if (!app || !DATA || !DATA.length) return;
    if (!isHome()) return;
    var first = DATA[0];
    var hero = buildHero(first);
    app.insertBefore(hero, app.firstChild);
    var cats = buildCats(DATA);
    if (cats) app.appendChild(cats);
    var decon = buildDecon(DATA[Math.min(3, DATA.length - 1)]);
    if (cats) app.insertBefore(decon, cats); else app.appendChild(decon);
    [].forEach.call(hero.querySelectorAll('.st-chip'), function (b) {
      b.addEventListener('click', function () {
        applyPalette(parseInt(b.getAttribute('data-pal'), 10));
        [].forEach.call(hero.querySelectorAll('.st-chip'), function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    var on = 0;
    try { on = parseInt(localStorage.getItem('st-pal-' + SLUG) || '0', 10) || 0; } catch (e) {}
    applyPalette(on);
    var chips = hero.querySelectorAll('.st-chip');
    if (chips[on]) chips[on].classList.add('on');
    inlineLogo(hero);
    watchReveal(document);
    scrollStage();
    document.documentElement.classList.add('st-ready');
  }

  function inlineLogo(hero) {
    var box = $('.st-mark', hero);
    if (!box) return;
    var C = window.STORE || {};
    box.innerHTML = '<span class="azw" style="display:inline-flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;line-height:1!important;gap:3px!important">' +
      '<b style="display:block!important;font-family:\'Playfair Display\',Georgia,serif!important;font-style:italic!important;font-weight:700!important;font-size:clamp(42px,7.6vw,80px)!important;line-height:1!important;letter-spacing:.5px!important">' + (C.latin || '') + '</b>' +
      '<em style="display:block!important;font-family:\'Amiri\',\'Reem Kufi\',Tajawal,serif!important;font-style:normal!important;font-weight:700!important;font-size:clamp(24px,4vw,42px)!important;font-weight:700!important;line-height:1.45!important;margin-top:2px!important;padding-bottom:6px!important;opacity:1!important">' + (C.name || '') + '</em>' +
      '</span>';
  }

  function boot() {
    mount();
    var last = location.hash;
    setInterval(function () {
      if (location.hash !== last) { last = location.hash; mount(); return; }
      if (isHome() && !$('.st-hero')) mount();
    }, 600);
  }

  fetch('data/products.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) { DATA = (d && d.products) || []; if (DATA.length) boot(); })
    .catch(function () { /* leave the store untouched */ });
})();
