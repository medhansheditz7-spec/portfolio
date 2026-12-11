/* Footer pixel story: a designer pastes a poster at night, people stop for it. Loops, new poster each time. */
(function () {
  var cv = document.querySelector('.pstory');
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var H = 72, W = 240, cx = 120, visible = false, raf = 0, t0 = performance.now(), loopN = 0, lastLoop = -1;
  var INK = '#0B0B0B', INK2 = '#141414', BONE = '#E7E4DA', RED = '#C9132B', RED2 = '#FF5566', GREY = '#2A2A2A', MID = '#5A5A5A';
  var LOOP = 19;

  function size() {
    var r = cv.getBoundingClientRect();
    if (!r.width) return;
    H = r.width < 600 ? 64 : 72;
    W = Math.max(150, Math.round(H * r.width / r.height));
    cv.width = W; cv.height = H; cx = Math.round(W * (r.width < 600 ? 0.5 : 0.56));
    stars = []; for (var i = 0; i < Math.round(W / 9); i++) stars.push([(i * 97 + 13) % W, 2 + (i * 53) % 26, i % 5]);
    sky = []; var x = -4; var k = 0;
    while (x < W) { var w = 10 + (k * 7) % 14, h = 14 + (k * 11) % 22; sky.push([x, w, h, k]); x += w + 1; k++; }
  }
  var stars = [], sky = [];

  function px(x, y, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
  function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); }

  /* sprites: 5 x 12, drawn from strings */
  var BODY = {
    me: { c: RED, f: '#d8d4c8', b: '#8a8a8a', l: '#3c3c3c' },
    a: { c: '#3a3a3a', f: '#cfc9bb', b: RED2, l: '#2e2e2e' },
    b: { c: '#d8d4c8', f: '#cfc9bb', b: '#6e6e6e', l: '#2e2e2e' }
  };
  var SPR = {
    walk1: ['.CCC.', '.CCCC', '.FFF.', '.FFF.', '..B..', '.BBB.', 'BBBBB', 'BBBBB', '.BBB.', '.L.L.', 'L...L', 'LL.LL'],
    walk2: ['.CCC.', '.CCCC', '.FFF.', '.FFF.', '..B..', '.BBB.', 'BBBBB', 'BBBBB', '.BBB.', '..L..', '.L.L.', '.LLL.'],
    stand: ['.CCC.', '.CCCC', '.FFF.', '.FFF.', '..B..', '.BBB.', 'BBBBB', 'BBBBB', '.BBB.', '.L.L.', '.L.L.', '.L.L.']
  };
  function person(x, foot, kind, frame, dir) {
    var s = SPR[frame], p = BODY[kind], top = foot - 12;
    for (var r = 0; r < 12; r++) for (var c = 0; c < 5; c++) {
      var ch = s[r].charAt(dir > 0 ? c : 4 - c); if (ch === '.') continue;
      px(x + c, top + r, ch === 'C' ? p.c : ch === 'F' ? p.f : ch === 'B' ? p.b : p.l);
    }
  }
  function heart(x, y, a) {
    g.globalAlpha = a;
    var m = ['.R.R.', 'RRRRR', '.RRR.', '..R..'];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) if (m[r].charAt(c) === 'R') px(x + c, y + r, RED2);
    g.globalAlpha = 1;
  }
  function bang(x, y) { rect(x, y, 1, 3, BONE); px(x, y + 4, BONE); }

  /* four poster designs, 16 x 20 */
  function poster(x, y, v, reveal) {
    var hh = Math.round(20 * reveal);
    g.save(); g.beginPath(); g.rect(x, y, 16, hh); g.clip();
    if (v === 0) { rect(x, y, 16, 20, BONE); rect(x + 4, y + 4, 8, 8, RED); rect(x + 5, y + 3, 6, 10, RED); rect(x + 3, y + 5, 10, 6, RED); rect(x + 3, y + 15, 10, 1, INK); rect(x + 3, y + 17, 6, 1, INK); }
    else if (v === 1) { rect(x, y, 16, 20, RED); rect(x + 2, y + 3, 12, 3, BONE); rect(x + 2, y + 7, 8, 3, BONE); rect(x + 2, y + 11, 11, 3, BONE); rect(x + 2, y + 17, 5, 1, INK); }
    else if (v === 2) { rect(x, y, 16, 20, INK2); for (var i = 0; i < 20; i++) px(x + ((i * 3) % 16), y + i, RED); rect(x + 2, y + 13, 12, 2, BONE); rect(x + 2, y + 16, 7, 1, BONE); rect(x + 10, y + 3, 4, 4, BONE); }
    else { rect(x, y, 16, 20, BONE); for (var j = 0; j < 16; j++) rect(x + j, y + 20 - Math.round(j * 1.2), 1, Math.round(j * 1.2), RED); rect(x + 2, y + 2, 8, 2, INK); rect(x + 2, y + 5, 5, 1, INK); }
    g.restore();
    rect(x - 1, y - 1, 18, 1, GREY);
  }

  var lerp = function (a, b, k) { return a + (b - a) * Math.max(0, Math.min(1, k)); };
  function draw(now) {
    var T = (now - t0) / 1000, t = T % LOOP, n = Math.floor(T / LOOP);
    if (n !== lastLoop) { lastLoop = n; loopN++; }
    var v = loopN % 4, prev = (loopN + 3) % 4, ground = H - 9, wx = cx - 26, ww = 52, wy = ground - 34;
    var tick = Math.floor(T * 7);

    /* sky, stars, moon */
    rect(0, 0, W, H, INK);
    stars.forEach(function (s) { if ((tick + s[2]) % 9 !== 0) px(s[0], s[1], s[2] < 2 ? '#6a6a6a' : '#3a3a3a'); });
    rect(W - 22, 6, 6, 6, '#cfc9bb'); rect(W - 23, 7, 8, 4, '#cfc9bb'); rect(W - 20, 7, 2, 2, '#b8b2a4');
    /* skyline */
    sky.forEach(function (b) {
      rect(b[0], ground - 6 - b[2], b[1], b[2] + 6, '#121212');
      for (var yy = ground - 3 - b[2]; yy < ground - 8; yy += 4) for (var xx = b[0] + 2; xx < b[0] + b[1] - 2; xx += 3) {
        var on = ((xx * 7 + yy * 3 + b[3] * 11 + Math.floor(T / 3)) % 13);
        if (on === 0) px(xx, yy, '#8a8070'); else if (on === 5) px(xx, yy, '#4a1a20'); else if (on < 4) px(xx, yy, '#1e1e1e');
      }
    });
    /* street */
    rect(0, ground, W, H - ground, '#161616'); rect(0, ground, W, 1, '#2c2c2c');
    for (var d = (Math.floor(T * 2) % 8); d < W; d += 8) rect(d, H - 3, 4, 1, '#232323');
    /* wall */
    rect(wx, wy, ww, ground - wy, '#1d1d1d');
    for (var by = wy + 2; by < ground; by += 4) for (var bx = wx + ((by / 4) % 2 ? 0 : 3); bx < wx + ww; bx += 6) rect(bx, by, 5, 1, '#232323');
    /* lamp */
    var lx = wx - 14;
    rect(lx, ground - 40, 1, 40, '#3a3a3a'); rect(lx, ground - 40, 6, 1, '#3a3a3a'); rect(lx + 5, ground - 39, 3, 2, BONE);
    g.globalAlpha = 0.07 + (tick % 23 === 0 ? 0.04 : 0);
    for (var q = 0; q < 34; q++) rect(lx + 6 - q * 0.45, ground - 37 + q, 3 + q * 0.9, 1, '#fff2d6');
    g.globalAlpha = 1;

    /* the poster on the wall: old one until the new one is pasted */
    var pxp = cx - 8, pyp = wy + 6;
    var pasted = t > 4.2 ? Math.min(1, (t - 4.2) / 1.2) : 0;
    poster(pxp, pyp, prev, 1);
    if (pasted > 0) poster(pxp, pyp, v, pasted);

    /* the designer */
    var stopAt = cx - 16;
    if (t < 4) { var x1 = Math.round(lerp(-8, stopAt, t / 4)); person(x1, ground, 'me', tick % 2 ? 'walk1' : 'walk2', 1); rect(x1 + 4, ground - 7, 4, 1, BONE); }
    else if (t < 5.6) { person(stopAt, ground, 'me', 'stand', 1); if (t < 5.4) rect(stopAt + 5, Math.round(lerp(pyp, pyp + 20, (t - 4.2) / 1.2)), 2, 1, BONE); }
    else if (t < 9) { var x2 = Math.round(lerp(stopAt, W + 8, (t - 5.6) / 3.4)); person(x2, ground, 'me', tick % 2 ? 'walk1' : 'walk2', 1); }

    /* passer A: right to left, stops, takes a photo */
    var aStop = cx + 7;
    if (t > 8 && t < 10) { person(Math.round(lerp(W + 6, aStop, (t - 8) / 2)), ground, 'a', tick % 2 ? 'walk1' : 'walk2', -1); }
    else if (t >= 10 && t < 12.6) {
      person(aStop, ground, 'a', 'stand', -1);
      if (t < 11) bang(aStop + 2, ground - 18);
      if (t > 11 && t < 12.6) { rect(aStop - 1, ground - 8, 1, 2, BONE); if (t > 11.4 && t < 11.6) { g.globalAlpha = 0.5; rect(pxp - 2, pyp - 2, 20, 24, '#fff'); g.globalAlpha = 1; } }
      if (t > 11.6) heart(aStop, Math.round(ground - 18 - (t - 11.6) * 6), Math.max(0, 1 - (t - 11.6) / 1.2));
    } else if (t >= 12.6 && t < 16) { person(Math.round(lerp(aStop, -8, (t - 12.6) / 3.4)), ground, 'a', tick % 2 ? 'walk1' : 'walk2', -1); }

    /* passer B: left to right, stops, double heart */
    var bStop = cx - 15;
    if (t > 11 && t < 13.4) { person(Math.round(lerp(-8, bStop, (t - 11) / 2.4)), ground, 'b', tick % 2 ? 'walk1' : 'walk2', 1); }
    else if (t >= 13.4 && t < 16) {
      person(bStop, ground, 'b', 'stand', 1);
      if (t < 14.2) { bang(bStop + 2, ground - 18); bang(bStop + 4, ground - 18); }
      if (t > 14.2) { heart(bStop - 1, Math.round(ground - 18 - (t - 14.2) * 5), Math.max(0, 1 - (t - 14.2) / 1.6)); heart(bStop + 4, Math.round(ground - 22 - (t - 14.6) * 5), t > 14.6 ? Math.max(0, 1 - (t - 14.6) / 1.4) : 0); }
    } else if (t >= 16 && t < 19) { person(Math.round(lerp(bStop, W + 8, (t - 16) / 3)), ground, 'b', tick % 2 ? 'walk1' : 'walk2', 1); }

    /* a small counter on the wall: stops collected */
    var stops = (t > 11.6 ? 1 : 0) + (t > 14.2 ? 2 : 0);
    for (var sI = 0; sI < stops; sI++) rect(wx + ww - 5 - sI * 3, wy + 3, 2, 2, RED2);

    if (!reduce && visible) raf = requestAnimationFrame(draw);
  }

  function start() { if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  size();
  window.addEventListener('resize', function () { size(); if (reduce || !visible) draw(t0 + 6500); });
  if (reduce || !('IntersectionObserver' in window)) { draw(t0 + 6500); if (!reduce) { visible = true; start(); } return; }
  draw(t0 + 6500);
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(cv);
})();
