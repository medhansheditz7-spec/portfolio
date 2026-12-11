(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ------------------------------------------------------------------ data */
  var W = 'assets/work/';
  var EPS = [
    {
      n: '01', title: 'Graphic Design',
      desc: 'Posters with a point of view. Editorial layouts, concept pieces and experiments where culture meets craft.',
      items: [
        { src: W + 'spider.jpg', alt: 'Spider-Man 2099 poster' },
        { src: W + 'duolingo.jpg', alt: 'Duolingo brutalist poster' },
        { src: W + 'love.jpg', alt: 'This Is Love poster' },
        { src: W + 'shoes.jpg', alt: 'Shoes poster' },
        { src: W + 'abstract.jpg', alt: 'Abstract editorial composition' },
        { drive: '1pwRmUrJB8PhgCxVf1dK2pUYdAIxoihKF', alt: 'Spotify editorial' }
      ]
    },
    {
      n: '02', title: 'Brand Content',
      desc: 'Content systems for founders who would rather be building. Visuals made for the feed, with strategy under every post.',
      items: [
        { src: W + 'prada.jpg', alt: 'Prada x Kolhapuri' },
        { src: W + 'killer.jpg', alt: 'Biggest killer of startups' },
        { src: W + 'success.jpg', alt: 'Success' },
        { drive: '1pk3MFCfb-8l53tQUH8jOS9QBg_Ru7AWC', alt: 'Hotels revenue' },
        { drive: '1Dj32r8xW8F25t3z0kdtEIEVRo3gk48jw', alt: 'Do not burn out' },
        { drive: '1ifUlFzBn-gFxe3ZTVQPOYyAPkHlbQHpi', alt: 'Holiday season' },
        { drive: '1KQ-iQVpiPr-VBIcpVi9JOw2baYwqNasC', alt: 'Yett' },
        { drive: '1vLda-Y5mwHUT9W25rElrmN9PecKvkZtx', alt: 'Bootstrapped' },
        { drive: '1ECUZEkML7ts4at2BuFfi9nAuHdUngpeK', alt: 'Artisan' },
        { drive: '12Zfh5QmtKZB6O4zQOHRpp8tCqMHXMTOi', alt: 'BITS IIT' },
        { drive: '1yoYw7upnKaHCvNWnYO6Vsb4vaPspR1hJ', alt: 'Start building' },
        { drive: '1m1gI_BXKJf-UORuBxNiRbMfuKDxYv3cW', alt: 'Camera to brand' }
      ]
    },
    {
      n: '03', title: 'Poster & Visual Work',
      desc: 'Fan art and character studies with no brief and no brakes. Personal taste, pushed as far as the skills allow.',
      items: [
        { src: W + 'deadpool.jpg', alt: 'Deadpool poster' },
        { src: W + 'chainsaw.jpg', alt: 'Chainsaw Man poster' },
        { src: W + 'manu.jpg', alt: 'Manchester United poster' },
        { drive: '1srbKqfED2Ir5ttZA2JDBwqzo3ImEbkXd', alt: 'Messi poster' },
        { drive: '1C-O50v5vb3t8wtVAxW0V5WWEqAHq-Dhs', alt: 'Maradona poster' },
        { drive: '1qylaBFZzg1smnjt5LM09r71g-b3G-y6P', alt: 'Abstract poster' },
        { drive: '1teZA-QESJQZuMX76my92USL6leTWGFJb', alt: 'Final poster' },
        { drive: '1XHIFMxqGGCdmfKaYh-AXkZhOjw3z2MKp', alt: 'CR7 poster' }
      ]
    },
    {
      n: '04', title: 'Social Media Carousels',
      desc: 'Ten carousels for founders, an athlete and an agency. Swipe through each one, or see the full strip.',
      carousels: [
        { id: 'c1', t: 'Content is an ecosystem', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c2', t: 'Goals need actions', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c3', t: 'Content on life support', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c4', t: 'Founders with branding', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c5', t: 'Patterns, not luck', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c6', t: 'A podcast over an MBA', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c7', t: 'Five seconds of courage', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c10', t: 'Mediocrity got a rebrand', u: 'firstprinciples.hq', n: 5, r: 'p' },
        { id: 'c8', t: 'My football journey', u: 'viyaan5_football', n: 7, r: 's' },
        { id: 'c9', t: 'Orange agency intro', u: 'sweet_oranges666', n: 5, r: 's' }
      ]
    }
  ];
  var CIMG = 'carousels/img/';

  function srcFor(it, size, alt) {
    if (it.src) return it.src;
    if (alt) return 'https://lh3.googleusercontent.com/d/' + it.drive + '=w' + size;
    return 'https://drive.google.com/thumbnail?id=' + it.drive + '&sz=w' + size;
  }

  /* --------------------------------------------------------------- helpers */
  function splitWords(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'w'; s.textContent = p; frag.appendChild(s); out.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
    return out;
  }

  function fitName() {
    var h = $('.name'); if (!h) return;
    var words = $$('.nm-w', h);
    var cs = getComputedStyle(h);
    var avail = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var mobile = window.innerWidth < 900;
    h.style.fontSize = '100px';
    var ws = words.map(function (w) { return w.getBoundingClientRect().width; });
    var s = mobile ? avail / Math.max.apply(null, ws) * 100 : avail / ((ws[0] + ws[1]) / 100 + 0.3);
    s = Math.min(s, mobile ? 150 : 400);
    h.style.fontSize = s + 'px';
    root.style.setProperty('--nameH', Math.round(h.offsetHeight) + 'px');
  }
  function fitAll() {
    $$('.fit').forEach(function (el) {
      var inner = el.firstElementChild; if (!inner) return;
      el.style.fontSize = '100px';
      var w = inner.getBoundingClientRect().width;
      el.style.fontSize = Math.min(el.clientWidth / w * 100 * 0.995, 520) + 'px';
    });
  }
  function layout() { fitName(); fitAll(); }

  /* name letters */
  $$('.nm-w').forEach(function (w) {
    var t = w.textContent; w.textContent = '';
    t.split('').forEach(function (ch) {
      var m = document.createElement('span'); m.className = 'nm-m';
      var l = document.createElement('span'); l.className = 'nm-l'; l.textContent = ch;
      m.appendChild(l); w.appendChild(m);
    });
  });
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); if (hasGsap) ScrollTrigger.refresh(); });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { layout(); }, 120); });

  /* ------------------------------------------------------ overlay + lightbox */
  var lenis = null;
  var vg = $('#vg');
  var ep = $('#ep'), gal = $('#gal'), lb = $('#lb'), lbStage = $('#lb-stage'), lbN = $('#lb-n');
  var curEp = null, lastFocus = null, lbItems = [], lbIndex = 0, lbOpen = false, epIO = null;

  function lockScroll(on) { if (lenis) { on ? lenis.stop() : lenis.start(); } else { document.body.style.overflow = on ? 'hidden' : ''; } }

  function buildGallery(data) {
    gal.innerHTML = '';
    gal.classList.toggle('cg', !!data.carousels);
    if (epIO) epIO.disconnect();
    if (data.carousels) { buildCarousels(data); return; }
    epIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); epIO.unobserve(e.target); } });
    }, { root: ep, rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    data.items.forEach(function (it, i) {
      var f = document.createElement('figure'); f.className = 'gi sk'; f.tabIndex = 0;
      f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'View ' + it.alt);
      f.setAttribute('data-cursor', 'View');
      var img = new Image(); img.alt = it.alt; img.decoding = 'async'; img.loading = i < 6 ? 'eager' : 'lazy';
      var tried = 0;
      img.onload = function () { f.classList.remove('sk'); };
      img.onerror = function () {
        if (it.drive && tried === 0) { tried = 1; img.src = srcFor(it, 1000, true); }
        else { f.classList.add('er'); }
      };
      img.src = srcFor(it, 1000, false);
      f.appendChild(img);
      var open = function () { openLb(data, i); };
      f.addEventListener('click', open);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      gal.appendChild(f);
      epIO.observe(f);
    });
  }

  /* EP.04: each carousel is a swipeable post; "Full strip" shows how the slides join */
  function buildCarousels(data) {
    epIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); epIO.unobserve(e.target); } });
    }, { root: ep, rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    data.carousels.forEach(function (c, ci) {
      var card = document.createElement('article'); card.className = 'cp ' + (c.r === 's' ? 'sq' : 'pt');
      card.setAttribute('aria-label', c.t + ', carousel of ' + c.n + ' slides');
      var slides = '', dots = '';
      for (var k = 1; k <= c.n; k++) {
        slides += '<img src="' + CIMG + c.id + '-' + k + '.jpg" alt="' + c.t + ', slide ' + k + ' of ' + c.n + '" draggable="false" decoding="async" loading="' + (ci < 2 && k === 1 ? 'eager' : 'lazy') + '">';
        dots += '<i' + (k === 1 ? ' class="on"' : '') + '></i>';
      }
      card.innerHTML =
        '<div class="cp-h"><span class="cp-av" aria-hidden="true">' + c.u.charAt(0).toUpperCase() + '</span><span class="cp-u">' + c.u + '</span><span class="cp-c mono" aria-live="polite">1 / ' + c.n + '</span></div>' +
        '<div class="cp-v">' +
          '<div class="cp-tr" tabindex="0" aria-label="Slides, swipe sideways">' + slides + '</div>' +
'<button class="cp-a pv" type="button" aria-label="Previous slide" disabled>&larr;</button><button class="cp-a nx" type="button" aria-label="Next slide">&rarr;</button>' +
        '</div>' +
        '<div class="cp-f"><div class="cp-dots" aria-hidden="true">' + dots + '</div>' +
          '<button class="cp-s" type="button">Full strip</button></div>' +
        '<h4 class="cp-t">' + c.t + '</h4>';
      gal.appendChild(card);
      epIO.observe(card);
      var tr = card.querySelector('.cp-tr'), cnt = card.querySelector('.cp-c'),
        ds = card.querySelectorAll('.cp-dots i'), pv = card.querySelector('.pv'), nx = card.querySelector('.nx'), idx = 0;
      function at() { return Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); }
      function sync() {
        var i = Math.max(0, Math.min(c.n - 1, at())); if (i === idx && cnt.textContent.indexOf(String(i + 1) + ' ') === 0) return;
        idx = i; cnt.textContent = (i + 1) + ' / ' + c.n;
        for (var q = 0; q < ds.length; q++) ds[q].className = q === i ? 'on' : '';
        pv.disabled = i === 0; nx.disabled = i === c.n - 1;
      }
      var sr = 0; tr.addEventListener('scroll', function () { cancelAnimationFrame(sr); sr = requestAnimationFrame(sync); }, { passive: true });
      /* until someone touches this carousel, keep it on slide 1 while images arrive (some browsers re-snap on load) */
      var touched = false;
      ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(function (ev) { tr.addEventListener(ev, function () { touched = true; }, { passive: true }); });
      Array.prototype.forEach.call(tr.querySelectorAll('img'), function (im) {
        im.addEventListener('load', function () { if (!touched && tr.scrollLeft !== 0) { tr.scrollLeft = 0; sync(); } });
      });
      function go(d) { touched = true; tr.scrollTo({ left: (at() + d) * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
      pv.addEventListener('click', function () { go(-1); });
      nx.addEventListener('click', function () { go(1); });
      tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
      /* mouse drag on desktop (touch swipes natively) */
      var dn = false, sx = 0, sl = 0;
      tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; dn = true; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('dr'); });
      window.addEventListener('pointermove', function (e) { if (dn) tr.scrollLeft = sl - (e.clientX - sx); });
      window.addEventListener('pointerup', function () {
        if (!dn) return; dn = false; tr.classList.remove('dr');
        var d = tr.scrollLeft - sl, w = tr.clientWidth, base = Math.round(sl / w);
        tr.scrollTo({ left: (base + (d > w * 0.12 ? 1 : d < -w * 0.12 ? -1 : 0)) * w, behavior: 'smooth' });
      });
      card.querySelector('.cp-s').addEventListener('click', function (e) { openStrip(c, e.currentTarget); });
    });
  }

  /* full strip in the viewer: fitted on wide screens, tap to zoom and pan; zoomed on phones */
  var stripFocus = null;
  function openStrip(c, from) {
    stripFocus = from;
    lbOpen = true; lb.classList.add('on'); lb.setAttribute('data-strip', '1');
    lbStage.innerHTML = ''; lbN.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'stp';
    var img = new Image(); img.alt = c.t + ', all ' + c.n + ' slides joined'; img.draggable = false; img.decoding = 'async';
    img.src = CIMG + c.id + '-strip.jpg';
    wrap.appendChild(img); lbStage.appendChild(wrap);
    var zoomed = window.innerWidth < 900;
    function setZoom(z) { zoomed = z; wrap.classList.toggle('z', z); zb.textContent = z ? 'Fit to screen' : 'Zoom in'; if (!z) wrap.scrollLeft = 0; }
    var t = document.createElement('span'); t.textContent = c.t; t.style.color = 'var(--bmute)'; t.style.padding = '6px 2px';
    var zb = document.createElement('button'); zb.type = 'button';
    zb.onclick = function () { setZoom(!zoomed); };
    lbN.appendChild(t); lbN.appendChild(zb);
    setZoom(zoomed);
    var dn = false, sx = 0, sl = 0, mv = 0;
    wrap.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; dn = true; mv = 0; sx = e.clientX; sl = wrap.scrollLeft; wrap.classList.add('dr'); });
    wrap.addEventListener('pointermove', function (e) { if (!dn) return; mv += Math.abs(e.movementX || 0); wrap.scrollLeft = sl - (e.clientX - sx); });
    var up = function () { if (!dn) return; dn = false; wrap.classList.remove('dr'); };
    wrap.addEventListener('pointerup', function (e) { var was = dn && mv < 6; up(); if (was && e.pointerType === 'mouse' && !zoomed) setZoom(true); });
    wrap.addEventListener('pointerleave', up);
    if (hasGsap && !reduce) gsap.fromTo(img, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' });
    setTimeout(function () { $('#lb-x').focus({ preventScroll: true }); }, 40);
  }

  function openEp(i, trigger, push) {
    var data = EPS[i - 1]; if (!data) return;
    var wasOpen = ep.classList.contains('on');
    curEp = i; lastFocus = wasOpen ? lastFocus : (trigger || document.activeElement);
    $('#ep-n').textContent = 'EP.' + data.n;
    $('#ep-title').textContent = data.title;
    $('#ep-desc').textContent = data.desc;
    var nx = EPS[i] ? (i + 1) : 0;
    var nb = $('#ep-next');
    nb.textContent = nx ? 'Next: EP.' + EPS[i].n + ' ' + EPS[i].title + ' →' : 'Back to the work';
    nb.setAttribute('data-next', nx);
    buildGallery(data);
    ep.classList.add('on'); ep.scrollTop = 0;
    if (!wasOpen) lockScroll(true);
    if (push !== false) { try { history.pushState({ ep: i }, '', '#ep-' + i); } catch (e) {} }
    if (hasGsap && !reduce) {
      gsap.killTweensOf(ep);
      gsap.fromTo(ep, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: wasOpen ? 0.7 : 1, ease: 'power4.inOut', onComplete: function () { gsap.set(ep, { clearProps: 'clipPath' }); } });
      gsap.fromTo('#ep-title', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power4.out', delay: 0.45 });
      gsap.fromTo('#ep-n,#ep-desc', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.6, stagger: 0.1 });
    }
    setTimeout(function () { var c = $('#ep-close'); if (c) c.focus({ preventScroll: true }); }, 60);
  }

  function closeEp(fromPop) {
    if (!ep.classList.contains('on')) return;
    if (!fromPop) { try { if (location.hash.indexOf('#ep-') === 0) history.back(); } catch (e) {} }
    var done = function () {
      ep.classList.remove('on'); gal.innerHTML = ''; if (hasGsap) gsap.set(ep, { clearProps: 'clipPath' });
      lockScroll(false); curEp = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (hasGsap && !reduce) gsap.to(ep, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power4.inOut', onComplete: done });
    else done();
  }

  function lbRender() {
    var it = lbItems[lbIndex];
    lbStage.innerHTML = '';
    var img = new Image(); img.alt = it.alt;
    var tried = 0;
    img.onerror = function () { if (it.drive && tried === 0) { tried = 1; img.src = srcFor(it, 1800, true); } };
    img.src = srcFor(it, 1800, false);
    lbStage.appendChild(img);
    lbN.innerHTML = '';
    var p = document.createElement('button'); p.type = 'button'; p.textContent = '← Prev';
    var c = document.createElement('span'); c.textContent = (lbIndex + 1) + ' / ' + lbItems.length; c.style.padding = '6px 2px'; c.style.color = 'var(--bmute)';
    var n = document.createElement('button'); n.type = 'button'; n.textContent = 'Next →';
    p.onclick = function () { lbStep(-1); }; n.onclick = function () { lbStep(1); };
    lbN.appendChild(p); lbN.appendChild(c); lbN.appendChild(n);
    if (hasGsap && !reduce) gsap.fromTo(img, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' });
  }
  function lbStep(d) { lbIndex = (lbIndex + d + lbItems.length) % lbItems.length; lbRender(); }
  function openLb(data, i) {
    lbItems = data.items.filter(function (it, idx) { return !gal.children[idx] || !gal.children[idx].classList.contains('er'); });
    lbIndex = Math.max(0, lbItems.indexOf(data.items[i]));
    lbOpen = true; lb.classList.add('on'); lbRender();
    setTimeout(function () { $('#lb-x').focus({ preventScroll: true }); }, 40);
  }
  function openVideo(id, isShort) {
    if (location.protocol === 'file:') { window.open(isShort ? 'https://www.youtube.com/shorts/' + id : 'https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); return; }
    lbOpen = true; lb.classList.add('on'); lbStage.innerHTML = ''; lbN.innerHTML = '';
    lockScroll(true);
    var v = document.createElement('div'); v.className = 'vid' + (isShort ? ' p' : '');
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
    f.title = 'Video player'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true;
    v.appendChild(f); lbStage.appendChild(v);
    var a = document.createElement('a'); a.href = isShort ? 'https://www.youtube.com/shorts/' + id : 'https://www.youtube.com/watch?v=' + id;
    a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open on YouTube ↗'; lbN.appendChild(a);
    lb.setAttribute('data-video', '1');
    setTimeout(function () { $('#lb-x').focus({ preventScroll: true }); }, 40);
  }
  function closeLb() {
    if (!lbOpen) return;
    lbOpen = false; lb.classList.remove('on'); lbStage.innerHTML = ''; lbN.innerHTML = '';
    if (lb.getAttribute('data-strip')) { lb.removeAttribute('data-strip'); if (stripFocus && stripFocus.focus) stripFocus.focus({ preventScroll: true }); stripFocus = null; }
    if (lb.getAttribute('data-video')) { lb.removeAttribute('data-video'); if (!ep.classList.contains('on') && !vg.classList.contains('on')) lockScroll(false); }
  }

  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openEp(parseInt(b.getAttribute('data-open'), 10), b); }); });
  $('#ep-close').addEventListener('click', function () { closeEp(false); });
  $('#ep-next').addEventListener('click', function (e) {
    var nx = parseInt(e.currentTarget.getAttribute('data-next'), 10);
    if (nx) openEp(nx, null, false); else closeEp(false);
  });
  $('#lb-x').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbStage) closeLb(); });
  $$('[data-play]').forEach(function (b) { b.addEventListener('click', function () { openVideo(b.getAttribute('data-play'), !!b.getAttribute('data-short')); }); });

  /* --------------------------------------------------- drive-hosted work */
  var IG = 'https://instagram.com/medhansh_._editx';
  var SOCIAL = [
    { id: '1zW7XmUwdX4Q-2S8_rSVuvaGKNnuL6P6j', t: 'Phonk' },
    { id: '1T_GxuqcSuk0Fp692ftKsrhl6iO8ADqMo', t: 'RoomEase' },
    { id: '1PDCEOADnXg7wf_oASqSWWvJNAyLqvC8C', t: 'Montage' },
    { id: '14M6zz7cuI7y0GKC7DBZKzoSDWX3-A3qC', t: 'Storytime' },
    { id: '1FNWHQO043rc-qYiOY67_ODsV4ArU4-J6', t: 'Goal' },
    { id: '1-5quglLG1QaSpF54Y6Lr-EsEeuzCFI4A', t: 'Intro' },
    { id: '1o3RZNh_s3NZduncbgWvWWCASOqT39jWm', t: 'Game practice' },
    { id: '1qqo6ESUjl_yMDvPYRFk_QRODH6_nJcW8', t: 'Football edit' }
  ];
  var VIDS = [
    { id: '1E4kkLPgp27pIuj4MCVtzP4uHroGHfAJB', t: 'Zoro AMV', g: 'AMVs' },
    { id: '1crmedi73oui36kac4c7ejUELsXfbubxE', t: 'Tanjiro AMV', g: 'AMVs' },
    { id: '1E-dp6KYJy_t6zXJWGBtvqwyX4AU64DHo', t: 'Toji edit', g: 'AMVs' },
    { id: '1jf6W9YQK99fxul9yJKSwPOg2WhZQQl5A', t: 'Luffy 5 stages', g: 'AMVs' },
    { id: '1FOgbzCG0YMzsgua4KF5mHFROGfirJY2K', t: "Miguel O'Hara", g: 'AMVs' },
    { id: '1SzFrSC2ESco9vlLCa_Zi8BVyYEyXJetp', t: 'UNESCO edit', g: 'Edits' },
    { id: '17eoNOo2TrB6IyN6pWabP17dLna_iYkym', t: 'Sh4hir edit', g: 'Edits' },
    { id: '1zW7XmUwdX4Q-2S8_rSVuvaGKNnuL6P6j', t: 'Phonk', g: 'Football' },
    { id: '1PDCEOADnXg7wf_oASqSWWvJNAyLqvC8C', t: 'Montage', g: 'Football' },
    { id: '1FNWHQO043rc-qYiOY67_ODsV4ArU4-J6', t: 'Goal', g: 'Football' },
    { id: '1o3RZNh_s3NZduncbgWvWWCASOqT39jWm', t: 'Game practice', g: 'Football' },
    { id: '1qqo6ESUjl_yMDvPYRFk_QRODH6_nJcW8', t: 'Football edit', g: 'Football' },
    { id: '1T_GxuqcSuk0Fp692ftKsrhl6iO8ADqMo', t: 'RoomEase', g: 'Storytime' },
    { id: '14M6zz7cuI7y0GKC7DBZKzoSDWX3-A3qC', t: 'Storytime', g: 'Storytime' },
    { id: '1-5quglLG1QaSpF54Y6Lr-EsEeuzCFI4A', t: 'Intro presentation', g: 'Storytime' }
  ];
  function dThumb(id, w, alt) { return alt ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + w : 'https://lh3.googleusercontent.com/d/' + id + '=w' + w; }
  function dImg(id, w, host) {
    var im = new Image(), tried = 0; im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.draggable = false;
    im.onerror = function () { if (!tried) { tried = 1; im.src = dThumb(id, w, true); } else if (host) host.classList.add('er'); };
    im.src = dThumb(id, w, false);
    return im;
  }

  /* social: rows drift on their own and follow the cursor; a click blurs the page, then Instagram opens */
  (function () {
    var sg = $('#sg'); if (!sg) return;
    var veil = $('#sg-veil'), vimg = $('img', veil), vcard = $('.sg-card', veil);
    var rows = [], tiles = [];
    function rot(arr, n) { return arr.slice(n).concat(arr.slice(0, n)); }
    [0].forEach(function (off, ri) {
      var row = document.createElement('div'); row.className = 'sg-row';
      var order = rot(SOCIAL, off);
      for (var c = 0; c < 3; c++) {
        order.forEach(function (it) {
          var a = document.createElement('a'); a.className = 'sg-t'; a.href = it.u || IG; a.target = '_blank'; a.rel = 'noopener';
          a.setAttribute('data-cursor', 'Instagram'); a.setAttribute('aria-label', it.t + ', open on Instagram'); a.setAttribute('data-id', it.id);
          if (c > 0) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); }
          a.appendChild(dImg(it.id, 480, a));
          var b = document.createElement('b'); b.textContent = it.t; a.appendChild(b);
          row.appendChild(a);
        });
      }
      sg.appendChild(row);
      rows.push({ el: row, x: 0, dir: -1, k: 1, setW: 0 });
    });
    var N = SOCIAL.length;
    function measure() {
      tiles = $$('.sg-t', sg).map(function (t) { return { el: t, c: t.offsetLeft + t.offsetWidth / 2 }; });
      rows.forEach(function (r) {
        var kids = r.el.children; r.setW = kids[N].offsetLeft - kids[0].offsetLeft;
        if (!r.setW) return;
        while (r.x <= -r.setW) r.x += r.setW; while (r.x > 0) r.x -= r.setW;
        if (r.x === 0) r.x = r.dir > 0 ? -r.setW * 0.5 : -r.setW * 0.3 * (1 + rows.indexOf(r));
      });
    }
    var vis = false, running = false, last = 0, ptr = 0, ptrS = 0, drag = false, moved = 0, lastX = 0, inertia = 0;
    var BASE = 26, MAX = 340;
    function frame(t) {
      if (!vis) { running = false; return; }
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      ptrS += (ptr - ptrS) * Math.min(1, dt * 4);
      inertia *= Math.pow(0.001, dt);
      rows.forEach(function (r) {
        if (!r.setW) return;
        var v = r.dir * BASE * r.k - ptrS * MAX * r.k + inertia * r.k * 60;
        r.x += v * dt;
        if (r.x <= -r.setW) r.x += r.setW; else if (r.x > 0) r.x -= r.setW;
        r.el.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,0,0)';
      });
      /* the reel nearest the centre comes forward, the rest settle back */
      var half = sg.clientWidth / 2, x0 = rows[0].x;
      for (var ti = 0; ti < tiles.length; ti++) {
        var d = Math.min(1, Math.abs(tiles[ti].c + x0 - half) / (half * 1.1));
        var e = d * d * (3 - 2 * d);
        tiles[ti].el.style.transform = 'scale(' + (1 - e * 0.24).toFixed(3) + ')';
        tiles[ti].el.style.opacity = (1 - e * 0.55).toFixed(3);
      }
      requestAnimationFrame(frame);
    }
    function go() { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) go(); }, { rootMargin: '80px 0px' }).observe(sg);
    } else { vis = true; go(); }
    if (fine) {
      sg.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var rc = sg.getBoundingClientRect(); ptr = Math.max(-1, Math.min(1, ((e.clientX - rc.left) / rc.width - 0.5) * 2));
      });
      sg.addEventListener('pointerleave', function () { ptr = 0; });
    }
    sg.addEventListener('dragstart', function (e) { e.preventDefault(); });
    sg.addEventListener('pointerdown', function (e) { drag = true; moved = 0; lastX = e.clientX; sg.classList.add('drag'); });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); inertia = dx * 0.5;
      rows.forEach(function (r) { r.x += dx * r.k; });
    });
    function endDrag() { drag = false; sg.classList.remove('drag'); }
    window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
    sg.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('.sg-t') : null; if (!t) return;
      if (moved > 8) { e.preventDefault(); return; }
      vimg.src = dThumb(t.getAttribute('data-id'), 700, false);
      veil.classList.add('on');
      if (hasGsap && !reduce) {
        gsap.killTweensOf([vimg, vcard, '.sg-say']);
        gsap.fromTo(vimg, { filter: 'blur(34px)', scale: 1.4 }, { filter: 'blur(0px)', scale: 1.05, duration: 0.9, ease: 'power3.out' });
        gsap.fromTo(vcard, { scale: 0.86 }, { scale: 1, duration: 0.9, ease: 'power3.out' });
        gsap.fromTo('.sg-say', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.25, ease: 'power3.out' });
      }
      setTimeout(function () { veil.classList.remove('on'); }, 1800);
    });
    window.addEventListener('resize', function () { measure(); });
    var mi = 0; (function again() { measure(); if (rows[0].setW === 0 && mi++ < 20) setTimeout(again, 200); })();
    window.addEventListener('load', measure);
  })();

  /* all motion: every clip plays right here, nothing leaves the site */
  var vgBuilt = false, vgIO = null, vgFocus = null;
  function openDrive(id, title) {
    lbOpen = true; lb.classList.add('on'); lbStage.innerHTML = ''; lbN.innerHTML = '';
    lockScroll(true);
    var v = document.createElement('div'); v.className = 'vid';
    var f = document.createElement('iframe');
    f.src = 'https://drive.google.com/file/d/' + id + '/preview';
    f.title = title; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'no-referrer';
    v.appendChild(f); lbStage.appendChild(v);
    var cp = document.createElement('span'); cp.textContent = title; cp.style.color = 'var(--bmute)'; lbN.appendChild(cp);
    lb.setAttribute('data-video', '1');
    setTimeout(function () { $('#lb-x').focus({ preventScroll: true }); }, 40);
  }
  function buildVg(filter) {
    var grid = $('#vg-grid'); grid.innerHTML = '';
    if (vgIO) vgIO.disconnect();
    vgIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); vgIO.unobserve(e.target); } });
    }, { root: vg, rootMargin: '0px 0px -4% 0px', threshold: 0.05 });
    var list = VIDS.filter(function (v) { return filter === 'All' || v.g === filter; });
    list.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'vg-c'; b.setAttribute('data-cursor', 'Play'); b.setAttribute('aria-label', 'Play ' + it.t);
      var th = document.createElement('span'); th.className = 'th'; th.appendChild(dImg(it.id, 640, b));
      var cap = document.createElement('span'); cap.className = 'cap'; cap.innerHTML = '<em></em><span></span>';
      cap.firstChild.textContent = it.t; cap.firstChild.style.fontStyle = 'normal'; cap.lastChild.textContent = it.g;
      b.appendChild(th); b.appendChild(cap);
      b.addEventListener('click', function () { openDrive(it.id, it.t); });
      grid.appendChild(b); vgIO.observe(b);
    });
    $('#vg-count').textContent = list.length + (list.length === 1 ? ' video' : ' videos');
  }
  function openVg() {
    if (!vgBuilt) {
      var tabs = $('#vg-tabs'); var cur = 'All';
      ['All', 'AMVs', 'Edits', 'Football', 'Storytime'].forEach(function (g) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = g; b.setAttribute('aria-selected', g === 'All' ? 'true' : 'false');
        b.addEventListener('click', function () {
          $$('button', tabs).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
          cur = g; buildVg(g); vg.scrollTop = Math.min(vg.scrollTop, tabs.offsetTop);
        });
        tabs.appendChild(b);
      });
      vgBuilt = true;
    }
    buildVg('All');
    $$('#vg-tabs button').forEach(function (x, i) { x.setAttribute('aria-selected', i === 0 ? 'true' : 'false'); });
    vgFocus = document.activeElement;
    vg.classList.add('on'); vg.scrollTop = 0; lockScroll(true);
    if (hasGsap && !reduce) {
      gsap.killTweensOf(vg);
      gsap.fromTo(vg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power4.inOut', onComplete: function () { gsap.set(vg, { clearProps: 'clipPath' }); } });
      gsap.fromTo('#vg .ep-head h2', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power4.out', delay: 0.45 });
      gsap.fromTo('#vg .ep-n, #vg .ep-head p', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.6, stagger: 0.1 });
    }
    setTimeout(function () { $('#vg-close').focus({ preventScroll: true }); }, 60);
  }
  function closeVg() {
    if (!vg.classList.contains('on')) return;
    var done = function () {
      vg.classList.remove('on'); $('#vg-grid').innerHTML = ''; if (hasGsap) gsap.set(vg, { clearProps: 'clipPath' });
      if (!ep.classList.contains('on')) lockScroll(false);
      if (vgFocus && vgFocus.focus) vgFocus.focus({ preventScroll: true });
    };
    if (hasGsap && !reduce) gsap.to(vg, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power4.inOut', onComplete: done });
    else done();
  }
  $('#vg-open').addEventListener('click', openVg);
  $('#vg-close').addEventListener('click', closeVg);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (lbOpen) closeLb(); else if (menuOpen) closeMenu(); else if (vg.classList.contains('on')) closeVg(); else closeEp(false); }
    else if (lbOpen && !lb.getAttribute('data-video')) { if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); }
  });
  window.addEventListener('popstate', function () {
    if (lbOpen) closeLb();
    if (ep.classList.contains('on') && location.hash.indexOf('#ep-') !== 0) closeEp(true);
  });

  /* ------------------------------------------------------------- menu (mobile) */
  var menu = $('#menu'), menuBtn = $('.menu-btn'), menuX = $('.menu-x'), menuOpen = false;
  function openMenu() {
    menuOpen = true; menu.classList.add('on'); menuBtn.setAttribute('aria-expanded', 'true'); lockScroll(true);
    if (hasGsap && !reduce) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power4.inOut' });
      gsap.fromTo('.menu ul a', { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.07, delay: 0.25 });
    } else { menu.style.clipPath = 'none'; }
    setTimeout(function () { var a = $('.menu a'); if (a) a.focus({ preventScroll: true }); }, 80);
  }
  function closeMenu(cb) {
    if (!menuOpen) { if (cb) cb(); return; }
    menuOpen = false; menuBtn.setAttribute('aria-expanded', 'false');
    var done = function () { menu.classList.remove('on'); lockScroll(false); if (cb) cb(); };
    if (hasGsap && !reduce) gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'power4.inOut', onComplete: done }); else done();
  }
  menuBtn.addEventListener('click', openMenu);
  menuX.addEventListener('click', function () { closeMenu(); });

  /* anchor scrolling */
  function goTo(hash) {
    var t = hash === '#top' ? 0 : $(hash); if (t === null) return;
    if (lenis) lenis.scrollTo(t, { duration: 1.8, easing: function (x) { return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); } });
    else if (t === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href'); if (h.length < 2) return;
      e.preventDefault();
      if (menuOpen) closeMenu(function () { goTo(h); }); else goTo(h);
    });
  });

  /* ----------------------------------------------- page transitions */
  var curtain = $('.curtain');
  function leaveTo(href) {
    if (reduce || !curtain) { location.href = href; return; }
    try { sessionStorage.setItem('mt-curtain', '1'); } catch (e) {}
    curtain.classList.add('cover');
    setTimeout(function () { location.href = href; }, 720);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|https?:)/.test(href)) return;
    e.preventDefault();
    if (menuOpen) closeMenu(function () { leaveTo(href); }); else leaveTo(href);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && curtain) { curtain.classList.remove('cover'); root.classList.remove('curtain-in'); }
  });
  function arrive() {
    var had = false;
    try { had = !!sessionStorage.getItem('mt-curtain'); sessionStorage.removeItem('mt-curtain'); } catch (e) {}
    if (had && curtain && !reduce) {
      void curtain.offsetWidth;
      curtain.classList.add('leave');
      setTimeout(function () { root.classList.remove('curtain-in'); curtain.classList.remove('leave'); }, 1000);
    } else { root.classList.remove('curtain-in'); }
  }
  var userMoved = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, function () { userMoved = true; }, { passive: true, once: true }); });
  function settleHash() {
    if (!location.hash || location.hash.length < 2) return;
    jumpHash();
    var step = function () { if (!userMoved) jumpHash(); };
    var run = function () { setTimeout(step, 80); setTimeout(step, 700); setTimeout(step, 1600); };
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
  }
  function jumpHash() {
    var h = location.hash;
    if (!h || h.length < 2 || h.indexOf('#ep-') === 0) return;
    var t = null; try { t = $(h); } catch (e) {}
    if (!t) return;
    if (lenis) lenis.scrollTo(t, { immediate: true, force: true }); else t.scrollIntoView();
  }

  /* ---------------------------------------------------------------- form */
  var form = $('#cf'), st = $('#cf-status');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var name = $('#f-name').value.trim(), email = $('#f-email').value.trim(), msg = $('#f-msg').value.trim();
    if (!name || !email || !msg) { st.textContent = 'Please fill in all three fields, so I know who to answer.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { st.textContent = 'That email address does not look right.'; return; }
    var btn = form.querySelector('.send'); btn.disabled = true; st.textContent = 'Sending...';
    try {
      var formData = new FormData();
      formData.append('q2_fullName', name);
      formData.append('q3_emailAddress', email);
      formData.append('q4_message', msg);
      formData.append('formID', '261585350797065');
      await fetch('https://submit.jotform.com/submit/261585350797065/', { method: 'POST', mode: 'no-cors', body: formData });
      st.textContent = 'Sent. Thank you, I will reply soon.';
      form.reset();
      if (window.__fx) { var br = btn.getBoundingClientRect(); window.__fx.burst(br.left + br.width / 2, br.top + br.height / 2, 46); }
    } catch (err) {
      st.textContent = 'That did not go through. Please email medhansh.editz7@gmail.com directly.';
    }
    btn.disabled = false;
  });

  /* ------------------------------------------------------- motion videos
     Muted preview that starts when the clip is reached and resumes on hover.
     Uses the YouTube player API so playback is checked, retried and, if it cannot
     happen (opened from a folder, blocked, offline), the thumbnail stays with a clear tap prompt. */
  var boxes = $$('.box[data-yt]');
  var onFile = location.protocol === 'file:';
  var vstate = [];
  function chip(box, text) {
    var c = box.querySelector('.vchip');
    if (!c) { c = document.createElement('span'); c.className = 'vchip'; c.setAttribute('aria-hidden', 'true'); box.appendChild(c); }
    c.textContent = text;
  }
  function vGiveUp(st, text) { st.dead = true; st.box.classList.remove('vplaying'); st.box.classList.add('vstuck'); chip(st.box, text || 'Tap to watch'); }
  function vSync(st) {
    if (st.dead || !st.ready) return;
    var want = (st.vis || st.hover) && !document.hidden;
    try {
      if (want) {
        st.p.mute();
        if (st.p.getPlayerState() !== 1) { st.p.playVideo(); vWatch(st); }
      } else if (st.p.getPlayerState() === 1) { st.p.pauseVideo(); }
    } catch (err) { /* player not ready yet */ }
  }
  function vWatch(st) {
    clearTimeout(st.wd);
    st.wd = setTimeout(function () {
      if (st.dead || !(st.vis || st.hover)) return;
      var state = -2; try { state = st.p.getPlayerState(); } catch (err) { /* ignore */ }
      if (state === 1 || state === 3) return;
      st.tries = (st.tries || 0) + 1;
      if (st.tries > 2) { vGiveUp(st, 'Tap to play'); return; }
      try { st.p.mute(); st.p.playVideo(); } catch (err) { /* ignore */ }
      vWatch(st);
    }, 3200);
  }
  function vPlain(st) { /* fallback when the player API is unreachable: plain muted embed */
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + st.id + '?autoplay=1&mute=1&loop=1&playlist=' + st.id + '&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3';
    f.title = 'Motion reel preview'; f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.setAttribute('tabindex', '-1'); f.setAttribute('aria-hidden', 'true');
    f.addEventListener('load', function () { st.box.classList.add('vplaying'); });
    st.box.insertBefore(f, st.box.firstChild);
  }
  var ytQ = [], ytLoading = false, ytFailed = false;
  function ytApi(cb) {
    if (window.YT && window.YT.Player) { cb(true); return; }
    if (ytFailed) { cb(false); return; }
    ytQ.push(cb);
    if (ytLoading) return;
    ytLoading = true;
    var prev = window.onYouTubeIframeAPIReady, done = false;
    function flush(ok) { if (done) return; done = true; ytFailed = !ok; ytQ.splice(0).forEach(function (f) { f(ok); }); }
    window.onYouTubeIframeAPIReady = function () { if (typeof prev === 'function') prev(); flush(true); };
    var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = function () { flush(false); };
    document.head.appendChild(sc);
    setTimeout(function () { flush(!!(window.YT && window.YT.Player)); }, 7000);
  }
  function vStart(st) {
    if (st.started) return; st.started = true;
    ytApi(function (ok) {
      if (!ok) { vPlain(st); return; }
      var holder = document.createElement('div'); st.box.insertBefore(holder, st.box.firstChild);
      st.p = new window.YT.Player(holder, {
        host: 'https://www.youtube-nocookie.com', videoId: st.id, width: '100%', height: '100%',
        playerVars: { autoplay: 0, mute: 1, controls: 0, loop: 1, playlist: st.id, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, iv_load_policy: 3, fs: 0, enablejsapi: 1, origin: location.origin },
        events: {
          onReady: function (e) {
            st.ready = true;
            var fr = e.target.getIframe && e.target.getIframe();
            if (fr) { fr.setAttribute('tabindex', '-1'); fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); fr.title = 'Motion reel preview'; }
            e.target.mute(); vSync(st);
          },
          onStateChange: function (e) {
            if (e.data === 1) { st.tries = 0; clearTimeout(st.wd); st.box.classList.remove('vstuck'); st.box.classList.add('vplaying'); }
            else if (e.data === 0) { try { e.target.playVideo(); } catch (err) { /* ignore */ } }
            else if (e.data === 2 && (st.vis || st.hover) && !document.hidden) { vSync(st); }
          },
          onError: function () { vGiveUp(st, 'Tap to watch'); }
        }
      });
    });
  }
  if (boxes.length) {
    boxes.forEach(function (b) {
      var st = { box: b, id: b.getAttribute('data-yt'), vis: false, hover: false, ready: false, dead: false };
      vstate.push(st);
      if (onFile) { vGiveUp(st, 'Plays once the site is live'); return; }
      if (reduce) { vGiveUp(st, 'Tap to play'); return; }
      var host = b.closest('.mc') || b;
      host.addEventListener('mouseenter', function () { st.hover = true; vStart(st); vSync(st); });
      host.addEventListener('mouseleave', function () { st.hover = false; vSync(st); });
    });
    if ('IntersectionObserver' in window && !onFile && !reduce) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var st = vstate[boxes.indexOf(e.target)]; if (!st) return;
          st.vis = e.isIntersecting && e.intersectionRatio >= 0.3;
          if (e.isIntersecting) vStart(st);
          vSync(st);
        });
      }, { threshold: [0, 0.3, 0.6], rootMargin: '120px 0px' });
      boxes.forEach(function (b) { vio.observe(b); });
    }
    document.addEventListener('visibilitychange', function () { vstate.forEach(vSync); });
  }

  /* ----------------------------------------------------------- cursor */
  if (fine && hasGsap) {
    root.classList.add('has-cursor');
    var cur = $('.cur'), ring = $('.cur-ring'), lab = $('span', ring);
    var cx = gsap.quickTo(cur, 'x', { duration: 0.12, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.12, ease: 'power3' });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    var shown = false;
    window.addEventListener('mousemove', function (e) {
      if (!shown) { shown = true; gsap.set([cur, ring], { x: e.clientX, y: e.clientY }); root.classList.add('cur-on'); }
      cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cursor],a,button') : null;
      var label = t && t.getAttribute('data-cursor');
      if (label) { lab.textContent = label; ring.classList.add('lbl'); gsap.to(ring, { scale: 2.1, duration: 0.4, ease: 'power3.out' }); }
      else if (t) { ring.classList.remove('lbl'); gsap.to(ring, { scale: 1.5, duration: 0.4, ease: 'power3.out' }); }
      else { ring.classList.remove('lbl'); gsap.to(ring, { scale: 1, duration: 0.4, ease: 'power3.out' }); }
    });
    document.addEventListener('mouseleave', function () { gsap.to([cur, ring], { opacity: 0, duration: 0.2 }); });
    document.addEventListener('mouseenter', function () { gsap.to([cur, ring], { opacity: 1, duration: 0.2 }); });
    /* magnetic buttons */
    $$('[data-mag]').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: 'power3.out' });
      });
      b.addEventListener('mouseleave', function () { gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' }); });
    });
  }

  if (!hasGsap) { root.classList.remove('loading'); return; }

  /* -------------------------------------------------------------- GSAP */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  /* big type leans with the scroll speed */
  var calmSkew = !fine || window.matchMedia('(max-width: 899px)').matches;
  if (lenis && !reduce && !calmSkew) {
    var skewEls = $$('.state p, .ab-copy, .m-big, .c-big, .w-intro h2'), skewOn = false, skLast = 0, skVis = [];
    if ('IntersectionObserver' in window) {
      var skio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var i = skVis.indexOf(e.target);
          if (e.isIntersecting) { if (i < 0) skVis.push(e.target); }
          else if (i > -1) { skVis.splice(i, 1); gsap.set(e.target, { skewY: 0 }); }
        });
      }, { rootMargin: '10% 0px' });
      skewEls.forEach(function (el) { skio.observe(el); });
    } else { skVis = skewEls; }
    gsap.ticker.add(function () {
      var sk = gsap.utils.clamp(-1.1, 1.1, lenis.velocity * -0.08);
      sk = Math.round(sk * 8) / 8;
      if (sk === skLast || !skVis.length) return;
      skLast = sk;
      if (Math.abs(sk) > 0.1) { gsap.set(skVis, { skewY: sk }); skewOn = true; }
      else if (skewOn) { gsap.set(skVis, { skewY: 0 }); skewOn = false; }
    });
  }

  /* nav hides on the way down, returns on the way up */
  var navEl = $('.nav'), navHidden = false;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (self) {
    if (menuOpen) return;
    var hide = self.direction === 1 && self.scroll() > 260;
    if (hide !== navHidden) { navHidden = hide; gsap.to(navEl, { yPercent: hide ? -110 : 0, duration: 0.5, ease: 'power3.out' }); }
  } });

  /* stickers */
  var stks = $$('.stk');
  stks.forEach(function (s) {
    s.__r = parseFloat(s.getAttribute('data-r')) || 0;
    s.__d = parseFloat(s.getAttribute('data-d')) || 1;
    s.__qx = gsap.quickTo(s, 'x', { duration: 0.9, ease: 'power3' });
    s.__qy = gsap.quickTo(s, 'y', { duration: 0.9, ease: 'power3' });
    if (!reduce) gsap.set(s, { autoAlpha: 0, rotation: s.__r });
    else gsap.set(s, { rotation: s.__r });
  });
  function slap(s, delay) {
    if (reduce) return;
    gsap.fromTo(s, { scale: 2.4, autoAlpha: 0, rotation: s.__r + 28 }, { scale: 1, autoAlpha: 1, rotation: s.__r, duration: 0.55, ease: 'back.out(1.9)', delay: delay || 0 });
  }
  var heroStks = stks.filter(function (s) { return s.closest('.hero'); });
  stks.forEach(function (s) {
    if (heroStks.indexOf(s) > -1) return;
    ScrollTrigger.create({ trigger: s, start: 'top 94%', once: true, onEnter: function () { slap(s, 0.1); } });
  });
  if (fine && !reduce) {
    var mx = 0, my = 0, moved = false;
    var lastMove = 0;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; moved = true; lastMove = performance.now(); }, { passive: true });
    var stkVis = [], stkFrame = 0;
    if ('IntersectionObserver' in window) {
      var stkio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var i = stkVis.indexOf(e.target); if (e.isIntersecting) { if (i < 0) stkVis.push(e.target); } else if (i > -1) stkVis.splice(i, 1); });
      }, { rootMargin: '200px' });
      stks.forEach(function (s) { stkio.observe(s); });
    } else { stkVis = stks; }
    gsap.ticker.add(function () {
      if (!moved || performance.now() - lastMove > 2500 || !stkVis.length) return;
      if ((stkFrame++ & 1) === 1) return;
      var vw = window.innerWidth, vh = window.innerHeight, rects = [];
      stkVis.forEach(function (s) { rects.push(s.getBoundingClientRect()); });
      stkVis.forEach(function (s, i) {
        var r = rects[i];
        var cxs = r.left + r.width / 2, cys = r.top + r.height / 2;
        var dx = cxs - mx, dy = cys - my, d = Math.sqrt(dx * dx + dy * dy) || 1;
        var px = (mx / vw - 0.5) * -26 * s.__d, py = (my / vh - 0.5) * -18 * s.__d;
        var push = d < 190 ? (190 - d) / 190 * 46 : 0;
        s.__qx(px + dx / d * push); s.__qy(py + dy / d * push);
      });
    });
  }

  /* statement + about word reveals */
  function scrubWords(sel, start, end) {
    var p = $(sel); if (!p) return;
    var ws = splitWords(p);
    if (reduce) { gsap.set(ws, { opacity: 1 }); return; }
    gsap.to(ws, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: p, start: start, end: end, scrub: 0.35 } });
  }
  scrubWords('#state-p', 'top 82%', 'bottom 48%');
  scrubWords('#ab-copy', 'top 82%', 'bottom 52%');

  /* fit headings reveal */
  if (!reduce) {
    $$('.fit-in').forEach(function (el) {
      gsap.from(el, { yPercent: 105, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    gsap.from('.facts li', { opacity: 0, y: 34, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.facts', start: 'top 85%', once: true } });
    gsap.from('.m-sub,.m-all', { opacity: 0, y: 26, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.m-sub', start: 'top 90%', once: true } });
    gsap.from('.mc', { opacity: 0, y: 70, duration: 1.2, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: '.m-grid', start: 'top 85%', once: true } });
    gsap.from('.c-copy,#cf', { opacity: 0, y: 40, duration: 1.1, ease: 'power3.out', stagger: 0.15, scrollTrigger: { trigger: '.c-grid', start: 'top 88%', once: true } });
  }

  /* hero scroll drift */
  if (!reduce) {
    var wds = $$('.nm-w');
    if (wds[0] && window.innerWidth >= 900) {
      gsap.to(wds[0], { x: '-6vw', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(wds[1], { x: '6vw', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    gsap.to('.proofs', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* work: horizontal on desktop, stacked on mobile */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
    var pin = $('.work-pin'), track = $('.work-track');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var tween = gsap.to(track, { x: function () { return -dist(); }, ease: 'none' });
    ScrollTrigger.create({ animation: tween, trigger: pin, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 });
    gsap.to('.work-bar i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: function () { return '+=' + dist(); }, scrub: true, invalidateOnRefresh: true } });
    $$('.ep-panel').forEach(function (p) {
      var imgs = $$('.fi img', p);
      gsap.set(imgs, { scale: 1.25 });
      gsap.fromTo(imgs, { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 100%', end: 'right 0%', scrub: true } });
      gsap.from($$('.fi', p), { opacity: 0, y: 90, rotation: '+=10', duration: 1, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 88%', once: true } });
      gsap.from($$('.ep-meta > *', p), { opacity: 0, x: 40, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 85%', once: true } });
    });
    gsap.from('.w-intro h2', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'power4.out', scrollTrigger: { trigger: '.work', start: 'top 70%', once: true } });
  });
  mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', function () {
    $$('.ep-panel').forEach(function (p) {
      var imgs = $$('.fi img', p);
      gsap.set(imgs, { scale: 1.15 });
      gsap.fromTo(imgs, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($$('.fi', p), { opacity: 0, y: 60, duration: 1, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity', scrollTrigger: { trigger: p, start: 'top 82%', once: true } });
      gsap.from($$('.ep-meta > *', p), { opacity: 0, y: 28, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: p, start: 'top 82%', once: true } });
    });
    gsap.from('.w-intro h2', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.w-intro', start: 'top 85%', once: true } });
  });

  /* to be continued band: infinite, right to left */
  (function () {
    var band = $('.tbc'), track = $('.tbc-track'), first = $('.tbc-i'); if (!band || !first) return;
    var SET = 4, i;
    for (i = 0; i < SET * 2 - 1; i++) { var c = first.cloneNode(true); var im = $('img', c); im.alt = ''; im.setAttribute('aria-hidden', 'true'); track.appendChild(c); }
    if (reduce) return;
    var tween, active = false, cur = 0;
    function build() {
      if (tween) tween.kill();
      gsap.set(track, { x: 0 });
      var items = $$('.tbc-i', track);
      var setW = items[SET].offsetLeft - items[0].offsetLeft;
      tween = gsap.to(track, { x: -setW, duration: setW / 110, ease: 'none', repeat: -1 });
    }
    function start() { build(); }
    if ($('img', first).complete) start(); else $('img', first).addEventListener('load', start);
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { layout(); build(); }, 140); });
    ScrollTrigger.create({ trigger: band, start: 'top bottom', end: 'bottom top', onToggle: function (s) { active = s.isActive; if (!active && tween) { /* keep running, cheap */ } } });
    gsap.ticker.add(function () {
      if (!tween) return;
      var v = lenis ? lenis.velocity : 0;
      var target = calmSkew ? 0 : gsap.utils.clamp(-3, 3, v * -0.1);
      cur += (target - cur) * 0.1;
      if (active || Math.abs(cur) > 0.01) gsap.set(track, { skewX: cur });
      tween.timeScale(1 + Math.abs(cur) * 0.5);
    });
  })();

  /* ------------------------------------------------------------ intro */
  function heroIn(o) {
    if (reduce) { gsap.set('.hero-lede,.hero .btn', { opacity: 1 }); heroStks.forEach(function (s) { gsap.set(s, { autoAlpha: 1 }); }); return; }
    var tl = gsap.timeline();
    if (!(o && o.noName)) tl.from('.nm-l', { yPercent: 115, duration: 1.3, ease: 'power4.out', stagger: { each: 0.045, from: 'start' } }, 0);
    tl.from('.hero-lede', { opacity: 0, y: 24, duration: 1, ease: 'power3.out' }, 0.5)
      .from('.hero .btn', { opacity: 0, y: 24, duration: 1, ease: 'power3.out' }, 0.62)
      .from('.pf', { yPercent: 115, duration: 1.4, ease: 'power4.out', stagger: 0.1, clearProps: 'transform' }, 0.35);
    heroStks.forEach(function (s, i) { slap(s, 1.15 + i * 0.22); });
  }

  function finishLoad() {
    root.classList.remove('loading');
    if (lenis) lenis.start();
    ScrollTrigger.refresh();
    settleHash();
  }

  var loader = $('.loader');
  if (root.classList.contains('loading') && loader && !reduce) {
    runLoader();
  } else {
    root.classList.remove('loading');
    if (loader) loader.style.display = 'none';
    heroIn();
    requestAnimationFrame(function () { if (lenis) lenis.start(); ScrollTrigger.refresh(); settleHash(); });
    arrive();
  }

  function runLoader() {
    window.scrollTo(0, 0);
    var stEl = $('#ld-st'), wrap = $('#ld-words'), cv = $('.ld-ink');
    var ink = { p: 0, g: 0 }, glitch = { v: 0 }, done = false;
    var RED = [0.79, 0.07, 0.17], TEAL = [0.1, 0.72, 0.78], bg = { c0: RED, a0: 0, c1: RED, a1: 0, s: 0 };
    var GLY = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&/<>=+*';
    var pn = $('#ld-pn'), pnT = $('#ld-pn-t'), pnB = $('#ld-pn-b'), spd = 1, tls = [];
    var MSG = [
      ['Alert!', 'A new visitor has entered.'],
      ['Achievement unlocked', 'Good taste. You found the right link.'],
      ['Quest', 'Stay awhile and look around.']
    ];
    function typeOn(el, text, dur) {
      var o = { p: 0 };
      return gsap.to(o, { p: 1, duration: dur, ease: 'none', onUpdate: function () {
        var n = text.length, at = o.p * (n + 3), out = '';
        for (var i = 0; i < n; i++) {
          var ch = text[i];
          if (i < at - 3 || ch === ' ') out += (i < at ? ch : (ch === ' ' ? ' ' : ''));
          else if (i < at) out += GLY[(Math.random() * GLY.length) | 0];
        }
        el.textContent = o.p >= 1 ? text : out;
      } });
    }
    function fast() { if (spd > 1) return; spd = 3; tls.forEach(function (t) { t.timeScale(3); }); }
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { loader.addEventListener(ev, fast, { passive: true }); });
    window.addEventListener('keydown', fast);

    /* ---- ink layer (WebGL), falls back to a plain fade */
    var gl = null, prog, uR, uP, uT, uG, t0 = performance.now();
    try { gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false }); } catch (e) { gl = null; }
    if (gl) {
      var vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
      var fs = [
        'precision mediump float;uniform vec2 r;uniform float p,t,g,uA0,uA1,uS;uniform vec3 uC0,uC1;',
        'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
        'float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
        'float fb(vec2 q){float s=0.,a=.5;for(int k=0;k<4;k++){s+=a*n(q);q*=2.03;a*=.5;}return s;}',
        'float field(vec2 uv,float dx){vec2 q=uv;q.x=(q.x+dx)*r.x/r.y;float d=length((uv-vec2(.5,.56))*vec2(r.x/r.y,1.));return fb(q*2.6+vec2(0.,t*.05))*.86+(1.-d)*.2;}',
        'void main(){vec2 uv=gl_FragCoord.xy/r;',
        'float tk=floor(t*16.);float row=floor(uv.y*110.);float hr=h(vec2(row,tk));',
        'float dx=step(.9-g*.08,hr)*(h(vec2(row*.71,tk+3.))-.5)*g*.16;',
        'float th=mix(1.08,-.04,p);',
        'float v=field(uv,dx);float o=.012+g*.02;',
        'float a=1.-smoothstep(th-.008,th+.008,v);',
        'float live=step(.001,p)*(1.-step(.999,p));',
        'float e=(1.-smoothstep(0.,.03,abs(v-th)))*live;',
        'float er=(1.-smoothstep(0.,.03,abs(v-th-o)))*live;float eb=(1.-smoothstep(0.,.03,abs(v-th+o)))*live;',
        'float sl=.9+.1*step(1.,mod(gl_FragCoord.y,3.));float gr=(h(gl_FragCoord.xy+tk)-.5)*.035;',
        'float rw=floor(uv.y*70.);float tk2=floor(t*9.);float tear=step(.93,h(vec2(rw,tk2)))*(h(vec2(rw,tk2+7.))-.5)*.3;',
        'vec2 q2=vec2(uv.x*r.x/r.y,uv.y)*3.+vec2(t*.045+tear,-t*.03);',
        'float tx=fb(q2);float txr=fb(q2+vec2(.03+g*.05,0.));',
        'float blk=step(.99,h(floor(uv*vec2(56.,32.))+floor(t*6.)));',
        'float se=mix(1.12,-.12,uS);float nw=step(se,uv.y);',
        'vec3 tc=mix(uC0*uA0,uC1*uA1,nw);',
        'vec3 ink=(vec3(.04)+vec3(tx*.06,tx*.055,tx*.055)+vec3(txr*.035,0.,0.)+tc*(.09+tx*.36)+blk*(vec3(.05)+tc*.35))*sl+gr;',
        'float live2=step(.001,uS)*(1.-step(.999,uS));',
        'float grid=max(step(.82,fract(gl_FragCoord.x/6.)),step(.82,fract(gl_FragCoord.y/6.)));',
        'float band=exp(-pow((uv.y-se)/.012,2.));float trail=smoothstep(.22,0.,uv.y-se)*nw;',
        'ink+=vec3(.55,1.,.95)*(band*.85+trail*grid*.22+band*grid*.5)*live2;',
        'vec3 col=ink+vec3(.95,.07,.17)*er+vec3(.91,.89,.85)*e*.42+vec3(.03,.03,.05)*eb;',
        'col+=vec3(.79,.07,.17)*step(.001,abs(dx))*.08*a*g;',
        'float al=clamp(max(a,max(er,max(e,eb))*.95),0.,1.);',
        'gl_FragColor=vec4(col*al,al);}'
      ].join('\n');
      function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
      var v1 = sh(gl.VERTEX_SHADER, vs), f1 = sh(gl.FRAGMENT_SHADER, fs);
      if (v1 && f1) {
        prog = gl.createProgram(); gl.attachShader(prog, v1); gl.attachShader(prog, f1); gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);
          var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
          var al = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
          var uC0 = gl.getUniformLocation(prog, 'uC0'), uC1 = gl.getUniformLocation(prog, 'uC1'), uA0 = gl.getUniformLocation(prog, 'uA0'), uA1 = gl.getUniformLocation(prog, 'uA1'), uS = gl.getUniformLocation(prog, 'uS'); window.__ldU = [uC0, uC1, uA0, uA1, uS];
          uR = gl.getUniformLocation(prog, 'r'); uP = gl.getUniformLocation(prog, 'p'); uT = gl.getUniformLocation(prog, 't'); uG = gl.getUniformLocation(prog, 'g');
          gl.clearColor(0, 0, 0, 0);
        } else gl = null;
      } else gl = null;
    }
    function sizeCv() {
      if (!gl) return;
      var s = Math.min(window.devicePixelRatio || 1, 1.5) * (window.innerWidth < 900 ? 0.6 : 0.5);
      cv.width = Math.round(window.innerWidth * s); cv.height = Math.round(window.innerHeight * s);
      gl.viewport(0, 0, cv.width, cv.height);
    }
    sizeCv(); window.addEventListener('resize', sizeCv);
    function drawInk() {
      if (!gl) { loader.style.opacity = String(1 - ink.p); return; }
      gl.clear(gl.COLOR_BUFFER_BIT);
      var U = window.__ldU; gl.uniform3fv(U[0], bg.c0); gl.uniform3fv(U[1], bg.c1); gl.uniform1f(U[2], bg.a0); gl.uniform1f(U[3], bg.a1); gl.uniform1f(U[4], bg.s);
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uP, ink.p); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform1f(uG, ink.g);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (gl) { drawInk(); loader.classList.add('gl'); }

    /* ---- name: clones of the hero words, placed exactly over them */
    var words = [];
    function build() {
      wrap.innerHTML = ''; words = [];
      var h1 = $('.name'), fs = getComputedStyle(h1).fontSize;
      $$('.nm-w', h1).forEach(function (src) {
        var r = src.getBoundingClientRect();
        var w = document.createElement('div'); w.className = 'ld-w'; w.style.fontSize = fs;
        w.style.left = r.left + 'px'; w.style.top = r.top + 'px';
        ['base', 'gr', 'gp'].forEach(function (k) { var ly = src.cloneNode(true); ly.classList.add('ly', k); ly.removeAttribute('aria-hidden'); w.appendChild(ly); });
        wrap.appendChild(w);
        var ls = $$('.ly', w).map(function (ly) { return $$('.nm-l', ly); });
        words.push({ el: w, r: r, ly: $$('.ly', w), letters: ls, txt: ls[0].map(function (l) { return l.textContent; }) });
      });
      // start: the whole name shrunk to the centre of the screen
      var L = Math.min.apply(null, words.map(function (o) { return o.r.left; })), R = Math.max.apply(null, words.map(function (o) { return o.r.right; }));
      var T = Math.min.apply(null, words.map(function (o) { return o.r.top; })), B = Math.max.apply(null, words.map(function (o) { return o.r.bottom; }));
      var k = Math.min((window.innerWidth < 900 ? 0.84 : 0.62) * window.innerWidth / (R - L), 1);
      var cx = window.innerWidth / 2, cy = window.innerHeight / 2, bx = (L + R) / 2, by = (T + B) / 2;
      words.forEach(function (o) {
        o.sx = cx + (o.r.left - bx) * k - o.r.left; o.sy = cy + (o.r.top - by) * k - o.r.top; o.k = k;
        gsap.set(o.el, { x: o.sx, y: o.sy, scale: k, visibility: 'visible' });
      });
    }

    /* ---- scramble + glitch, drawn each frame */
    var dec = { v: 0 };
    function paintText() {
      var total = 0; words.forEach(function (o) { total += o.txt.length; });
      var idx = 0;
      words.forEach(function (o) {
        o.txt.forEach(function (ch, i) {
          var locked = dec.v >= 1 || dec.v * (total + 4) - 4 > idx + Math.random() * 1.5;
          var c = locked ? ch : (dec.v === 0 ? '' : GLY[(Math.random() * GLY.length) | 0]);
          o.letters.forEach(function (ls) { if (ls[i].textContent !== c) ls[i].textContent = c; });
          idx++;
        });
      });
    }
    function paintGlitch() {
      var g = glitch.v;
      if (g > 0.02 && Math.random() < 0.5 + g * 0.4) {
        var px = (Math.random() - 0.5) * 22 * g;
        pn.style.setProperty('--jx', px.toFixed(1) + 'px'); pn.style.setProperty('--jk', ((Math.random() - 0.5) * 8 * g).toFixed(1) + 'deg');
        pn.style.setProperty('--ts', (px * 0.6).toFixed(1) + 'px 0 rgba(255,85,102,.85),' + (-px * 0.5).toFixed(1) + 'px 0 rgba(231,228,218,.5)');
      } else { pn.style.setProperty('--jx', '0px'); pn.style.setProperty('--jk', '0deg'); pn.style.setProperty('--ts', 'none'); }
      words.forEach(function (o) {
        var fsz = parseFloat(o.el.style.fontSize);
        o.ly.forEach(function (ly, j) {
          if (g < 0.02 || (j > 0 && Math.random() > 0.35 + g * 0.6)) {
            ly.style.setProperty('--x', '0px'); ly.style.setProperty('--k', '0deg');
            if (j > 0) { ly.style.setProperty('--t', '0%'); ly.style.setProperty('--b', '100%'); }
            return;
          }
          var amp = fsz * (j === 0 ? 0.025 : 0.11) * g;
          ly.style.setProperty('--x', ((Math.random() - 0.5) * 2 * amp).toFixed(1) + 'px');
          ly.style.setProperty('--k', j === 0 ? ((Math.random() - 0.5) * 10 * g).toFixed(1) + 'deg' : '0deg');
          if (j > 0) {
            var top = Math.random() * 85, hgt = 4 + Math.random() * 26 * g;
            ly.style.setProperty('--t', top.toFixed(1) + '%'); ly.style.setProperty('--b', Math.max(0, 100 - top - hgt).toFixed(1) + '%');
          }
        });
      });
    }
    function tick() { if (done) return; if (dec.v < 1) paintText(); paintGlitch(); drawInk(); }

    /* glitch bursts while decoding */
    function burst(at, peak, len) { return gsap.timeline().to(glitch, { v: peak, duration: len * 0.3, ease: 'power2.out' }).to(glitch, { v: 0.08, duration: len * 0.7, ease: 'power2.in' }); }

    function ready() {
      var imgs = $$('.hero img').filter(function (im) { return !im.complete; });
      var p = Promise.all(imgs.map(function (im) { return new Promise(function (res) { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); }); }));
      return Promise.race([p, new Promise(function (res) { setTimeout(res, 2600); })]);
    }

    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
      fitName(); build();
      gsap.ticker.add(tick);
      var a = gsap.timeline(); tls.push(a); a.timeScale(spd);
      var t = 0.15;
      a.call(function () { stEl.textContent = 'Connecting'; }, null, 0)
        .fromTo(pn, { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(50% 0% 50% 0%)', duration: 0.22, ease: 'power3.out' }, t)
        .to(pn, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: 'power3.out' }, t + 0.22)
        .add(burst(0, 0.8, 0.3), t + 0.1);
      t += 0.5;
      function say(m, at) { var len = 0.35 + m[1].length * 0.012; a.call(function () { pnT.textContent = m[0]; }, null, at).add(typeOn(pnB, m[1], len), at); return len; }
      /* 1: alert, the screen behind turns red */
      a.call(function () { bg.c0 = RED; }, null, t).to(bg, { a0: 1, duration: 0.45, ease: 'power2.out' }, t).add(burst(0, 0.9, 0.3), t);
      t += say(MSG[0], t) + 0.95;
      /* 2: holo scan sweeps the screen and clears the red */
      a.call(function () { stEl.textContent = 'Scanning'; pnT.textContent = 'Scanning'; bg.c1 = RED; bg.a1 = 0; }, null, t)
        .add(typeOn(pnB, 'Scanning visitor', 0.45), t)
        .fromTo(bg, { s: 0 }, { s: 1, duration: 1.4, ease: 'power1.inOut', immediateRender: false }, t + 0.15)
        .call(function () { bg.a0 = 0; bg.s = 0; }, null, t + 1.6);
      t += 1.8;
      /* 3: teal for the achievement */
      a.call(function () { bg.c0 = TEAL; }, null, t).to(bg, { a0: 1, duration: 0.4, ease: 'power2.out' }, t).add(burst(0, 0.85, 0.28), t - 0.08);
      t += say(MSG[1], t) + 0.95;
      /* 4: back to neutral for the quest */
      a.to(bg, { a0: 0, duration: 0.4, ease: 'power2.inOut' }, t).add(burst(0, 0.85, 0.28), t - 0.08);
      t += say(MSG[2], t) + 0.95;
      a.add(burst(0, 1, 0.3), t - 0.1)
        .to(pn, { clipPath: 'inset(50% 0% 50% 0%)', duration: 0.18, ease: 'power3.in' }, t)
        .to(pn, { clipPath: 'inset(50% 50% 50% 50%)', duration: 0.16, ease: 'power3.in' }, t + 0.18)
        .call(function () { stEl.textContent = 'Decoding'; }, null, t + 0.2);
      t += 0.38;
      a.to(dec, { v: 1, duration: 0.95, ease: 'power1.inOut' }, t)
        .add(burst(0, 0.9, 0.35), t).add(burst(0, 1, 0.4), t + 0.6);
      Promise.all([ready(), new Promise(function (r) { a.eventCallback('onComplete', r); })]).then(travel);
    });

    function travel() {
      stEl.textContent = 'Ready';
      paintText();
      var b = gsap.timeline({ onComplete: land }); tls.push(b); b.timeScale(spd);
      b.to(ink, { p: 1, duration: 1.5, ease: 'power2.inOut' }, 0)
        .to(ink, { g: 1, duration: 0.45, ease: 'power2.out' }, 0).to(ink, { g: 0, duration: 0.9, ease: 'power2.in' }, 0.5)
        .to(glitch, { v: 1, duration: 0.3, ease: 'power2.out' }, 0.1).to(glitch, { v: 0, duration: 0.8, ease: 'power3.in' }, 0.45)
        .to('.ld-top,.ld-bot', { opacity: 0, duration: 0.4 }, 0.1)
        .add(function () { heroIn({ noName: true }); }, 0.45);
      words.forEach(function (o, i) {
        b.to(o.el, { x: 0, y: 0, scale: 1, duration: 1.25, ease: 'expo.inOut' }, 0.12 + i * 0.05);
      });
    }

    function land() {
      done = true; gsap.ticker.remove(tick);
      window.removeEventListener('resize', sizeCv);
      $('.name').style.visibility = 'visible';
      loader.style.display = 'none'; wrap.innerHTML = '';
      if (gl) { var ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); }
      finishLoad();
      $('.name').style.visibility = '';
    }
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
