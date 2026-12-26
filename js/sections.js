/*
  LIARHUNT — reusable moving sections (js/sections.js + css/sections.css)
  Write plain HTML with these attributes, call LH_SECTIONS.scan(root) once, and it moves. No library.

    data-rise                 swings up into place in 3D when it scrolls into view. style="--i:2" = later in the stagger
    data-scene                a block that knows how far it has scrolled past; it has the class "on" while it is near the screen
    data-p                    inside a data-scene: gets that progress as --p, 0 (entering) to 1 (gone)
    data-depth="60"           inside a data-scene: drifts up to 60 px against the scroll (negative = the other way)
    data-slide="120"          the same, sideways
    data-stage                a layered 3D stage: its children with data-z="30" follow the pointer (or the phone's tilt) by depth
    data-count="3479"         counts up when seen
    data-flow                 a side-scrolling row whose cards turn away from the middle, like a rack of prints
    data-flip                 a card with two faces: tap, Enter or Space turns it
  LH_SECTIONS.wipe(x, y, fn)  a circle of ink closes, fn swaps the page, the circle opens
  Reduced motion: everything is simply there, nothing travels.
*/
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scenes = [], stages = [], flows = [], raf = 0, last = 0, io = null, seenIO = null;
  var aim = [0, 0], cam = [0, 0], vel = [0, 0], aimed = 0;
  function all(sel, r) { return Array.prototype.slice.call(r.querySelectorAll(sel)); }
  function sfx() { return window.LH_SFX; }

  function count(el) {
    var to = +el.getAttribute("data-count") || 0, t0 = performance.now();
    if (reduce || !to) { el.textContent = to.toLocaleString("en-US"); return; }
    (function f(t) { var p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * e).toLocaleString("en-US"); if (p < 1) requestAnimationFrame(f); })(t0);
  }

  function scan(root) {
    clear();
    if (window.IntersectionObserver && !reduce) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in"); io.unobserve(e.target);
          if (e.target.hasAttribute("data-count")) count(e.target);
        });
      }, { rootMargin: "0px 0px -9% 0px", threshold: 0.05 });
      all("[data-rise], [data-count]", root).forEach(function (el) { io.observe(el); });
    } else all("[data-rise], [data-count]", root).forEach(function (el) { el.classList.add("in"); if (el.hasAttribute("data-count")) count(el); });
    flows = all("[data-flow]", root); flows.forEach(function (f) { f.addEventListener("scroll", kick, { passive: true }); turn(f); });
    if (!reduce) {
      scenes = all("[data-scene]", root).map(function (el) { return { el: el, on: false, v: all("[data-p]", el), d: all("[data-depth]", el), s: all("[data-slide]", el) }; });
      stages = all("[data-stage]", root).map(function (el) { return { el: el, on: false, z: all("[data-z]", el).map(function (l) { return [l, +l.getAttribute("data-z")]; }) }; });
      seenIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { scenes.concat(stages).forEach(function (s) { if (s.el === e.target) { s.on = e.isIntersecting; s.el.classList.toggle("on", s.on); } }); });
        kick();
      }, { rootMargin: "12% 0px" });
      scenes.concat(stages).forEach(function (s) { seenIO.observe(s.el); });
    }
    kick();
  }
  function clear() { if (io) io.disconnect(); if (seenIO) seenIO.disconnect(); scenes = []; stages = []; flows = []; cancelAnimationFrame(raf); raf = 0; }

  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    var dt = Math.min(0.04, (now - last) / 1000) || 0.016, vh = innerHeight, moving = false; last = now;
    // read every position first, then write: mixing them makes the browser lay the page out again for each section
    var rects = scenes.map(function (s) { return s.on ? s.el.getBoundingClientRect() : null; });
    scenes.forEach(function (s, i) {
      var r = rects[i]; if (!r) return;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      if (s.p === p) return; s.p = p;
      s.v.forEach(function (l) { l.style.setProperty("--p", p.toFixed(4)); });
      s.d.forEach(function (l) { l.style.translate = "0 " + ((0.5 - p) * 2 * +l.getAttribute("data-depth")).toFixed(1) + "px"; });
      s.s.forEach(function (l) { l.style.translate = ((0.5 - p) * 2 * +l.getAttribute("data-slide")).toFixed(1) + "px 0"; });
    });
    var live = stages.filter(function (s) { return s.on; });
    if (live.length) {
      for (var i = 0; i < 2; i++) { vel[i] += ((aim[i] - cam[i]) * 70 - vel[i] * 13) * dt; cam[i] += vel[i] * dt; if (Math.abs(vel[i]) > 0.002 || Math.abs(aim[i] - cam[i]) > 0.002) moving = true; }
      live.forEach(function (s) { s.z.forEach(function (l) { l[0].style.translate = (-cam[0] * l[1]).toFixed(2) + "px " + (-cam[1] * l[1] * 0.5).toFixed(2) + "px"; }); });
    }
    flows.forEach(function (f) { if (f.scrollLeft !== f._x || innerWidth !== f._w) { f._x = f.scrollLeft; f._w = innerWidth; turn(f); } });
    if (moving) raf = requestAnimationFrame(frame);
  }
  function turn(f) {
    var mid = f.scrollLeft + f.clientWidth / 2;
    all(":scope > *", f).forEach(function (c) {
      var k = Math.max(-1.4, Math.min(1.4, (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth)), a = Math.abs(k);
      c.classList.toggle("mid", a < 0.5);
      if (!reduce) c.style.transform = "perspective(1000px) translateX(" + (-k * 7).toFixed(2) + "%) translateZ(" + (-a * 120).toFixed(1) + "px) rotateY(" + (-k * 34).toFixed(2) + "deg)";
    });
  }
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  if (!reduce) {
    addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; aimed = Date.now(); aim = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; kick(); }, { passive: true });
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) {
      var g0 = null;
      addEventListener("deviceorientation", function (e) {
        if (e.gamma == null || Date.now() - aimed < 1500 || !stages.length) return;
        if (!g0) g0 = [e.gamma, e.beta];
        g0[0] += (e.gamma - g0[0]) * 0.012; g0[1] += (e.beta - g0[1]) * 0.012;
        aim = [Math.max(-1, Math.min(1, (e.gamma - g0[0]) / 14)), Math.max(-1, Math.min(1, (e.beta - g0[1]) / 14))]; kick();
      }, { passive: true });
    }
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("[data-flip]"); if (!c) return;
    var on = c.classList.toggle("flipped"); if (c.hasAttribute("aria-pressed")) c.setAttribute("aria-pressed", on ? "true" : "false");
    if (sfx()) sfx().flip();
  });

  function wipe(x, y, fn) {
    if (reduce || !document.body.animate) { fn(); return; }
    var d = document.createElement("div"), R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, at = " at " + x + "px " + y + "px)";
    d.className = "lh-wipe"; document.body.appendChild(d);
    d.animate([{ clipPath: "circle(0px" + at }, { clipPath: "circle(" + R + "px" + at }], { duration: 420, easing: "cubic-bezier(0.77,0,0.175,1)", fill: "forwards" }).onfinish = function () {
      fn();
      var o = d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 60, easing: "ease-out", fill: "forwards" }); o.onfinish = function () { d.remove(); };
    };
  }
  window.LH_SECTIONS = { scan: scan, clear: clear, wipe: wipe, reduced: reduce };
})();
