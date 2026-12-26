/*
  LIARHUNT — Client-side <canvas> PNG share-card exporter (js/sharecard.js)
  Zero server cost. Produces:
    1) exportScoreCard(opts)  → 1080×1350 noir result card for Stories / X / WhatsApp
    2) exportQuizCard(opts)   → 1080×1350 puzzle card (scene + 3 real suspect faces + question)
       ready to post as a Reddit image, Instagram Story, or Short thumbnail!
*/
(function () {
  "use strict";

  var BG = "#151a2e";
  var PAPER = "#f4efe2";
  var INK = "#141414";
  var RED = "#c92a2a";
  var GREEN = "#2b8a3e";
  var YELLOW = "#d99400";
  var FAST = "#0f9f8f";

  function loadImg(src) {
    return new Promise(function (ok, no) {
      var im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = function () { ok(im); };
      im.onerror = no;
      im.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function coverDraw(ctx, im, x, y, w, h) {
    var ir = im.width / im.height, br = w / h;
    var sx = 0, sy = 0, sw = im.width, sh = im.height;
    if (ir > br) { sw = im.height * br; sx = (im.width - sw) / 2; }
    else { sh = im.width / br; sy = (im.height - sh) / 2; }
    ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h);
  }

  function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
    var words = String(text || "").split(/\s+/), line = "", lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = words[i];
        if (maxLines && lines.length >= maxLines - 1) {
          line = words.slice(i).join(" ");
          break;
        }
      } else line = test;
    }
    if (line) lines.push(line);
    lines.forEach(function (l, idx) { ctx.fillText(l, x, y + idx * lh); });
    return lines.length * lh;
  }

  function shareOrDownload(canvas, filename, caption) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        if (!blob) return resolve("fail");
        var file = null;
        try { file = new File([blob], filename, { type: "image/png" }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia("(pointer: coarse)").matches) {
          navigator.share({ files: [file], text: caption || "" })
            .then(function () { resolve("shared"); })
            .catch(function () { downloadBlob(blob, filename); resolve("downloaded"); });
          return;
        }
        downloadBlob(blob, filename);
        resolve("downloaded");
      }, "image/png");
    });
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  function drawHeader(ctx, w, label, rightText) {
    ctx.fillStyle = RED;
    ctx.fillRect(0, 0, w, 12);
    ctx.fillStyle = PAPER;
    ctx.font = "900 44px 'Big Shoulders Display', Impact, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("LIARHUNT", 64, 82);
    ctx.fillStyle = "#b8c0d9";
    ctx.font = "700 28px 'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
    ctx.fillText(label, 250, 78);
    if (rightText) {
      ctx.textAlign = "right";
      ctx.fillStyle = PAPER;
      ctx.font = "700 28px 'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
      ctx.fillText(rightText, w - 64, 78);
    }
    ctx.textAlign = "left";
  }

  function drawStamp(ctx, text, cx, cy, angle, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.font = "900 54px 'Big Shoulders Display', Impact, sans-serif";
    var tw = ctx.measureText(text).width + 64;
    ctx.strokeStyle = color || RED;
    ctx.lineWidth = 8;
    roundRect(ctx, -tw / 2, -46, tw, 84, 8);
    ctx.stroke();
    ctx.fillStyle = color || RED;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, -2);
    ctx.restore();
  }

  /* ---------- The Snap: the same card the player just earned (1080 x 1350) ---------- */
  var METAL = {
    gold: ["#fff6d6", "#efcf74", "#a3700f", "#fdeebd", "#7a4c08"], silver: ["#ffffff", "#cfd7e3", "#6f7a8c", "#f4f7fb", "#525c6e"],
    bronze: ["#fff3e6", "#e2b88f", "#7c431a", "#fbe6d1", "#653310"], iron: ["#fffbf2", "#f0e7d3", "#5b6272", "#fffaf0", "#2f3440"]
  };
  function drawMedal(ctx, x, y, r, m) {
    ctx.save(); ctx.translate(x, y);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 18;
    ctx.fillStyle = m[2]; ctx.beginPath(); ctx.arc(0, 8, r, 0, 7); ctx.fill(); ctx.shadowColor = "transparent";
    var g = ctx.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.15); g.addColorStop(0, m[0]); g.addColorStop(0.5, m[1]); g.addColorStop(1, m[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = m[4]; ctx.lineCap = "round";
    ctx.lineWidth = 5; ctx.setLineDash([2, 13]); ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.13, r * 0.36, 0, 7); ctx.stroke();
    ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.moveTo(r * 0.16, r * 0.15); ctx.lineTo(r * 0.45, r * 0.46); ctx.stroke();
    ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(-r * 0.29, -r * 0.13); ctx.quadraticCurveTo(-r * 0.1, -r * 0.33, r * 0.09, -r * 0.13); ctx.quadraticCurveTo(-r * 0.1, r * 0.07, -r * 0.29, -r * 0.13); ctx.stroke();
    ctx.fillStyle = m[4]; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.13, r * 0.065, 0, 7); ctx.fill();
    ctx.restore();
  }
  // The rank plate, the same one the page shows (.pl in css/picdaily.css): rim light, rim, rim dark, enamel top, enamel foot, letters, letter edge.
  var PLATE = {
    gold: ["#fff3c4", "#e3ab2c", "#7a4c08", "#ffe08a", "#dfa22a", "#4f2f02", "rgba(255,246,208,.8)"], silver: ["#ffffff", "#aab4c4", "#525c6e", "#f1f4f9", "#b4bdcb", "#252c3a", "rgba(255,255,255,.85)"],
    bronze: ["#ffe0c2", "#c47c44", "#653310", "#efb483", "#bf7640", "#3f1c04", "rgba(255,226,200,.7)"], iron: ["#e4e7ed", "#858b98", "#2f3440", "#4d5464", "#2a2f3c", "#f3f5f9", "#000"]
  };
  function drawPlate(x, text, right, cy, p, font) {
    x.save(); x.font = "900 54px " + font;
    if ("letterSpacing" in x) x.letterSpacing = "3px";
    var w = x.measureText(text).width + 74, h = 84;
    function shape(d, r) { // a rectangle with a scoop out of each corner
      var a = -w / 2 + d, b = -h / 2 + d, c = w / 2 - d, e = h / 2 - d, q = Math.PI / 2;
      x.beginPath(); x.arc(a, b, r, q, 0, true); x.arc(c, b, r, 2 * q, q, true); x.arc(c, e, r, 3 * q, 2 * q, true); x.arc(a, e, r, 0, 3 * q, true); x.closePath();
    }
    x.translate(right - w / 2, cy); x.rotate(-0.07);
    x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 22; x.shadowOffsetY = 14; x.fillStyle = "#10131c"; x.translate(0, 3); shape(0, 13); x.fill(); x.restore();
    var g = x.createLinearGradient(-w * 0.2, -h / 2, w * 0.2, h / 2); g.addColorStop(0, p[0]); g.addColorStop(0.34, p[1]); g.addColorStop(0.58, p[2]); g.addColorStop(0.76, p[1]); g.addColorStop(1, p[0]);
    x.fillStyle = g; shape(0, 13); x.fill();
    g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, p[3]); g.addColorStop(1, p[4]); x.fillStyle = g; shape(7, 12); x.fill();
    [-1, 1].forEach(function (s) { x.fillStyle = p[2]; x.beginPath(); x.arc(s * (w / 2 - 22), 0, 5, 0, 7); x.fill(); x.fillStyle = p[0]; x.beginPath(); x.arc(s * (w / 2 - 22), -1, 2.8, 0, 7); x.fill(); });
    x.textAlign = "center"; x.fillStyle = p[6]; x.fillText(text, 1.5, 22); x.fillStyle = p[5]; x.fillText(text, 1.5, 19);
    x.restore();
  }
  function snapCard(o) {
    var W = 1080, H = 1350, c = document.createElement("canvas"), x = c.getContext("2d"), m = METAL[o.tier] || METAL.iron;
    var D = "'Big Shoulders Display', Impact, sans-serif", B = "'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
    c.width = W; c.height = H;
    var none = function () { return null; };
    return Promise.all([loadImg(o.scene).catch(none), o.face ? loadImg(o.face.img).catch(none) : null, document.fonts ? Promise.all([document.fonts.load("900 100px 'Big Shoulders Display'"), document.fonts.load("700 32px 'Instrument Sans'")]).catch(none) : null, loadImg("assets/story/whiteout/logo.webp").catch(none)]).then(function (got) {
      var g = x.createRadialGradient(W / 2, 520, 80, W / 2, 620, 980); g.addColorStop(0, "#2b3354"); g.addColorStop(1, "#070a13"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.save(); x.translate(W / 2, 600); x.fillStyle = m[1]; x.globalAlpha = 0.10;
      for (var i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.beginPath(); x.moveTo(0, 0); x.lineTo(1400, -92); x.lineTo(1400, 92); x.fill(); } x.restore();

      x.save(); x.translate(W / 2, 588); x.rotate(-0.026); x.translate(-W / 2, -588);
      var L = 100, T = 62, w = 880, h = 1052;
      x.save(); x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = 70; x.shadowOffsetY = 40; x.fillStyle = "#8f8570"; roundRect(x, L, T + 12, w, h, 20); x.fill(); x.restore();
      g = x.createLinearGradient(L, T, L + w * 0.7, T + h); g.addColorStop(0, m[0]); g.addColorStop(0.55, m[1]); g.addColorStop(1, m[3]);
      x.fillStyle = g; roundRect(x, L, T, w, h, 20); x.fill(); x.strokeStyle = "#10131c"; x.lineWidth = 7; x.stroke();
      x.save(); x.beginPath(); x.rect(L + 26, T + 26, w - 52, 470); x.clip(); if (got[0]) coverDraw(x, got[0], L + 26, T + 26, w - 52, 470);
      g = x.createLinearGradient(0, T + 250, 0, T + 496); g.addColorStop(0, "rgba(7,10,19,0)"); g.addColorStop(1, "rgba(7,10,19,.9)"); x.fillStyle = g; x.fillRect(L + 26, T + 26, w - 52, 470);
      if (got[1]) x.drawImage(got[1], L + 30, T + 86, 410, 410); // the liar who got away with it
      x.restore(); x.strokeStyle = "#10131c"; x.lineWidth = 6; x.strokeRect(L + 26, T + 26, w - 52, 470);
      x.fillStyle = "#fff"; x.textAlign = "right"; x.shadowColor = "rgba(0,0,0,.8)"; x.shadowBlur = 18; if (got[3]) x.drawImage(got[3], L + w - 52 - 330, T + 48, 330, 330 * got[3].height / got[3].width); x.font = "700 32px " + B; x.fillText((o.title || "") + ", " + (o.dayLabel || ""), L + w - 52, T + 262); x.shadowColor = "transparent"; x.shadowBlur = 0; x.textAlign = "left";
      if (got[1]) { x.font = "900 66px " + D; x.lineWidth = 12; x.lineJoin = "round"; x.strokeStyle = "#10131c"; var ft = o.face.name + " fooled me."; x.strokeText(ft, L + 56, T + 466); x.fillText(ft, L + 56, T + 466); }

      x.fillStyle = "#10131c"; x.font = "900 236px " + D; x.fillText(Number(o.score || 0).toLocaleString("en-US"), L + 38, T + 718);
      var past = o.score >= 1000 ? x.measureText(Math.floor(o.score / 1000) + ",").width + 6 : 10; // clear of the comma's tail
      x.font = "700 36px " + B; x.fillStyle = "#4b4335"; x.fillText("of 5,000", L + 38 + past, T + 768);
      drawMedal(x, L + w - 168, T + 560, 132, m);
      drawPlate(x, String(o.rank || ""), L + w - 30, T + 748, PLATE[o.tier] || PLATE.iron, D);
      window.LH_THREAD.draw(x, L + 24, T + 800, w - 48, String(o.grid || ""));
      x.fillStyle = "#10131c"; x.font = "900 54px " + D; x.fillText(o.time + "   " + o.correct + "/5 proved" + (o.streak > 1 ? "   " + o.streak + "-day streak" : ""), L + 40, T + 1010);
      x.restore();
      x.textAlign = "center"; x.fillStyle = "#f6f1e4"; x.font = "900 96px " + D; x.fillText("Beat me at liarhunt.com", W / 2, 1268);
      return c;
    });
  }
  // The card as a JPEG file (about 250 KB): small enough to send, sharp enough to read.
  function snapFile(o) {
    return snapCard(o).then(function (c) {
      return new Promise(function (ok) { c.toBlob(function (b) { ok(b ? new File([b], o.filename || "liarhunt.jpg", { type: "image/jpeg" }) : null); }, "image/jpeg", 0.9); });
    });
  }
  function toPng(file) {
    return loadImg(URL.createObjectURL(file)).then(function (im) {
      var c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); URL.revokeObjectURL(im.src);
      return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
    });
  }

  function exportScoreCard(opts) {
    var W = 1080, H = 1350;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    drawHeader(ctx, W, opts.tag || "PICTURE DAILY 5", opts.dayLabel || "");

    var heroP = opts.scene ? loadImg(opts.scene).catch(function () { return null; }) : Promise.resolve(null);
    return heroP.then(function (im) {
      // Top framed scene strip
      ctx.save();
      roundRect(ctx, 64, 124, W - 128, 390, 18);
      ctx.clip();
      if (im) {
        coverDraw(ctx, im, 64, 124, W - 128, 390);
        var grad = ctx.createLinearGradient(0, 320, 0, 514);
        grad.addColorStop(0, "rgba(21,26,46,0)");
        grad.addColorStop(1, "rgba(21,26,46,0.9)");
        ctx.fillStyle = grad;
        ctx.fillRect(64, 124, W - 128, 390);
      } else {
        ctx.fillStyle = "#222944";
        ctx.fillRect(64, 124, W - 128, 390);
      }
      ctx.restore();

      // Paper verdict panel
      ctx.fillStyle = PAPER;
      roundRect(ctx, 64, 540, W - 128, 650, 22);
      ctx.fill();

      var isBig = opts.maxScore === 5000;
      ctx.fillStyle = "#5c574d";
      ctx.font = "700 28px 'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
      ctx.fillText(opts.kicker || (isBig ? "ONE PICTURE. FIVE LIES. PULL THE STRING." : "FIVE PICTURES. FIVE LIES. ZERO GUESSING."), 110, 608);

      ctx.fillStyle = INK;
      var scText = isBig ? Number(opts.score || 0).toLocaleString("en-US") : (opts.score != null ? opts.score : 0) + "/5";
      ctx.font = "900 " + (isBig ? "148px" : "176px") + " 'Big Shoulders Display', Impact, sans-serif";
      ctx.fillText(scText, 104, 772);
      if (isBig) {
        var sw = ctx.measureText(scText).width;
        ctx.fillStyle = "#5c574d";
        ctx.font = "900 46px 'Big Shoulders Display', Impact, sans-serif";
        ctx.fillText("/ 5,000", 122 + sw, 772);
      }

      var isGood = isBig ? opts.score >= 3800 : opts.score >= 4;
      drawStamp(ctx, (opts.rank || "CASE CLOSED").toUpperCase(), W - 260, 720, -0.1, isGood ? GREEN : RED);

      // Grid tiles (f = fast teal, g = green, y = yellow, r = red)
      var grid = String(opts.grid || "").split("");
      var tw = 152, gap = 22, sx = 110, sy = 835;
      grid.forEach(function (ch, idx) {
        var col = ch === "f" ? FAST : ch === "g" ? GREEN : ch === "y" ? YELLOW : RED;
        ctx.fillStyle = col;
        roundRect(ctx, sx + idx * (tw + gap), sy, tw, 124, 16);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 58px 'Big Shoulders Display', Impact, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ch === "f" ? "⚡" : ch === "g" ? "✓" : ch === "y" ? "!" : "✕", sx + idx * (tw + gap) + tw / 2, sy + 64);
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      // Stats row
      ctx.fillStyle = INK;
      ctx.font = "900 52px 'Big Shoulders Display', Impact, sans-serif";
      ctx.fillText("TIME  " + (opts.time || "0:00"), 110, 1046);
      if (opts.streak >= 2) {
        ctx.textAlign = "right";
        ctx.fillStyle = RED;
        ctx.fillText("STREAK  " + opts.streak + " DAYS", W - 110, 1046);
        ctx.textAlign = "left";
      }

      if (opts.trapLine) {
        ctx.fillStyle = "#3c3831";
        ctx.font = "700 32px 'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
        wrapText(ctx, opts.trapLine, 110, 1112, W - 220, 42, 2);
      }

      // Footer CTA
      ctx.fillStyle = PAPER;
      ctx.textAlign = "center";
      ctx.font = "900 46px 'Big Shoulders Display', Impact, sans-serif";
      ctx.fillText("CAN YOU BEAT ME?  ·  LIARHUNT.COM", W / 2, 1272);
      ctx.textAlign = "left";

      return shareOrDownload(c, opts.filename || "liarhunt-score.png", opts.caption);
    });
  }

  function exportQuizCard(opts) {
    // 1080×1350 puzzle image (Reddit / Instagram / X / Shorts thumbnail)
    var W = 1080, H = 1350;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    drawHeader(ctx, W, opts.tag || "DAILY 5", opts.caseLabel || "");

    var srcs = [opts.scene].concat((opts.suspects || []).map(function (s) { return s.img; }));
    return Promise.all(srcs.map(function (s) { return loadImg(s).catch(function () { return null; }); })).then(function (imgs) {
      var sceneImg = imgs[0];
      // Big bold headline
      ctx.fillStyle = PAPER;
      ctx.font = "900 84px 'Big Shoulders Display', Impact, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ONE IS LYING. PROVE IT.", W / 2, 188);
      ctx.textAlign = "left";

      // Scene frame
      ctx.save();
      roundRect(ctx, 56, 224, W - 112, 540, 20);
      ctx.clip();
      if (sceneImg) coverDraw(ctx, sceneImg, 56, 224, W - 112, 540);
      else { ctx.fillStyle = "#222944"; ctx.fillRect(56, 224, W - 112, 540); }
      ctx.restore();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = 4;
      roundRect(ctx, 56, 224, W - 112, 540, 20);
      ctx.stroke();

      // 3 suspect cards
      var list = opts.suspects || [];
      var cw = 304, gap = 28, startX = 56, topY = 804, ch = 398;
      list.slice(0, 3).forEach(function (s, i) {
        var x = startX + i * (cw + gap);
        ctx.fillStyle = PAPER;
        roundRect(ctx, x, topY, cw, ch, 18);
        ctx.fill();

        var face = imgs[i + 1];
        ctx.save();
        roundRect(ctx, x + 16, topY + 16, cw - 32, 200, 12);
        ctx.clip();
        ctx.fillStyle = "#e6dfd0";
        ctx.fillRect(x + 16, topY + 16, cw - 32, 200);
        if (face) coverDraw(ctx, face, x + 16, topY + 16, cw - 32, 200);
        ctx.restore();

        // Number badge
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(x + 42, topY + 42, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "900 32px 'Big Shoulders Display', Impact, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(i + 1), x + 42, topY + 52);
        ctx.textAlign = "left";

        ctx.fillStyle = INK;
        ctx.font = "900 34px 'Big Shoulders Display', Impact, sans-serif";
        ctx.fillText(String(s.name || "").split(" ")[0].toUpperCase(), x + 20, topY + 258);

        ctx.fillStyle = "#2d2a26";
        ctx.font = "700 25px 'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
        wrapText(ctx, "“" + s.says + "”", x + 20, topY + 298, cw - 40, 32, 3);
      });

      // Footer
      ctx.fillStyle = "#b8c0d9";
      ctx.textAlign = "center";
      ctx.font = "700 28px 'Instrument Sans', 'Atkinson Hyperlegible', system-ui, sans-serif";
      ctx.fillText("Spot the lie and tap the proof in the picture", W / 2, 1252);
      ctx.fillStyle = PAPER;
      ctx.font = "900 44px 'Big Shoulders Display', Impact, sans-serif";
      ctx.fillText("LIARHUNT.COM", W / 2, 1308);
      ctx.textAlign = "left";

      return shareOrDownload(c, opts.filename || "liarhunt-quiz.png", opts.caption);
    });
  }

  window.LH_SHARECARD = {
    snapFile: snapFile,
    toPng: toPng,
    exportScoreCard: exportScoreCard,
    exportQuizCard: exportQuizCard
  };
})();
