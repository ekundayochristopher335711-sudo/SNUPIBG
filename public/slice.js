/* WARDEN SLASH — a Fruit Ninja-style mini-game for snupibg.com.
   Click a warden in the footer city (or the "Slice the Wardens" button) to play.
   Swipe to cut wardens in half. Don't cut the Eye of the old god. Let 3 wardens fall and it's over. */
(function () {
  if (window.__wardenSlash) return; window.__wardenSlash = true;

  var CLOAKS = [
    { name: 'crimson', c: '#9c493b' }, { name: 'amber', c: '#c39653' },
    { name: 'jade', c: '#558c76' }, { name: 'violet', c: '#8c648c' }
  ];
  var GOLD = '#e8c98c', RED = '#e0263f', INK = '#fff0d8';
  var FONT = 'cinzel, "Cinzel", cormorant, "Cormorant Garamond", Georgia, serif';
  var BEST_KEY = 'snupi-warden-slash-best';

  /* ---------- entry points in the footer ---------- */
  var CSS =
    '.footer-city .warden{pointer-events:auto;cursor:crosshair}' +
    '.footer-city .warden:hover .warden__body{filter:drop-shadow(0 0 6px #e8c98c)}' +
    '.ws-open{position:absolute;right:14px;bottom:14px;z-index:3;display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:4px;' +
      'border:1px solid rgba(232,201,140,.75);background:rgba(23,20,16,.82);color:#fff0d8;font:600 13px/1 roboto,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.45)}' +
    '.ws-open:hover,.ws-open:focus-visible{background:#e8c98c;color:#171410;outline:none}' +
    '#ws-overlay{position:fixed;inset:0;z-index:2147483000;background:#0b0907;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '#ws-overlay canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair}' +
    '#ws-close{position:absolute;top:calc(28px + env(safe-area-inset-top,0px));right:14px;z-index:2;width:40px;height:40px;border-radius:50%;border:1px solid rgba(232,201,140,.6);' +
      'background:rgba(23,20,16,.7);color:#fff0d8;font:20px/1 system-ui,sans-serif;cursor:pointer}' +
    '#ws-close:hover{background:#e8c98c;color:#171410}' +
    '.snupi-top{position:fixed;right:18px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:45;width:46px;height:46px;display:grid;place-items:center;' +
      'border:3px double #d69d68;border-radius:3.2px;background:linear-gradient(135deg,#963c2c,#61251f);color:#fff0d8;cursor:pointer;' +
      'box-shadow:0 8px 22px rgba(0,0,0,.45),inset 0 0 0 2px rgba(241,223,191,.12);opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .25s,transform .25s,filter .2s}' +
    '.snupi-top.is-on{opacity:1;transform:none;pointer-events:auto}' +
    '.snupi-top:hover,.snupi-top:focus-visible{filter:brightness(1.18);outline:none}' +
    '.snupi-top svg{width:20px;height:20px}' +
    '@media (max-width:640px){.snupi-top{bottom:calc(132px + env(safe-area-inset-bottom,0px));right:12px}}' +
    '@media (prefers-reduced-motion:reduce){.snupi-top{transition:none}}' +
    '';

  function addCss() {
    if (document.getElementById('ws-css')) return;
    var s = document.createElement('style'); s.id = 'ws-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function hook() {
    var city = document.querySelector('.footer-city');
    if (!city) return;
    addCss();
    if (!city.querySelector('.ws-open')) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ws-open';
      b.innerHTML = '<span aria-hidden="true">⚔</span> Slice the Wardens';
      b.addEventListener('click', function () { openGame(); });
      city.appendChild(b);
    }
    city.querySelectorAll('.warden').forEach(function (w) {
      if (w.__ws) return; w.__ws = true;
      w.title = 'Slice me';
      w.addEventListener('click', function () { openGame(); });
    });
  }

  /* ---------- sprites ---------- */
  function wardenSprite(cloth) {
    var W = 120, H = 150, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    function shade(hex, f) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
      var t = f < 0 ? 0 : 255, p = Math.abs(f);
      return 'rgb(' + Math.round((t - r) * p + r) + ',' + Math.round((t - gg) * p + gg) + ',' + Math.round((t - b) * p + b) + ')';
    }
    // boots
    g.fillStyle = '#231a14';
    g.fillRect(38, 124, 18, 20); g.fillRect(64, 124, 18, 20);
    g.fillStyle = '#b28c50'; g.fillRect(38, 140, 18, 4); g.fillRect(64, 140, 18, 4);
    // coat
    var cg = g.createLinearGradient(20, 0, 100, 0);
    cg.addColorStop(0, shade(cloth, .3)); cg.addColorStop(.47, cloth); cg.addColorStop(1, shade(cloth, -.45));
    g.fillStyle = cg;
    g.beginPath(); g.moveTo(42, 58); g.lineTo(78, 58); g.lineTo(98, 128); g.lineTo(22, 128); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(58, 60, 4, 68);
    g.fillStyle = '#b28c50'; g.fillRect(22, 124, 76, 5);
    // belt
    g.fillStyle = '#2b1d16'; g.fillRect(32, 88, 56, 7); g.fillStyle = GOLD; g.fillRect(56, 87, 9, 9);
    // hood
    var hg = g.createLinearGradient(30, 0, 92, 0);
    hg.addColorStop(0, shade(cloth, .35)); hg.addColorStop(.5, cloth); hg.addColorStop(1, shade(cloth, -.5));
    g.fillStyle = hg;
    g.beginPath(); g.moveTo(60, 8); g.bezierCurveTo(92, 10, 94, 46, 86, 64); g.lineTo(34, 64); g.bezierCurveTo(26, 46, 28, 10, 60, 8); g.fill();
    // face opening
    g.fillStyle = '#120c0a';
    g.beginPath(); g.ellipse(60, 44, 15, 17, 0, 0, Math.PI * 2); g.fill();
    // eyes
    g.fillStyle = GOLD; g.shadowColor = GOLD; g.shadowBlur = 8;
    g.fillRect(51, 42, 6, 3); g.fillRect(63, 42, 6, 3); g.shadowBlur = 0;
    // crest
    var crest = g.createLinearGradient(52, 0, 68, 0);
    crest.addColorStop(0, '#785121'); crest.addColorStop(.5, '#f9d18b'); crest.addColorStop(1, '#96703e');
    g.fillStyle = crest; g.beginPath(); g.moveTo(60, 0); g.lineTo(69, 18); g.lineTo(60, 23); g.lineTo(51, 18); g.closePath(); g.fill();
    return c;
  }
  function eyeSprite() {
    var S = 130, c = document.createElement('canvas'); c.width = S; c.height = S; var g = c.getContext('2d');
    var o = g.createRadialGradient(65, 65, 8, 65, 65, 62);
    o.addColorStop(0, '#3a1530'); o.addColorStop(.7, '#1a0b18'); o.addColorStop(1, 'rgba(10,4,10,0)');
    g.fillStyle = o; g.beginPath(); g.arc(65, 65, 62, 0, Math.PI * 2); g.fill();
    // tentacle nubs
    g.strokeStyle = '#4b2a52'; g.lineWidth = 7; g.lineCap = 'round';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; g.beginPath(); g.moveTo(65 + Math.cos(a) * 34, 65 + Math.sin(a) * 34); g.quadraticCurveTo(65 + Math.cos(a + .3) * 50, 65 + Math.sin(a + .3) * 50, 65 + Math.cos(a + .1) * 58, 65 + Math.sin(a + .1) * 58); g.stroke(); }
    g.fillStyle = '#2a1426'; g.beginPath(); g.arc(65, 65, 36, 0, Math.PI * 2); g.fill();
    // eye
    g.fillStyle = '#f3d2c2'; g.beginPath(); g.ellipse(65, 65, 26, 16, 0, 0, Math.PI * 2); g.fill();
    var ir = g.createRadialGradient(65, 65, 2, 65, 65, 14); ir.addColorStop(0, '#ffdf7a'); ir.addColorStop(.45, RED); ir.addColorStop(1, '#5a0712');
    g.fillStyle = ir; g.beginPath(); g.arc(65, 65, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#080306'; g.beginPath(); g.ellipse(65, 65, 3.5, 12, 0, 0, Math.PI * 2); g.fill();
    g.shadowColor = RED; g.shadowBlur = 18; g.strokeStyle = 'rgba(224,38,63,.8)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(65, 65, 27, 17, 0, 0, Math.PI * 2); g.stroke();
    return c;
  }

  /* ---------- game ---------- */
  var overlay, cv, ctx, bg, sprites, eye, raf, state;
  function best() { try { return +localStorage.getItem(BEST_KEY) || 0; } catch (e) { return 0; } }
  function saveBest(v) { try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {} }

  function openGame() {
    if (overlay) return;
    addCss();
    sprites = sprites || CLOAKS.map(function (k) { return wardenSprite(k.c); }).concat([wardenSprite('#d9b26a')]);
    eye = eye || eyeSprite();
    if (!bg) { bg = new Image(); bg.src = '/art/imperial-citadel.webp'; }
    overlay = document.createElement('div'); overlay.id = 'ws-overlay';
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-label', 'Warden Slash mini-game');
    cv = document.createElement('canvas'); overlay.appendChild(cv);
    var x = document.createElement('button'); x.id = 'ws-close'; x.type = 'button'; x.setAttribute('aria-label', 'Close game'); x.textContent = '✕';
    x.addEventListener('click', closeGame); overlay.appendChild(x);
    document.body.appendChild(overlay);
    state = { mode: 'menu', t: 0, items: [], bits: [], pops: [], trail: [], down: false, last: null,
              score: 0, lives: 3, best: best(), spawnIn: .8, shake: 0, flash: 0, stroke: { n: 0, t: 0 }, newBest: false };
    ctx = cv.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('keydown', onKey);
    cv.addEventListener('pointerdown', pDown); cv.addEventListener('pointermove', pMove);
    window.addEventListener('pointerup', pUp); cv.addEventListener('pointercancel', pUp);
    state.prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    var lastT = performance.now();
    function loop(now) {
      var dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
      if (!document.hidden) { update(dt); draw(); }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    x.focus();
  }
  function closeGame() {
    if (!overlay) return;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize); document.removeEventListener('keydown', onKey); window.removeEventListener('pointerup', pUp);
    document.documentElement.style.overflow = state.prevOverflow || '';
    overlay.remove(); overlay = null;
  }
  function onKey(e) {
    if (e.key === 'Escape') closeGame();
    else if ((e.key === 'Enter' || e.key === ' ') && state.mode !== 'play') { e.preventDefault(); start(); }
  }
  var W, H, DPR, U;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = overlay.clientWidth; H = overlay.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    U = Math.min(W, H) / 700; // scale unit
  }
  function start() {
    state.mode = 'play'; state.items = []; state.bits = []; state.pops = []; state.score = 0; state.lives = 3;
    state.spawnIn = .6; state.t = 0; state.newBest = false; state.best = best();
  }
  function end() {
    state.mode = 'over';
    if (state.score > state.best) { state.best = state.score; state.newBest = true; saveBest(state.score); }
  }

  /* spawning */
  function spawnWave() {
    var s = state.score, n = 1 + Math.floor(Math.random() * Math.min(4, 1 + s / 12));
    var bombChance = s < 5 ? 0 : Math.min(.22, .1 + s / 300);
    for (var i = 0; i < n; i++) launch(Math.random() < bombChance && i === n - 1 ? 'eye' : 'warden', i * .12);
    if (s > 25 && Math.random() < .25) launch('eye', .3);
    state.spawnIn = Math.max(.55, 1.5 - s / 60) + Math.random() * .5;
  }
  function launch(kind, delay) {
    var g = H * 1.35, x = W * (.15 + Math.random() * .7), peak = H * (.5 + Math.random() * .32);
    var vy = -Math.sqrt(2 * g * peak), tFlight = 2 * -vy / g;
    var tx = W * (.2 + Math.random() * .6), vx = (tx - x) / tFlight;
    var gold = kind === 'warden' && Math.random() < .06;
    state.items.push({ kind: kind, x: x, y: H + 70 * U, vx: vx, vy: vy, g: g, a: Math.random() * 6, va: (Math.random() - .5) * 5,
      r: (kind === 'eye' ? 44 : 46) * U, delay: delay || 0, cloak: gold ? 4 : Math.floor(Math.random() * 4), gold: gold, dead: false });
  }

  /* input */
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; }
  function pDown(e) {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    if (state.mode !== 'play') { if (hitButton(pos(e))) start(); return; }
    state.down = true; state.last = pos(e); state.trail = [state.last]; state.stroke = { n: 0, t: performance.now() };
  }
  function pMove(e) {
    if (!state.down || state.mode !== 'play') return;
    var p = pos(e), q = state.last; state.last = p;
    state.trail.push(p); if (state.trail.length > 14) state.trail.shift();
    if (Math.hypot(p.x - q.x, p.y - q.y) < 3) return;
    cut(q, p);
  }
  function pUp() {
    if (state && state.down) { comboCheck(); state.down = false; }
  }
  function segHit(a, b, c, r) {
    var dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy, t = l2 ? ((c.x - a.x) * dx + (c.y - a.y) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t)); var px = a.x + t * dx - c.x, py = a.y + t * dy - c.y; return px * px + py * py <= r * r;
  }
  function cut(a, b) {
    var ang = Math.atan2(b.y - a.y, b.x - a.x);
    state.items.forEach(function (it) {
      if (it.dead || it.delay > 0 || !segHit(a, b, it, it.r)) return;
      it.dead = true;
      if (it.kind === 'eye') { boom(it); return; }
      var pts = it.gold ? 5 : 1; state.score += pts; state.stroke.n++;
      state.pops.push({ x: it.x, y: it.y - it.r, txt: '+' + pts, life: .8, col: it.gold ? GOLD : INK });
      var nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2), sp = 140 * U;
      [1, -1].forEach(function (side) {
        state.bits.push({ half: side, rel: ang - it.a, spr: sprites[it.cloak], x: it.x, y: it.y, a: it.a, va: it.va + side * 3,
          vx: it.vx * .6 + nx * sp * side, vy: Math.min(it.vy, 0) * .3 + ny * sp * side - 60 * U, g: it.g, life: 2 });
      });
      for (var i = 0; i < 16; i++) {
        var pa = ang + (Math.random() - .5) * 1.2 + (i % 2 ? Math.PI : 0), v = (120 + Math.random() * 260) * U;
        state.bits.push({ spark: true, col: i % 3 ? CLOAKS[it.cloak % 4].c : GOLD, x: it.x, y: it.y, vx: Math.cos(pa) * v, vy: Math.sin(pa) * v,
          g: it.g * .6, life: .5 + Math.random() * .4, s: (2 + Math.random() * 3) * U });
      }
    });
  }
  function comboCheck() {
    var n = state.stroke.n;
    if (n >= 3) {
      state.score += n; var p = state.last || { x: W / 2, y: H / 2 };
      state.pops.push({ x: p.x, y: p.y - 30 * U, txt: n + '-WARDEN COMBO +' + n, life: 1.3, col: GOLD, big: true });
    }
    state.stroke = { n: 0, t: performance.now() };
  }
  function boom(it) {
    state.flash = 1; state.shake = .6;
    for (var i = 0; i < 40; i++) {
      var pa = Math.random() * Math.PI * 2, v = (100 + Math.random() * 500) * U;
      state.bits.push({ spark: true, col: i % 2 ? RED : '#4b2a52', x: it.x, y: it.y, vx: Math.cos(pa) * v, vy: Math.sin(pa) * v, g: it.g * .3, life: 1 + Math.random() * .6, s: (3 + Math.random() * 4) * U });
    }
    state.pops.push({ x: it.x, y: it.y, txt: 'THE OLD GOD SEES YOU', life: 1.6, col: RED, big: true });
    state.lives = 0; setTimeout(function () { if (state.mode === 'play') end(); }, 700);
  }

  /* update */
  function update(dt) {
    state.t += dt;
    if (state.mode === 'play') {
      state.spawnIn -= dt; if (state.spawnIn <= 0) spawnWave();
      if (state.down && performance.now() - state.stroke.t > 450) { comboCheck(); }
    }
    state.items.forEach(function (it) {
      if (it.delay > 0) { it.delay -= dt; return; }
      it.vy += it.g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.a += it.va * dt;
      if (!it.dead && it.vy > 0 && it.y > H + it.r * 2) {
        it.dead = true;
        if (it.kind === 'warden' && state.mode === 'play' && state.lives > 0) {
          state.lives--; state.shake = .25;
          state.pops.push({ x: Math.min(W - 40, Math.max(40, it.x)), y: H - 40 * U, txt: 'ESCAPED', life: .9, col: RED });
          if (state.lives <= 0) end();
        }
      }
    });
    state.items = state.items.filter(function (it) { return !it.dead || false; });
    state.bits.forEach(function (b) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.va) b.a += b.va * dt; b.life -= dt; });
    state.bits = state.bits.filter(function (b) { return b.life > 0 && b.y < H + 200; });
    state.pops.forEach(function (p) { p.life -= dt; p.y -= 40 * U * dt; });
    state.pops = state.pops.filter(function (p) { return p.life > 0; });
    var now = performance.now(); state.trail = state.trail.filter(function (p) { return now - p.t < 140; });
    state.shake = Math.max(0, state.shake - dt); state.flash = Math.max(0, state.flash - dt * 1.5);
  }


  /* crisp vector life markers (no text glyphs, no blur) */
  function drawLives() {
    var h = Math.round(12 * U + 9), gap = 10, ly = 48;
    for (var l = 0; l < 3; l++) {
      var cx = Math.round(W - 78 - h - l * (h * 2 + gap)), cy = ly, on = (2 - l) < state.lives;
      // plate
      ctx.fillStyle = 'rgba(11,9,7,.72)';
      ctx.strokeStyle = on ? 'rgba(232,201,140,.85)' : 'rgba(232,201,140,.28)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(cx - h, cy - h, h * 2, h * 2); ctx.fill(); ctx.stroke();
      // cross
      var k = h * .52;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.moveTo(cx + k, cy - k); ctx.lineTo(cx - k, cy + k);
      ctx.strokeStyle = 'rgba(0,0,0,.9)'; ctx.lineWidth = h * .42 + 3; ctx.stroke();
      ctx.strokeStyle = on ? '#ff2f4f' : 'rgba(255,240,216,.22)'; ctx.lineWidth = h * .42; ctx.stroke();
    }
  }

  /* draw */
  var btn = null;
  function hitButton(p) { return btn && p.x > btn.x && p.x < btn.x + btn.w && p.y > btn.y && p.y < btn.y + btn.h; }
  function txt(s, x, y, size, col, align, glow) {
    ctx.font = '700 ' + size + 'px ' + FONT; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
    // auto-fit: never wider than the screen (minus margins)
    var maxW = (align === 'left' ? W - x - 24 : Math.min(W - 40, 2 * Math.min(x, W - x) - 24)), tw = ctx.measureText(s).width;
    if (tw > maxW && maxW > 0) { size = Math.floor(size * maxW / tw); ctx.font = '700 ' + size + 'px ' + FONT; }
    ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(s, x, y);
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = size / 2; }
    ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.shadowBlur = 0;
  }
  function draw() {
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - .5) * 18 * state.shake, (Math.random() - .5) * 18 * state.shake);
    // background
    ctx.fillStyle = '#0b0907'; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (bg.complete && bg.naturalWidth) {
      var s = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), bw = bg.naturalWidth * s, bh = bg.naturalHeight * s;
      ctx.globalAlpha = .55; ctx.drawImage(bg, (W - bw) * .68, (H - bh) * .75, bw, bh); ctx.globalAlpha = 1;
    }
    var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .2, W / 2, H / 2, Math.max(W, H) * .75);
    vg.addColorStop(0, 'rgba(11,9,7,.15)'); vg.addColorStop(1, 'rgba(11,9,7,.85)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    // items
    state.items.forEach(function (it) {
      if (it.delay > 0) return;
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.a);
      if (it.kind === 'eye') { var es = it.r * 2.6; ctx.drawImage(eye, -es / 2, -es / 2, es, es); }
      else {
        var sp = sprites[it.cloak], h = it.r * 2.4, w = h * sp.width / sp.height;
        if (it.gold) { ctx.shadowColor = GOLD; ctx.shadowBlur = 25; }
        ctx.drawImage(sp, -w / 2, -h / 2, w, h);
      }
      ctx.restore();
    });
    // halves + sparks
    state.bits.forEach(function (b) {
      if (b.spark) { ctx.globalAlpha = Math.min(1, b.life * 2); ctx.fillStyle = b.col; ctx.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s); ctx.globalAlpha = 1; return; }
      var h = 46 * U * 2.4, w = h * b.spr.width / b.spr.height;
      ctx.save(); ctx.globalAlpha = Math.min(1, b.life);
      ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.save(); ctx.rotate(b.rel); ctx.beginPath();
      if (b.half > 0) ctx.rect(-w * 2, 0, w * 4, h * 2); else ctx.rect(-w * 2, -h * 2, w * 4, h * 2);
      ctx.restore(); ctx.clip();
      ctx.drawImage(b.spr, -w / 2, -h / 2, w, h);
      ctx.strokeStyle = 'rgba(224,38,63,.85)'; ctx.lineWidth = 1.5; ctx.save(); ctx.rotate(b.rel); ctx.beginPath(); ctx.moveTo(-w * .28, 0); ctx.lineTo(w * .28, 0); ctx.stroke(); ctx.restore();
      ctx.restore();
    });
    // blade trail
    var tr = state.trail;
    if (tr.length > 1) {
      for (var i = 1; i < tr.length; i++) {
        var k = i / tr.length;
        ctx.strokeStyle = 'rgba(255,240,216,' + (k * .95) + ')'; ctx.lineWidth = 2 + k * 7 * U * 1.4; ctx.lineCap = 'round';
        ctx.shadowColor = RED; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(tr[i - 1].x, tr[i - 1].y); ctx.lineTo(tr[i].x, tr[i].y); ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    // pops
    state.pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.life * 2); txt(p.txt, p.x, p.y, (p.big ? 30 : 26) * U + 6, p.col, 'center', p.col); ctx.globalAlpha = 1; });
    ctx.restore();

    // HUD
    if (state.mode === 'play' || state.mode === 'over') {
      txt(String(state.score), 24, 62, 40 * U + 14, INK, 'left', GOLD);
      ctx.font = '600 ' + (11 * U + 8) + 'px roboto, system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,240,216,.7)'; ctx.textAlign = 'left';
      ctx.fillText('BEST ' + state.best, 26, 62 + 24 * U + 22);
      drawLives();
    }
    if (state.flash > 0) { ctx.fillStyle = 'rgba(224,38,63,' + state.flash * .5 + ')'; ctx.fillRect(0, 0, W, H); }

    // menus
    btn = null;
    if (state.mode !== 'play') {
      ctx.fillStyle = 'rgba(11,9,7,.55)'; ctx.fillRect(0, 0, W, H);
      var cy = H / 2;
      if (state.mode === 'menu') {
        txt('WARDEN SLASH', W / 2, cy - 110 * U, 64 * U + 10, INK, 'center', RED);
        txt('Swipe to cut the wardens in half.', W / 2, cy - 40 * U, 20 * U + 6, 'rgba(255,240,216,.85)');
        txt('Never cut the Eye of the old god.', W / 2, cy - 8 * U, 20 * U + 6, RED);
        txt('Let three wardens escape and the city falls.', W / 2, cy + 24 * U, 20 * U + 6, 'rgba(255,240,216,.85)');
        var es = 78 * U, ws = sprites[0], wh = 92 * U, iy = cy - 215 * U;
        ctx.drawImage(ws, W / 2 - 60 * U - wh * .4, iy - wh / 2, wh * .8, wh);
        ctx.drawImage(eye, W / 2 + 60 * U - es / 2, iy - es / 2, es, es);
      } else {
        txt(state.lives > 0 ? 'THE OLD GOD SEES YOU' : 'THE CITY HAS FALLEN', W / 2, cy - 110 * U, 46 * U + 10, RED, 'center', RED);
        txt('Score ' + state.score, W / 2, cy - 40 * U, 38 * U + 10, INK, 'center', GOLD);
        txt(state.newBest ? 'New best!' : 'Best ' + state.best, W / 2, cy + 6 * U, 22 * U + 6, state.newBest ? GOLD : 'rgba(255,240,216,.8)');
      }
      var bw2 = 220 * U + 40, bh2 = 46 * U + 16; btn = { x: W / 2 - bw2 / 2, y: cy + 70 * U, w: bw2, h: bh2 };
      ctx.fillStyle = GOLD; ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
      ctx.strokeStyle = '#171410'; ctx.lineWidth = 2; ctx.strokeRect(btn.x + 4, btn.y + 4, btn.w - 8, btn.h - 8);
      ctx.font = '700 ' + (18 * U + 8) + 'px ' + FONT; ctx.fillStyle = '#171410'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(state.mode === 'menu' ? '⚔  PLAY' : '⚔  PLAY AGAIN', W / 2, btn.y + btn.h / 2);
      ctx.font = '500 ' + (11 * U + 7) + 'px roboto, system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,240,216,.55)';
      ctx.fillText('Esc to leave · by SNUPIBG', W / 2, btn.y + btn.h + 28 * U + 6);
    }
  }



  /* ---------- back to top ---------- */
  function backToTop() {
    if (document.querySelector('.snupi-top')) return;
    addCss();
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'snupi-top'; b.setAttribute('aria-label', 'Back to top'); b.title = 'Back to top';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V6"/><path d="M5.5 11.5 12 5l6.5 6.5"/></svg>';
    b.addEventListener('click', function () {
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    document.body.appendChild(b);
    function onScroll() { b.classList.toggle('is-on', window.scrollY > 700); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }


  /* ---------- contact email ---------- */
  var MAIL = 'hello@snupibg.com';
  function contact() {
    var ul = document.querySelector('.footer-channels ul');
    if (ul && !ul.querySelector('.snupi-mail')) {
      var li = document.createElement('li'); li.className = 'snupi-mail';
      li.innerHTML = '<a href="mailto:' + MAIL + '" aria-label="Email ' + MAIL + '" title="' + MAIL + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg></a>';
      ul.appendChild(li);
    }
    var brand = document.querySelector('.site-end__inner > div');
    if (brand && !brand.querySelector('.snupi-mail-line')) {
      var pl = document.createElement('p'); pl.className = 'snupi-mail-line mt-1 text-sm text-fg-muted';
      pl.innerHTML = 'Contact: <a class="ink-link" href="mailto:' + MAIL + '">' + MAIL + '</a>';
      brand.appendChild(pl);
    }
  }

  /* ---------- boot ---------- */
  function boot() { hook(); backToTop(); contact(); new MutationObserver(function () { hook(); backToTop(); contact(); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'complete') setTimeout(boot, 500);
  else window.addEventListener('load', function () { setTimeout(boot, 500); });
})();
