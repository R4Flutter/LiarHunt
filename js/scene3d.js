/*
  LIARHUNT — lit, three-dimensional ink scenes (js/scene3d.js)
  A flat picture plus a small depth map (assets/story/depth/*.png, red = how near, green = drifting smoke) becomes a scene
  with real parallax, a warm lamp that rakes across the ink, dust or snow between the layers, and a shock wave when a
  lie snaps. Plain WebGL, no library. The <img> stays underneath: no WebGL, no canvas, or reduced motion = the plain picture.

  Fair play: it never adds, hides or moves evidence. The picture is always at least 84% bright, the shift is under 1% of the shift is under 2% of its puts it back to the exact original while a player is aiming.

  LH_SCENE3D.mount(img, { depth: url, weather: "dust" | "snow" | "", pos: [x, y] }) -> { hold, shock, focus, destroy }
*/
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;varying vec2 v;",
    "uniform sampler2D img,dep;uniform vec2 cam,lamp,res,uvS,uvO,shockAt;uniform float t,lampOn,shock,zoom,weather,push;",
    "float D(vec2 u){return texture2D(dep,u).r;}",
    "float H(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}",
    "void main(){",
    " float ar=res.x/res.y;vec2 s=v;",
    // the shock wave: a thin ring of glass running out from the proof
    " vec2 sd=(v-shockAt)*vec2(ar,1.);float dist=length(sd);float r=shock*1.5;",
    " float ring=smoothstep(.13,0.,abs(dist-r))*(1.-shock)*step(.001,shock);",
    " s-=normalize(sd+1e-5)/vec2(ar,1.)*ring*.022;",
    " vec2 u=uvO+s*uvS;",
    // parallax: walk back along the view ray, near things move more than far ones
    " vec2 c=(u-.5)/(1.+zoom)+.5;vec2 k=c;",
    " for(int i=0;i<4;i++){k=c-cam*(D(k)-.45);}",
    " vec4 m=texture2D(dep,k);float d=m.r;",
    // drifting smoke
    " if(m.g>.02){float f=m.g;k+=f*vec2(sin(k.y*38.+t*1.1)+.5*sin(k.y*71.-t*1.7),cos(k.x*33.+t*.9))*.0032;}",
    " vec3 col=texture2D(img,k).rgb;",
    // light: the depth map gives the surface its slope
    " vec2 e=vec2(.006,0.);vec2 n=vec2(D(k-e.xy)-D(k+e.xy),D(k-e.yx)-D(k+e.yx));",
    " vec2 toL=(lamp-v)*vec2(ar,1.);float ld=length(toL);",
    " float glow=exp(-ld*ld*3.2);float rake=clamp(dot(n*7.,normalize(toL+1e-4)),-.5,1.);",
    " float lum=dot(col,vec3(.3,.59,.11));",
    " float sat=max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b));",
    " vec3 warm=mix(vec3(1.),vec3(1.10,1.0,.84),lampOn*glow*(1.-smoothstep(.12,.4,sat)));",
    " float edge=length((v-.5)*vec2(1.,1.05));float vig=1.-.15*smoothstep(.42,.80,edge)*(1.-glow*.8);",
    " col*=warm*(vig+lampOn*glow*(.12+.20*rake)*(.35+lum));",
    " col+=ring*vec3(.55,.16,.12)*.55;",
    // snow or dust, in three sheets; a flake behind a near thing is hidden by it
    " if(weather>.5){float a=0.;for(int i=0;i<3;i++){float fi=float(i);float z=.25+fi*.3;float sc=(weather>1.5?9.:6.)+(2.-fi)*6.;",
    "   vec2 q=(v+cam*(z-.45)*1.6)*vec2(ar,1.)*sc;",
    "   if(weather>1.5){q.y-=t*(.55+fi*.35);q.x+=sin(t*.35+fi*2.)*.5+t*.12;}else{q+=vec2(sin(t*.11+fi*4.),cos(t*.09+fi*2.))*.9+vec2(t*.03,-t*.045);}",
    "   vec2 id=floor(q);vec2 f=fract(q)-.5;float h=H(id+fi*17.);vec2 o=(vec2(H(id+3.1+fi),H(id+7.7+fi))-.5)*.62;",
    "   float sz=weather>1.5?.05+.07*h:.022+.030*h;float on=step(weather>1.5?.62:.70,h);",
    "   float tw=weather>1.5?.85:.35+.65*abs(sin(t*.5+h*40.));",
    "   a+=on*smoothstep(sz,sz*.25,length(f-o))*tw*step(d,z+.32)*(weather>1.5?.62:.10+.55*glow*lampOn);}",
    "  col=mix(col,vec3(1.,.985,.95),clamp(a,0.,1.)*(weather>1.5?.75:.8));}",
    " col*=push;",
    " gl_FragColor=vec4(col,1.);}"
  ].join("\n");

  function shader(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (window.console) console.warn("scene3d:", gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function picture(url) {
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = url; });
  }

  function mount(img, o) {
    var dead = false, api = { hold: function () {}, shock: function () {}, focus: function () {}, destroy: function () { dead = true; } };
    if (reduce || !img || !img.parentNode) return api;
    var box = img.parentNode, cv = document.createElement("canvas"), gl = null;
    cv.className = "s3d"; cv.setAttribute("aria-hidden", "true");
    try {
      // No graphics chip = the browser would draw every pixel on the processor: keep the plain picture instead.
      gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true }); } catch (e) {}
    if (!gl) return api;

    var U = {}, W = 0, H = 0, raf = 0, seen = true, natural = 1, t0 = performance.now(), last = 0, scale = 1;
    var cam = [0, 0], camV = [0, 0], want = [0, 0], lamp = [0.5, 0.35], lampW = [0.5, 0.35], lampOn = 0, held = false, holdK = 0;
    var shock = 0, shockAt = [0.5, 0.5], touched = 0, amp = o.amp || 0.02;
    var ro = null, io = null, off = [];
    function on(el, ev, fn) { el.addEventListener(ev, fn, { passive: true }); off.push(function () { el.removeEventListener(ev, fn); }); }

    function ready() { return img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (ok) { img.addEventListener("load", ok, { once: true }); }); }
    ready().then(function () {
      if (dead) return;
      return Promise.all([picture(img.currentSrc || img.src), o.depth ? picture(o.depth).catch(function () { return null; }) : null]).then(function (p) { if (!dead) start(p[0], p[1]); });
    }).catch(function () {});

    function tex(unit, src, smooth) {
      var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, src.w, src.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    }
    // No depth map: a stage floor. Far at the top, near at the bottom, the middle a touch deeper than the sides.
    function guess() {
      var n = 32, d = new Uint8Array(n * n * 4);
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        var v = y / (n - 1), side = Math.abs(x / (n - 1) - 0.5) * 2, i = (y * n + x) * 4;
        d[i] = Math.min(255, 255 * (0.12 + 0.72 * Math.pow(v, 1.5) + 0.16 * side * side)); d[i + 3] = 255;
      }
      return { data: d, w: n, h: n };
    }

    function start(pic, dep) {
      var vs = shader(gl, gl.VERTEX_SHADER, VS), fs = shader(gl, gl.FRAGMENT_SHADER, FS);
      if (!vs || !fs) return;
      var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      ["img", "dep", "cam", "lamp", "res", "uvS", "uvO", "shockAt", "t", "lampOn", "shock", "zoom", "weather", "push"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
      tex(0, pic); tex(1, dep || guess());
      gl.uniform1i(U.img, 0); gl.uniform1i(U.dep, 1);
      gl.uniform1f(U.weather, o.weather === "snow" ? 2 : o.weather === "dust" ? 1 : 0);
      natural = pic.naturalWidth / pic.naturalHeight;
      cv.addEventListener("webglcontextlost", function () { api.destroy(); });
      img.insertAdjacentElement("afterend", cv);
      size();
      if (window.ResizeObserver) { ro = new ResizeObserver(size); ro.observe(box); } else on(window, "resize", size);
      if (window.IntersectionObserver) { io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) run(); }); io.observe(box); }
      on(document, "visibilitychange", function () { if (!document.hidden) run(); });
      on(window, "pointermove", function (e) { if (e.pointerType !== "touch" || held) aim(e.clientX, e.clientY); });
      on(window, "pointerdown", function (e) { aim(e.clientX, e.clientY); });
      if (window.DeviceOrientationEvent && !(DeviceOrientationEvent.requestPermission)) {
        var g0 = null;
        on(window, "deviceorientation", function (e) {
          if (e.gamma == null || performance.now() - touched < 1500) return;
          if (!g0) g0 = [e.gamma, e.beta];
          g0[0] += (e.gamma - g0[0]) * 0.01; g0[1] += (e.beta - g0[1]) * 0.01; // the way the phone is held becomes "straight on"
          want = [lim((e.gamma - g0[0]) / 16), lim((e.beta - g0[1]) / 16)];
        });
      }
      draw(performance.now()); cv.classList.add("on");
      run();
    }
    function lim(x) { return Math.max(-1, Math.min(1, x)); }
    function aim(x, y) {
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      touched = performance.now();
      want = [lim((x - r.left - r.width / 2) / (innerWidth / 2)), lim((y - r.top - r.height / 2) / (innerHeight / 2))];
      lampW = [Math.max(-0.1, Math.min(1.1, (x - r.left) / r.width)), Math.max(-0.1, Math.min(1.1, (y - r.top) / r.height))];
    }
    function size() {
      var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2) * scale;
      W = Math.round(w * dpr); H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
      // same crop as CSS object-fit: cover
      var ar = w / h, sx = 1, sy = 1, pos = o.pos ? o.pos() : [0.5, 0.5];
      if (ar > natural) sy = natural / ar; else sx = ar / natural;
      if (Math.abs(ar - natural) < 0.02) { sx = sy = 1; }
      gl.uniform2f(U.res, W, H); gl.uniform2f(U.uvS, sx, sy); gl.uniform2f(U.uvO, (1 - sx) * pos[0], (1 - sy) * pos[1]);
      if (cv.classList.contains("on") && !raf) draw(performance.now());
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      gl.uniform2f(U.cam, cam[0], cam[1]); gl.uniform2f(U.lamp, lamp[0], lamp[1]); gl.uniform2f(U.shockAt, shockAt[0], shockAt[1]);
      gl.uniform1f(U.t, t % 600); gl.uniform1f(U.lampOn, lampOn); gl.uniform1f(U.shock, shock);
      gl.uniform1f(U.zoom, amp * 1.1 * (1 - holdK)); gl.uniform1f(U.push, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function run() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    // Slow phone: draw fewer pixels rather than fewer frames. Under 40 a second, try 30% fewer pixels a side; if that does not
    // make it faster (a 30 Hz screen, battery saver), the pixels were not the problem: go back to sharp and stop trying.
    var sum = 0, cnt = 0, before = 0, settled = false;
    function pace(dt, now) {
      if (settled || now - t0 < 1200) return;
      sum += dt; if (++cnt < 50) return;
      var avg = sum / cnt; sum = cnt = 0;
      if (before) {
        if (avg > before * 0.85) { scale /= 0.7; settled = true; size(); return; }
        before = 0;
      }
      if (avg > 0.025 && scale > 0.5) { before = avg; scale *= 0.7; size(); }
      else settled = avg <= 0.025 || scale <= 0.5;
    }
    function frame(now) {
      raf = 0;
      if (dead) return;
      if (!cv.isConnected) { api.destroy(); return; }
      if (!seen || document.hidden) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      pace(dt, now);
      holdK += ((held ? 1 : 0) - holdK) * Math.min(1, dt * 14);
      var idle = now - touched > 4000 ? 1 : 0, t = (now - t0) / 1000;
      for (var i = 0; i < 2; i++) {
        var goal = (want[i] * (idle ? 0.4 : 1) + idle * Math.sin(t * (i ? 0.31 : 0.42) + i) * 0.45) * amp * (i ? 0.7 : 1) * (1 - holdK);
        camV[i] += ((goal - cam[i]) * 60 - camV[i] * 14) * dt; cam[i] += camV[i] * dt; // a sprung camera: it has weight
        lamp[i] += (lampW[i] - lamp[i]) * Math.min(1, dt * 7);
      }
      if (holdK > 0.98) { cam[0] = cam[1] = camV[0] = camV[1] = 0; }
      lampOn += (1 - lampOn) * Math.min(1, dt * 2.2);
      if (shock > 0) { shock += dt / 0.75; if (shock >= 1) shock = 0; }
      draw(now);
      raf = requestAnimationFrame(frame);
    }

    api.hold = function (v) { held = !!v; };
    api.shock = function (x, y) { shockAt = [x, y]; shock = 0.002; run(); };
    api.focus = function (x, y) { lampW = [x, y]; };
    // The page was drawn again around the same picture: carry the running scene over instead of building a new one.
    api.move = function (to) {
      if (dead || !cv.classList.contains("on") || !to || !to.parentNode) return false;
      if (ro) ro.unobserve(box); if (io) io.unobserve(box);
      img = to; box = to.parentNode; to.insertAdjacentElement("afterend", cv);
      if (ro) ro.observe(box); if (io) io.observe(box);
      held = false; seen = true; size(); run(); return true;
    };
    api.canvas = cv;
    api.stats = function () { return { cam: cam.slice(), holdK: holdK, scale: scale, w: W, h: H, on: cv.classList.contains("on") }; };
    api.destroy = function () {
      if (dead && !cv.parentNode) return;
      dead = true; cancelAnimationFrame(raf);
      off.forEach(function (f) { f(); }); if (ro) ro.disconnect(); if (io) io.disconnect();
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext();
    };
    return api;
  }
  window.LH_SCENE3D = { mount: mount, reduced: reduce };
})();
