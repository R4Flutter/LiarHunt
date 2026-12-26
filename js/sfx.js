/*
  LIARHUNT — Zero-asset Web Audio SFX synthesizer (js/sfx.js)
  No MP3 downloads, instant load, unlocked on first user gesture.
  Respects mute toggle saved in localStorage["liarhunt:mute"].
*/
(function () {
  "use strict";
  var KEY = "liarhunt:mute";
  var ctx = null;
  var muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) { /* private mode */ }

  function ac() {
    if (muted) return null;
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
    }
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    return ctx;
  }

  function noiseBurst(c, dur, freq, q, gainVal, start) {
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource();
    src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(freq, start);
    f.Q.value = q;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gainVal, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(start); src.stop(start + dur + 0.02);
  }

  function tone(c, type, f0, f1, dur, gainVal, start) {
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gainVal, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(c.destination);
    o.start(start); o.stop(start + dur + 0.02);
  }

  var SFX = {
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
      if (!muted) SFX.tap();
      return muted;
    },
    tap: function () {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      noiseBurst(c, 0.04, 1800, 2.2, 0.07, t);
      tone(c, "triangle", 520, 320, 0.045, 0.04, t);
    },
    paper: function () {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      noiseBurst(c, 0.14, 1200, 0.9, 0.06, t);
    },
    lock: function () {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      tone(c, "sine", 260, 390, 0.09, 0.07, t);
      tone(c, "triangle", 520, 520, 0.07, 0.04, t + 0.02);
    },
    stamp: function (ok) {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      // Heavy ink-stamp thud
      tone(c, "sine", ok ? 120 : 95, 36, 0.18, 0.24, t);
      noiseBurst(c, 0.07, ok ? 900 : 420, 1.4, 0.14, t);
      if (ok) tone(c, "triangle", 440, 660, 0.13, 0.06, t + 0.05);
    },
    objection: function () {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      // Punchy noir sting + stamp impact
      tone(c, "sine", 130, 38, 0.22, 0.24, t);
      noiseBurst(c, 0.09, 1100, 1.2, 0.12, t);
      tone(c, "sawtooth", 293.66, 293.66, 0.12, 0.05, t + 0.01);
      tone(c, "triangle", 440, 440, 0.22, 0.08, t + 0.06);
      tone(c, "triangle", 587.33, 587.33, 0.28, 0.07, t + 0.11);
    },
    miss: function () {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      tone(c, "triangle", 190, 120, 0.16, 0.11, t);
      tone(c, "triangle", 145, 92, 0.20, 0.10, t + 0.11);
    },
    fanfare: function (score) {
      var c = ac(); if (!c) return;
      var t = c.currentTime;
      var notes = score >= 5 ? [392, 493.88, 587.33, 783.99] : score >= 3 ? [330, 440, 523.25] : [261.63, 293.66];
      notes.forEach(function (hz, i) {
        tone(c, "triangle", hz, hz, 0.34, 0.065, t + i * 0.085);
      });
    }
  };

  window.LH_SFX = SFX;
})();
