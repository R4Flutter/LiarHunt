/*
  LIARHUNT — the red string, as string (js/stringfx.js)
  One canvas over the page. It simulates 20 linked points (Verlet), so the string sags, swings behind the hand, goes tight,
  hums when it snaps onto the proof, and drops to the floor when the accusation was wrong. The same canvas throws the
  scraps: torn paper, thread and sparks that tumble and fall.
  LH_STRING.set(mode, x1, y1, x2, y2)   mode: "drag" | "taut" | "hit" | "slack"
  LH_STRING.hide() · burst(x, y, "ok" | "half" | "miss") · confetti() · off = true when motion is reduced
*/
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var N = 20, G = 2600;
  var cv = null, g = null, W = 0, H = 0, dpr = 1, raf = 0, last = 0;
  var P = [], mode = "", A = { x: 0, y: 0 }, B = { x: 0, y: 0 }, hum = 0, humT = 0, fade = 1, bits = [], pinK = 0, awake = 0;

  function canvas() {
    if (cv && cv.isConnected) return true;
    cv = document.createElement("canvas"); cv.className = "lh-string"; cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:65";
    g = cv.getContext("2d"); if (!g) return false;
    document.body.appendChild(cv); size(); return true;
  }
  function size() {
    if (!cv) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; // the canvas's own size: innerWidth counts the scrollbar
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  addEventListener("resize", size);

  function lay() { P = []; for (var i = 0; i < N; i++) { var s = i / (N - 1), x = A.x + (B.x - A.x) * s, y = A.y + (B.y - A.y) * s; P.push({ x: x, y: y, px: x, py: y }); } }
  function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function set(m, x1, y1, x2, y2) {
    if (reduce || !canvas()) return;
    if (cv.clientWidth !== W || cv.clientHeight !== H) size();
    var fresh = !mode;
    A.x = x1; A.y = y1; B.x = x2; B.y = y2;
    if (fresh) { lay(); pinK = 0; }
    if (m === "hit" && mode !== "hit") { hum = Math.min(15, Math.hypot(x2 - x1, y2 - y1) * 0.05); humT = 0; }
    if (m === "drag" && P.length && Math.hypot(x2 - x1, y2 - y1) < 60 && (P.len || 0) > 90) lay(); // let go: the string winds back, it doesn't dangle
    if (m === "slack" && mode !== "slack") fade = 1;
    awake = 1.5;
    mode = m; if (m !== "slack") fade = 1;
    go();
  }
  function hide() { mode = ""; P = []; if (g && !bits.length) g.clearRect(0, 0, cv.width, cv.height); }

  function step(dt) {
    var d = Math.hypot(B.x - A.x, B.y - A.y), len = d * (mode === "drag" ? 1.045 : 1) + (mode === "drag" ? 10 : 0);
    if (mode === "slack") len = Math.max(P.len || d, 40); else P.len = d;
    var rest = len / (N - 1), pullDown = G * Math.min(1, len / 170), drag = Math.pow(0.12, dt), i, k;
    for (i = 1; i < N; i++) {
      var p = P[i], vx = (p.x - p.px) * drag, vy = (p.y - p.py) * drag;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + (mode === "taut" || mode === "hit" ? 0 : (mode === "slack" ? G : pullDown) * dt * dt);
    }
    if (mode === "taut" || mode === "hit") { // tight: the points run onto the straight line, the hum is drawn on top
      var pull = 1 - Math.exp(-dt * 34);
      for (i = 0; i < N; i++) { var s = i / (N - 1), q = P[i]; q.x += (A.x + (B.x - A.x) * s - q.x) * pull; q.y += (A.y + (B.y - A.y) * s - q.y) * pull; q.px = q.x; q.py = q.y; }
      P[0].x = A.x; P[0].y = A.y; P[N - 1].x = B.x; P[N - 1].y = B.y;
      return;
    }
    for (k = 0; k < 14; k++) {
      P[0].x = A.x; P[0].y = A.y;
      if (mode !== "slack") { P[N - 1].x = B.x; P[N - 1].y = B.y; }
      for (i = 0; i < N - 1; i++) {
        var a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 0.001, f = (l - rest) / l * 0.5;
        if (mode === "slack" && l < rest) continue; // string pulls, it never pushes
        a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f;
      }
    }
  }

  function trace(ox, oy) {
    var nx = 0, ny = 0;
    if (hum > 0.15) { var d = Math.hypot(B.x - A.x, B.y - A.y) || 1; nx = -(B.y - A.y) / d; ny = (B.x - A.x) / d; }
    var w = hum * Math.cos(humT * 74), w2 = hum * 0.35 * Math.cos(humT * 151);
    function at(i) { var s = i / (N - 1), o = Math.sin(Math.PI * s) * w + Math.sin(2 * Math.PI * s) * w2; return [P[i].x + nx * o + ox, P[i].y + ny * o + oy]; }
    g.beginPath(); var q = at(0); g.moveTo(q[0], q[1]);
    for (var i = 1; i < N - 1; i++) { var c = at(i), n = at(i + 1); g.quadraticCurveTo(c[0], c[1], (c[0] + n[0]) / 2, (c[1] + n[1]) / 2); }
    q = at(N - 1); g.lineTo(q[0], q[1]);
  }
  function pin(x, y, r, on) {
    var gr;
    g.fillStyle = "rgba(0,0,0,.42)"; g.beginPath(); g.ellipse(x + r * 0.45, y + r * 0.75, r * 1.05, r * 0.72, 0.5, 0, 7); g.fill();
    gr = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.05);
    gr.addColorStop(0, "#ffd9d2"); gr.addColorStop(0.22, "#ff6a5e"); gr.addColorStop(0.62, "#d62828"); gr.addColorStop(1, "#7c0f14");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (on) { g.strokeStyle = "rgba(255,245,230,.9)"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 0.5, 0, 7); g.stroke(); }
  }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (mode && P.length) {
      var th = mode === "drag" ? 4.4 : mode === "slack" ? 4.2 : 3.8;
      g.globalAlpha = fade; g.lineCap = "round"; g.lineJoin = "round";
      trace(5, 9); g.strokeStyle = "rgba(0,0,0,.34)"; g.lineWidth = th + 1.5; g.stroke();
      trace(0, 0); g.strokeStyle = "#5e0b10"; g.lineWidth = th + 1.6; g.stroke();
      g.strokeStyle = "#d92b2f"; g.lineWidth = th; g.stroke();
      // the twist of the yarn: short light strokes along the top
      g.lineCap = "butt"; g.setLineDash([3.2, 3.6]); g.strokeStyle = "rgba(255,150,138,.85)"; g.lineWidth = th * 0.42; g.stroke(); g.setLineDash([]);
      pinK += (1 - pinK) * 0.3;
      pin(A.x, A.y, 8.5 * (0.6 + 0.4 * pinK), false);
      var e = P[N - 1]; if (mode !== "slack") pin(e.x, e.y, mode === "hit" ? 9.5 : 7, mode !== "drag");
      g.globalAlpha = 1;
    }
    bits.forEach(function (b) {
      var k = Math.min(1, b.life / 0.35), c = Math.cos(b.tip);
      g.save(); g.globalAlpha = k; g.translate(b.x, b.y); g.rotate(b.rot);
      if (b.kind === "thread") { g.strokeStyle = b.col; g.lineWidth = 2.4; g.lineCap = "round"; g.beginPath(); g.moveTo(-b.s, 0); g.quadraticCurveTo(0, b.s * 0.9 * c, b.s, 0); g.stroke(); }
      else if (b.kind === "spark") { g.fillStyle = b.col; g.beginPath(); g.arc(0, 0, b.s * k, 0, 7); g.fill(); }
      else { g.scale(1, Math.abs(c) * 0.9 + 0.1); g.fillStyle = c > 0 ? b.col : b.back; g.beginPath(); g.moveTo(-b.s, -b.s * 0.6); g.lineTo(b.s * 0.8, -b.s * 0.75); g.lineTo(b.s, b.s * 0.5); g.lineTo(-b.s * 0.7, b.s * 0.7); g.closePath(); g.fill(); }
      g.restore();
    });
  }
  function frame(now) {
    raf = 0;
    var dt = Math.min(0.033, (now - last) / 1000) || 0.016; last = now;
    if (mode && P.length) {
      var t = API.anchor && API.anchor(); if (t) { A.x = t.x; A.y = t.y; } // the pin moves with its card
      awake -= dt; step(dt); humT += dt; hum *= Math.pow(0.012, dt); if (mode === "slack") { fade -= dt * 0.75; if (fade <= 0) { mode = ""; P = []; } } }
    bits = bits.filter(function (b) {
      b.life -= dt; b.vy += b.g * dt; b.vx *= Math.pow(b.air, dt); b.vy *= Math.pow(b.air, dt);
      b.x += b.vx * dt + (b.g < 700 ? Math.sin(b.tip) * 34 * dt : 0); b.y += b.vy * dt; b.rot += b.vr * dt; b.tip += b.vt * dt;
      return b.life > 0 && b.y < H + 40;
    });
    draw(); drawInk(dt); drawBeads(dt);
    if (beads.length || blots.length || (mode && (mode !== "hit" || hum > 0.15 || awake > 0)) || bits.length) raf = requestAnimationFrame(frame);
  }
  function bit(kind, x, y, a, v, col, back, s, life, grav, air) {
    bits.push({ kind: kind, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: col, back: back, s: s, life: life, g: grav, air: air, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 14, tip: Math.random() * 6.3, vt: 5 + Math.random() * 9 });
  }
  function burst(x, y, kind) {
    if (reduce || !canvas()) return;
    var i, a, R = Math.random, n = kind === "ok" ? 1 : 0.35;
    if (kind === "ok") ink(x, y);
    for (i = 0; i < 16 * n; i++) { a = R() * 6.3; bit("paper", x, y, a, 160 + R() * 420, "#f4efe2", "#cfc5ac", 4 + R() * 6, 0.9 + R() * 0.6, 1100, 0.12); }
    for (i = 0; i < 12 * n; i++) { a = R() * 6.3; bit("thread", x, y, a, 140 + R() * 380, "#d92b2f", "", 4 + R() * 6, 0.8 + R() * 0.5, 1000, 0.12); }
    if (kind === "ok") for (i = 0; i < 18; i++) { a = R() * 6.3; bit("spark", x, y, a, 260 + R() * 520, i % 3 ? "#ffd76a" : "#fff6dc", 1.6 + R() * 2, 0.35 + R() * 0.35, 300, 0.03); }
    go();
  }
  // Beads of glass that leave a point one after another and curve into an element (the score). cb(i) as each one lands.
  var beads = [];
  function fly(x, y, el, n, cb) {
    if (reduce || !canvas()) { for (var k = 0; k < n; k++) cb(k); return; }
    for (var i = 0; i < n; i++) beads.push({ x: x, y: y, el: el, t: -0.12 - i * 0.05, i: i, cb: cb, bx: (Math.random() - 0.5) * 260, by: 60 + Math.random() * 120 });
    go();
  }
  function drawBeads(dt) {
    beads = beads.filter(function (b) {
      b.t += dt / 0.62; if (b.t <= 0) return true;
      if (b.t >= 1 || !b.el.isConnected) { if (b.el.isConnected) b.cb(b.i); return false; }
      var r = b.el.getBoundingClientRect(), tx = r.left + r.width / 2, ty = r.top + r.height / 2;
      for (var k = 0; k < 5; k++) { // a short tail
        var e = Math.max(0, b.t - k * 0.035); e = e * e * (3 - 2 * e); var q = 1 - e, px = q * q * b.x + 2 * q * e * (b.x + b.bx) + e * e * tx, py = q * q * b.y + 2 * q * e * (b.y + b.by) + e * e * ty;
        g.globalAlpha = 1 - k * 0.21; g.fillStyle = k ? "#e6383b" : "#d92b2f"; g.beginPath(); g.arc(px, py, 7 - k * 1.1, 0, 7); g.fill();
        if (!k) { g.fillStyle = "#ffb3a8"; g.beginPath(); g.arc(px - 2.2, py - 2.4, 2.2, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1; return true;
    });
  }
  // Ink thrown out by the snap: blots that land, spread and fade.
  var blots = [];
  function ink(x, y) {
    for (var i = 0; i < 15; i++) { var a = Math.random() * 6.3, d = 34 + Math.pow(Math.random(), 1.6) * 190; blots.push({ x: x, y: y, tx: x + Math.cos(a) * d, ty: y + Math.sin(a) * d, a: a, r: 3 + Math.random() * (d > 120 ? 6 : 15), t: 0, k: 0.8 + Math.random() * 0.5 }); }
  }
  function drawInk(dt) {
    blots = blots.filter(function (b) {
      b.t += dt; var m = Math.min(1, b.t / 0.13), px = b.x + (b.tx - b.x) * m, py = b.y + (b.ty - b.y) * m, f = Math.max(0, 1 - Math.max(0, b.t - 0.35) / b.k);
      g.save(); g.globalAlpha = f * 0.9; g.translate(px, py); g.rotate(b.a); g.fillStyle = "#0a0c14"; g.beginPath(); g.ellipse(0, 0, b.r * (m < 1 ? 2.4 : 1.25), b.r * (m < 1 ? 0.5 : 0.86), 0, 0, 7); g.fill(); g.beginPath(); g.arc(b.r * 1.9, 0, b.r * 0.34, 0, 7); g.fill(); g.restore();
      return f > 0;
    });
  }
  function confetti() {
    if (reduce || !canvas()) return;
    var R = Math.random, C = ["#f4efe2", "#e8dcc0", "#d92b2f", "#ffd76a", "#20243a"];
    for (var i = 0; i < 90; i++) {
      var left = i % 2, a = left ? -1.1 - R() * 0.55 : -2.04 + R() * 0.55, c = C[i % 5];
      bit(i % 6 === 0 ? "thread" : "paper", left ? -10 : W + 10, H * 0.72, a, 700 + R() * 900, c, c === "#d92b2f" ? "#8d1519" : "#b9ae94", 5 + R() * 6, 2.4 + R() * 1.4, 620, 0.28);
    }
    go();
  }
  // anchor: an optional function giving the live position of the first pin
  var API = window.LH_STRING = { anchor: null, set: set, hide: hide, burst: burst, fly: fly, confetti: confetti, off: reduce, _debug: function () { return { mode: mode, bits: bits.length, end: P.length && [P[N - 1].x, P[N - 1].y], mid: P.length && [P[N >> 1].x, P[N >> 1].y], running: !!raf }; } };
})();
