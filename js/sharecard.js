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
    ctx.font = "700 28px 'Atkinson Hyperlegible', system-ui, sans-serif";
    ctx.fillText(label, 250, 78);
    if (rightText) {
      ctx.textAlign = "right";
      ctx.fillStyle = PAPER;
      ctx.font = "700 28px 'Atkinson Hyperlegible', system-ui, sans-serif";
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

      ctx.fillStyle = "#5c574d";
      ctx.font = "700 28px 'Atkinson Hyperlegible', system-ui, sans-serif";
      ctx.fillText(opts.kicker || "FIVE PICTURES. FIVE LIES. ZERO GUESSING.", 110, 608);

      ctx.fillStyle = INK;
      ctx.font = "900 176px 'Big Shoulders Display', Impact, sans-serif";
      ctx.fillText((opts.score != null ? opts.score : 0) + "/5", 104, 780);

      drawStamp(ctx, (opts.rank || "CASE CLOSED").toUpperCase(), W - 290, 725, -0.1, opts.score >= 4 ? GREEN : RED);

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
        ctx.font = "700 32px 'Atkinson Hyperlegible', system-ui, sans-serif";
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
        ctx.font = "700 25px 'Atkinson Hyperlegible', system-ui, sans-serif";
        wrapText(ctx, "“" + s.says + "”", x + 20, topY + 298, cw - 40, 32, 3);
      });

      // Footer
      ctx.fillStyle = "#b8c0d9";
      ctx.textAlign = "center";
      ctx.font = "700 28px 'Atkinson Hyperlegible', system-ui, sans-serif";
      ctx.fillText("Spot the lie and tap the proof in the picture", W / 2, 1252);
      ctx.fillStyle = PAPER;
      ctx.font = "900 44px 'Big Shoulders Display', Impact, sans-serif";
      ctx.fillText("LIARHUNT.COM", W / 2, 1308);
      ctx.textAlign = "left";

      return shareOrDownload(c, opts.filename || "liarhunt-quiz.png", opts.caption);
    });
  }

  window.LH_SHARECARD = {
    exportScoreCard: exportScoreCard,
    exportQuizCard: exportQuizCard
  };
})();
