/*
  LIARHUNT — sound (js/sfx.js)
  Real recordings (Sonniss GDC 2026 bundle, cut and layered by tools/build-sfx.py) in one small file, through one mixer:
    voices ──┬─────────────► limiter ► speakers
             └► short room ►┘
    room loop (wind, club, study) ► its own quiet bus, which ducks when the string snaps
  Before the file has loaded, a tiny built-in synth answers, so no tap is ever silent.
  Mute is saved in localStorage["liarhunt:mute"]. Nothing plays before the first tap or key (browsers forbid it).
*/
(function () {
  "use strict";
  var KEY = "liarhunt:mute", BASE = "assets/audio/snap/";
  var ctx = null, muted = false, bank = null, bytes = null, asked = false;
  var out, voices, send, room, live = [], strain = null, tries = 0, roomNow = null, roomWant = "", rooms = {}, lastHover = 0;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) { /* private mode */ }

  /* ---------- loading: the bytes early, the decoding once a tap has allowed audio ---------- */
  function get(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); }
  function fetchBank() {
    if (asked || muted) return;
    asked = true;
    if (!window.LH_SFX_MAP) {
      var s = document.createElement("script"); s.src = "js/sfx-map.js"; document.head.appendChild(s);
    }
    get(BASE + "sfx.mp3").then(function (b) { bytes = b; if (ctx) decodeBank(); }).catch(function () {
      // a dropped connection must not leave the player with the stand-in beeps: try again, a little later each time
      asked = false; if (++tries < 6) setTimeout(fetchBank, 700 * tries);
    });
  }
  function decodeBank() {
    if (!bytes || bank) return;
    var b = bytes; bytes = null;
    ctx.decodeAudioData(b, function (buf) { bank = buf; }, function () {});
  }

  function ac() {
    if (muted) return null;
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C({ latencyHint: "interactive" }); } catch (e) { return null; }
      var lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.14;
      out = ctx.createGain(); out.gain.value = 0.9;
      out.connect(lim); lim.connect(ctx.destination);
      voices = ctx.createGain(); voices.connect(out);
      room = ctx.createGain(); room.gain.value = 0.0001; room.connect(out);
      var verb = ctx.createConvolver(); verb.buffer = hall(1.5);
      send = ctx.createGain(); send.gain.value = 0.5; send.connect(verb); verb.connect(out);
      fetchBank();
    }
    decodeBank();
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    return ctx;
  }
  // A dark wooden room: decaying noise, duller as it fades.
  function hall(secs) {
    var n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = b.getChannelData(ch), lp = 0;
      for (var i = 0; i < n; i++) {
        var t = i / n, k = 0.55 - 0.47 * t;
        lp += k * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * Math.pow(1 - t, 3.2);
      }
    }
    return b;
  }

  /* ---------- one voice ---------- */
  // o: { vol, rate, pan -1..1, wet 0..1, at seconds from now, vary: random pitch range }
  function play(name, o) {
    var c = ac(); if (!c) return null;
    o = o || {};
    var cue = window.LH_SFX_MAP && window.LH_SFX_MAP[name];
    if (!bank || !cue) { blip(c, name); return null; }
    var src = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.at || 0);
    src.buffer = bank;
    src.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - 0.5) * (o.vary == null ? 0.05 : o.vary));
    g.gain.value = o.vol == null ? 1 : o.vol;
    src.connect(g);
    var tail = g;
    if (o.pan && c.createStereoPanner) { tail = c.createStereoPanner(); tail.pan.value = Math.max(-0.7, Math.min(0.7, o.pan)); g.connect(tail); }
    tail.connect(voices);
    if (o.wet) { var w = c.createGain(); w.gain.value = o.wet; tail.connect(w); w.connect(send); }
    src.start(t, cue[0], cue[1]);
    var v = { src: src, g: g };
    live.push(v);
    src.onended = function () { var i = live.indexOf(v); if (i >= 0) live.splice(i, 1); };
    return v;
  }

  /* ---------- the stand-in synth (only until the file is ready) ---------- */
  var BLIP = { tap: [520, 320, 0.05, 0.05], pin: [260, 390, 0.08, 0.08], snap: [165, 40, 0.24, 0.3], whip: [900, 160, 0.08, 0.1], stamp: [120, 40, 0.18, 0.26], tear: [1400, 700, 0.09, 0.03], deal: [900, 500, 0.04, 0.03], page: [700, 400, 0.07, 0.03], miss: [190, 100, 0.22, 0.1], tick: [1180, 920, 0.03, 0.03], chime: [784, 784, 0.25, 0.06], coin: [1568, 1568, 0.2, 0.05], win: [523, 784, 0.4, 0.08], good: [440, 659, 0.35, 0.07], low: [262, 196, 0.4, 0.07] };
  function blip(c, name) {
    var b = BLIP[name]; if (!b) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = "triangle"; o.frequency.setValueAtTime(b[0], t); o.frequency.exponentialRampToValueAtTime(b[1], t + b[2]);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(b[3], t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + b[2]);
    o.connect(g); g.connect(voices); o.start(t); o.stop(t + b[2] + 0.02);
  }

  /* ---------- the room: a quiet loop behind the picture ---------- */
  function roomTo(level, secs) {
    if (!ctx) return;
    var t = ctx.currentTime;
    room.gain.cancelScheduledValues(t); room.gain.setTargetAtTime(Math.max(0.0001, level), t, secs);
  }
  function startRoom() {
    if (!ctx || muted || !roomWant || (roomNow && roomNow.name === roomWant)) return;
    var name = roomWant;
    function go(buf) {
      if (muted || roomWant !== name || (roomNow && roomNow.name === name)) return;
      stopRoom();
      var s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
      s.buffer = buf; s.loop = true; s.loopStart = 0.1; s.loopEnd = buf.duration - 0.1;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 2.5);
      s.connect(g); g.connect(room); s.start(t, 0.1);
      roomNow = { name: name, s: s, g: g };
      roomTo(0.8, 0.6);
    }
    if (rooms[name]) return go(rooms[name]);
    get(BASE + "amb-" + name + ".mp3").then(function (b) {
      ctx.decodeAudioData(b, function (buf) {
        // trim the mp3's own padding: the file is [0.1 s tail][loop][0.1 s head]
        rooms[name] = buf; go(buf);
      }, function () {});
    }).catch(function () {});
  }
  function stopRoom() {
    if (!roomNow) return;
    var r = roomNow, t = ctx.currentTime; roomNow = null;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(0.0001, t, 0.25);
    try { r.s.stop(t + 1.4); } catch (e) {}
  }

  // Pentatonic steps, so a run of catches climbs like a tune.
  var STEPS = [0, 2, 4, 7, 9, 12];

  var SFX = {
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
      if (muted) {
        SFX.creakStop(); SFX.cutAll();
        if (ctx) { stopRoom(); }
      } else { fetchBank(); SFX.tap(); startRoom(); }
      return muted;
    },
    /* interface */
    tap: function () { play("tap", { vary: 0.08 }); },
    hover: function (pan) {
      var now = Date.now();
      if (!ctx || ctx.state !== "running" || now - lastHover < 70) return; // never wakes the audio by itself
      lastHover = now; play("hover", { pan: pan, vary: 0.14 });
    },
    paper: function () { play("page", { wet: 0.12, vary: 0.1 }); },
    flip: function (pan) { play("flip", { pan: pan, vary: 0.12 }); },
    deal: function (i, n) { play("deal", { pan: n > 1 ? (i / (n - 1) - 0.5) * 1.1 : 0, rate: 0.96 + i * 0.05, vary: 0.06, wet: 0.1 }); },
    lamp: function () { play("lamp", { wet: 0.35, vary: 0 }); },
    logo: function () { play("logo", { wet: 0.4, vary: 0 }); },
    /* the string */
    lock: function (pan) { play("pin", { pan: pan, wet: 0.12, vary: 0.06 }); },
    creakStart: function () {
      var c = ac(); if (!c) return;
      SFX.creakStop();
      var cue = window.LH_SFX_MAP && window.LH_SFX_MAP.strain;
      if (!bank || !cue) return;
      var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      s.buffer = bank; s.loop = true; s.loopStart = cue[0]; s.loopEnd = cue[0] + cue[1];
      s.playbackRate.value = 0.7; f.type = "lowpass"; f.frequency.value = 900; g.gain.value = 0.0001;
      s.connect(f); f.connect(g); g.connect(voices); s.start(c.currentTime, cue[0]);
      strain = { s: s, g: g, f: f, at: 0, last: 0 };
    },
    // Loud only while the string is actually moving: a held string is quiet, a pulled one groans higher.
    creakUpdate: function (tension) {
      if (!strain || !ctx || muted) return;
      var p = Math.max(0, Math.min(1, tension || 0)), t = ctx.currentTime;
      strain.s.playbackRate.setTargetAtTime(0.62 + p * 0.75, t, 0.05);
      strain.f.frequency.setTargetAtTime(700 + p * 3600, t, 0.05);
      strain.g.gain.cancelScheduledValues(t);
      strain.g.gain.setTargetAtTime(0.10 + p * 0.55, t, 0.03);
      strain.g.gain.setTargetAtTime(0.0001, t + 0.12, 0.12);
    },
    creakStop: function () {
      if (!strain) return;
      var n = strain; strain = null;
      try { var t = ctx.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0.0001, t, 0.015); n.s.stop(t + 0.1); } catch (e) {}
    },
    // The held breath before the snap: everything stops, the room too.
    cutAll: function () {
      SFX.creakStop();
      if (!ctx) return;
      var t = ctx.currentTime;
      live.forEach(function (v) { try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0.0001, t, 0.012); v.src.stop(t + 0.08); } catch (e) {} });
      live = [];
      room.gain.cancelScheduledValues(t);
      room.gain.setTargetAtTime(0.0001, t, 0.03);
      room.gain.setTargetAtTime(0.8, t + 1.1, 0.9);
    },
    whip: function (pan) { play("whip", { pan: pan, wet: 0.2 }); },
    snap: function (pan) { play("snap", { pan: pan ? pan * 0.4 : 0, wet: 0.45, vary: 0.03 }); },
    tear: function (pan) { play("tear", { pan: pan, wet: 0.1, vary: 0.08 }); },
    /* verdicts */
    stamp: function (ok) { play("stamp", { wet: 0.3, rate: ok === false ? 0.86 : 1 }); },
    // step: how many catches in a row (0 = the first)
    chime: function (step) {
      var s = STEPS[Math.max(0, Math.min(5, step || 0))], r = Math.pow(2, s / 12);
      play("chime", { rate: r, wet: 0.35, vary: 0 });
      if (step >= 2) play("coin", { at: 0.09, rate: Math.pow(2, (s - 4) / 24), vol: 0.75, wet: 0.25, vary: 0 });
    },
    bead: function (p) { play("bead", { rate: 0.9 + (p || 0) * 0.55, vary: 0.02, wet: 0.12 }); },
    beat: function () { play("beat", { vary: 0.02 }); },
    pluck: function () { play("pluck", { wet: 0.25, vary: 0.06 }); },
    whoosh: function () { play("whoosh", { vary: 0.06, wet: 0.1 }); },
    join: function () { play("join", { wet: 0.35, vary: 0 }); },
    coin: function () { play("coin", { wet: 0.2 }); },
    smirk: function () { play("miss", { wet: 0.2 }); },
    miss: function () { play("miss", { wet: 0.2 }); },
    sting: function () { play("sting", { vol: 0.8, wet: 0.25, vary: 0 }); },
    objection: function () { play("snap", { vol: 0.8, wet: 0.4 }); play("stamp", { at: 0.1, wet: 0.3 }); },
    /* counting */
    tick: function (p) { play("tick", { rate: 0.9 + (p || 0) * 0.7, vary: 0.04 }); },
    tock: function (hot) { play("tock", { vol: hot ? 1 : 0.6, rate: hot ? 1.06 : 1, vary: 0.02, wet: 0.15 }); },
    fanfare: function (score) {
      if (score >= 4) { play("win", { wet: 0.35, vary: 0 }); play("confetti", { at: 0.12, vol: 0.8, vary: 0 }); }
      else if (score >= 2) play("good", { wet: 0.35, vary: 0 });
      else play("low", { wet: 0.4, vary: 0 });
    },
    confetti: function () { play("confetti", {}); },
    // "wind", "cabin", "club", "study" or "" for none. Remembered until a tap allows sound.
    ambience: function (name) {
      roomWant = name || "";
      if (!ctx) return;
      if (!roomWant) stopRoom(); else startRoom();
    }
  };

  // The first tap or key wakes the mixer; the room starts with it.
  function wake() { if (muted) return; if (ac()) startRoom(); }
  ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, wake, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(function () {}); else if (!muted) ctx.resume().catch(function () {});
  });

  // After the page has settled, so sound never competes with the first picture.
  if (document.readyState === "complete") setTimeout(fetchBank, 300);
  else addEventListener("load", function () { setTimeout(fetchBank, 300); });

  SFX._debug = function () { return { state: ctx && ctx.state, bank: !!bank, live: live.length, room: roomNow && roomNow.name, muted: muted }; };
  window.LH_SFX = SFX;
})();
