/* ============ premium storefront layer (behaviour) ============
   Adds: marquee, scroll-driven product extrusion stage, horizontal reel,
   card tilt, cursor, ripples, sticky order bar. Reads the same
   data/products.json the storefront already renders from.
   Additive and fail-safe: any error leaves the original store untouched.
*/
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;
  var C = window.STORE || {};
  var DATA = null, READY = false, stageEl = null, reelEl = null, marqueeEl = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function egp(n) { return Math.round(n).toLocaleString('en-US') + ' ' + (C.currency || 'ج.م'); }
  function imgSrc(p) { if (p.img && /^https?:/.test(p.img)) return p.img; var f = String(p.img || '').split('/').pop(); return f ? 'assets/img/' + f.replace(/\.webp$/, '') + '.webp' : ''; }
  function shortName(n) { n = String(n || ''); var cut = n.split(/[،,]/)[0]; if (cut.length > 58) { cut = cut.slice(0, 58); var sp = cut.lastIndexOf(' '); if (sp > 26) cut = cut.slice(0, sp); cut += '…'; } return cut; }
  function isHome() { var h = location.hash.replace(/^#/, '') || '/'; return h === '/' || h === ''; }
  function curProduct() {
    var h = location.hash.replace(/^#/, ''); var m = h.match(/^\/p\/([^?]+)/);
    if (!m) return null;
    if (!DATA) return null;
    var id = decodeURIComponent(m[1]);
    return DATA.filter(function (x) { return x.slug === id; })[0] || null;
  }

  /* ---------------- palette mood per store ---------------- */
  var LIGHT = { layali: 1 };
  if (LIGHT[(C.slug || '')]) document.documentElement.setAttribute('data-pm-light', '1');

  /* ---------------- marquee ---------------- */
  function buildMarquee() {
    if (marqueeEl) return marqueeEl;
    var words = [C.name || '', C.tagline || '', 'طلب على واتساب', 'أسعار بالجنيه المصري', 'توصيل لكل المحافظات'];
    var one = words.filter(Boolean).map(function (w) { return '<i>' + esc(w) + '</i>'; }).join('');
    var el = document.createElement('div');
    el.className = 'pm-marquee';
    el.innerHTML = '<div class="tr">' + one + one + '</div>';
    marqueeEl = el; return el;
  }

  /* ---------------- extrusion stage ---------------- */
  function buildStage(p, total) {
    var LAYERS = window.innerWidth < 860 ? 10 : 18;
    var imgs = '';
    for (var i = 0; i < LAYERS; i++) imgs += '<img src="' + imgSrc(p) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">';
    var el = document.createElement('section');
    el.className = 'pm-stage';
    el.innerHTML =
      '<div class="pin">' +
        '<div class="scene"><div class="glow"></div><div class="solid">' + imgs + '</div></div>' +
        '<div class="copy">' +
          '<span class="pm-kicker">المنتج في ٣D</span>' +
          '<h2>' + esc(shortName(p.name)) + '</h2>' +
          '<div class="pr">' + egp(p.price_egp) + '</div>' +
          '<p class="note" style="margin-top:10px">حرّك لتحت: الصورة بتتحوّل لمجسّم بيتلف قدامك، وبتكشف عمق المنتج وتفاصيله.</p>' +
          '<div class="phases"><span class="on">الشكل الكامل</span><span>عمق وتفاصيل</span><span>قرب أكتر</span></div>' +
          '<a class="cta" href="p/' + esc(p.slug) + '.html">شوف المنتج</a>' +
        '</div>' +
        '<div class="railnum">' + total + '</div>' +
      '</div>';
    return el;
  }

  /* ---------------- horizontal reel ---------------- */
  function buildReel(items) {
    var el = document.createElement('section');
    el.className = 'pm-reel';
    el.innerHTML = '<div class="pin"><div class="track">' + items.map(function (p) {
      return '<a class="slide" href="p/' + esc(p.slug) + '.html">' +
        '<div class="ph"><img src="' + imgSrc(p) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async"></div>' +
        '<div class="nm">' + esc(shortName(p.name)) + '</div>' +
        '<div class="pr">' + egp(p.price_egp) + '</div></a>';
    }).join('') + '</div><div class="hint">كمّل لتحت والرف بيتحرك</div></div>';
    return el;
  }

  /* ---------------- injection ---------------- */
  function clearInjected() {
    [marqueeEl, stageEl, reelEl].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    marqueeEl = stageEl = reelEl = null;
  }
  function inject() {
    if (!READY || !DATA || !DATA.length) return;
    var app = $('#app'); if (!app) return;
    if (!isHome()) { clearInjected(); return; }
    var hero = $('.hero', app);
    if (!hero) return;
    if (!marqueeEl || !marqueeEl.parentNode) { marqueeEl = buildMarquee(); hero.parentNode.insertBefore(marqueeEl, hero.nextSibling); }
    if (!stageEl || !stageEl.parentNode) {
      stageEl = buildStage(DATA[0], DATA.length);
      marqueeEl.parentNode.insertBefore(stageEl, marqueeEl.nextSibling);
    }
    if (!reelEl || !reelEl.parentNode) {
      reelEl = buildReel(DATA.slice(1, 13));
      var sections = $$('section', app);
      var anchor = sections.length ? sections[sections.length - 1] : null;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(reelEl, anchor);
      else app.appendChild(reelEl);
    }
    measure();
  }

  /* ---------------- scroll math ---------------- */
  var mq = { stageTop: 0, stageH: 0, reelTop: 0, reelH: 0, trackW: 0, viewW: 0 };
  function measure() {
    if (stageEl) {
      var r = stageEl.getBoundingClientRect();
      mq.stageTop = r.top + (window.scrollY || 0);
      mq.stageH = stageEl.offsetHeight - window.innerHeight;
    }
    if (reelEl) {
      var r2 = reelEl.getBoundingClientRect();
      mq.reelTop = r2.top + (window.scrollY || 0);
      mq.reelH = reelEl.offsetHeight - window.innerHeight;
      var tr = $('.track', reelEl);
      mq.trackW = tr ? tr.scrollWidth : 0;
      mq.viewW = window.innerWidth;
    }
  }
  var raf = null;
  function frame() {
    raf = null;
    var y = window.scrollY || 0;
    if (stageEl && stageEl.parentNode && !reduce) {
      var sr = stageEl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (-sr.top) / Math.max(1, sr.height - window.innerHeight)));
      stageEl.style.setProperty('--p', p.toFixed(4));
      var layers = $$('.solid img', stageEl);
      var n = layers.length;
      var dx = 2 + p * 7, dy = 0.9 + p * 2.2;
      var maxX = (n - 1) * dx, maxY = (n - 1) * dy;
      var solid = $('.solid', stageEl);
      if (solid) solid.style.transform =
        'translate3d(' + (-maxX / 2).toFixed(1) + 'px,' + (-maxY / 2).toFixed(1) + 'px,0)' +
        ' rotateY(' + (-26 + p * 52).toFixed(2) + 'deg) rotateX(' + (7 - p * 12).toFixed(2) + 'deg) rotateZ(' + (-3 + p * 6).toFixed(2) + 'deg)';
      for (var i = 0; i < n; i++) {
        var back = n - 1 - i;
        layers[i].style.transform = 'translate3d(' + (back * dx).toFixed(2) + 'px,' + (back * dy).toFixed(2) + 'px,0)';
        layers[i].style.opacity = back === 0 ? 1 : (0.62 - Math.min(0.45, back * 0.018)).toFixed(3);
        layers[i].style.filter = back === 0 ? 'none' : 'brightness(' + (0.72 - Math.min(0.4, back * 0.015)).toFixed(3) + ') saturate(.9)';
        if (back > 0) layers[i].classList.add('pm-back');
      }
      var chips = $$('.phases span', stageEl);
      var idx = p < .34 ? 0 : (p < .68 ? 1 : 2);
      chips.forEach(function (c, k) { c.classList.toggle('on', k === idx); });
    }
    if (reelEl && reelEl.parentNode && !reduce) {
      var rr = reelEl.getBoundingClientRect();
      var pr = Math.min(1, Math.max(0, (-rr.top) / Math.max(1, rr.height - window.innerHeight)));
      var tr = $('.track', reelEl);
      var dist = Math.max(0, (tr ? tr.scrollWidth : 0) - window.innerWidth + 60);
      if (tr) tr.style.transform = 'translate3d(' + (dist * pr).toFixed(1) + 'px,0,0)';
    }
    var hdr = $('.hdr');
    if (hdr) hdr.classList.toggle('pm-min', y > 40);
    stickyBuy(y);
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ---------------- sticky order bar ---------------- */
  var bar = null;
  function stickyBuy(y) {
    var p = curProduct();
    if (!p) { if (bar) bar.classList.remove('on'); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'pm-stickybuy';
      document.body.appendChild(bar);
    }
    var buy = $('#buy');
    bar.innerHTML = '<div class="nm">' + esc(shortName(p.name)) + '</div><div class="pr">' + egp(p.price_egp) + '</div>' +
      '<a class="go" href="' + (buy ? buy.getAttribute('href') : '#') + '" target="_blank" rel="noopener">اطلب على واتساب</a>';
    bar.classList.toggle('on', y > 320);
  }

  /* ---------------- pointer polish ---------------- */
  var cur = null;
  function initCursor() {
    if (!fine || reduce || cur) return;
    cur = document.createElement('div'); cur.className = 'pm-cursor'; document.body.appendChild(cur);
    var cx = -100, cy = -100, tx = -100, ty = -100;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      cx += (tx - cx) * .18; cy += (ty - cy) * .18;
      cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('a,button,.card');
      cur.classList.toggle('hot', !!t);
    });
    addEventListener('pointerdown', function (e) {
      var d = document.createElement('div'); d.className = 'pm-ripple';
      d.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:12px;height:12px';
      document.body.appendChild(d);
      setTimeout(function () { d.remove(); }, 620);
    });
  }
  function tiltCards(root) {
    if (!fine || reduce) return;
    $$('.card:not([data-tilt])', root || document).forEach(function (card) {
      card.setAttribute('data-tilt', '1');
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(900px) rotateY(' + (px * 7).toFixed(2) + 'deg) rotateX(' + (-py * 7).toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    try { inject(); tiltCards(); initCursor(); measure(); frame(); } catch (e) { /* keep original store */ }
  }
  fetch('data/products.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    DATA = (d.products || []).filter(function (p) { return !p.hidden; });
    READY = true;
    setTimeout(boot, 60);
  }).catch(function () { /* no data: stay quiet */ });

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () { measure(); onScroll(); });
  addEventListener('hashchange', function () { setTimeout(boot, 220); });
  var mo = new MutationObserver(function () { setTimeout(boot, 120); });
  var app0 = document.getElementById('app');
  if (app0) mo.observe(app0, { childList: true });
  setTimeout(boot, 900);
  setTimeout(function () { measure(); frame(); }, 2200);
})();
