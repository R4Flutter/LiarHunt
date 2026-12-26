/*
  LIARHUNT — five pins on a string (js/thread.js)
  The day's score as a picture: a red pin = liar caught and proved, a gold pin = right liar but no proof, an empty hole = got
  away. The string is tight between two catches, loose next to a gold pin, and hangs cut where one got away.
  Used in the top bar, on the result card, on the leaderboard and (drawn on canvas) on the picture people share.
    LH_THREAD.svg("fgyrr", now)       now = the round being played, or -1
    LH_THREAD.draw(ctx, x, y, width, "fgyrr")
  Pins sit at the middle of five equal columns, so it lines up with any five-column row under it.
*/
(function () {
  "use strict";
  var X = [23, 69, 115, 161, 207], Y = 15;
  function held(c) { return c === "f" || c === "g" || c === "y"; }
  // every piece of string: [from x, bend x, bend y, to x, to y]
  function links(g) {
    var out = [];
    for (var i = 0; i < 4; i++) {
      var a = g.charAt(i), b = g.charAt(i + 1); if (!a || !b) continue;
      if (held(a) && held(b)) { var s = a === "y" || b === "y" ? 17 : 0; out.push([X[i], (X[i] + X[i + 1]) / 2, Y + s, X[i + 1], Y]); }
      else if (held(a)) out.push([X[i], X[i] + 15, Y + 4, X[i] + 17, Y + 21]);
      else if (held(b)) out.push([X[i + 1], X[i + 1] - 15, Y + 4, X[i + 1] - 17, Y + 21]);
    }
    return out;
  }
  function svg(grid, now) {
    grid = grid || ""; var ok = (grid.match(/[fg]/g) || []).length, s = "";
    links(grid).forEach(function (l, i) {
      var d = "M" + l[0] + " " + Y + "Q" + l[1] + " " + l[2] + " " + l[3] + " " + l[4];
      s += '<path class="th-s" d="' + d + '"/><path class="th-l" pathLength="1" style="--i:' + i + '" d="' + d + '"/>';
    });
    for (var i = 0; i < 5; i++) {
      var c = grid.charAt(i), x = X[i];
      if (held(c)) { var y = c === "y"; s += '<g class="th-p" style="--i:' + i + '"><ellipse cx="' + (x + 3) + '" cy="' + (Y + 5) + '" rx="8" ry="6" fill="#000" opacity=".28"/><circle cx="' + x + '" cy="' + Y + '" r="9" fill="' + (y ? "#8a5a06" : "#7c0f14") + '"/><circle cx="' + (x - 0.4) + '" cy="' + (Y - 0.7) + '" r="7.9" fill="' + (y ? "#e9ab2c" : "#d92b2f") + '"/><circle cx="' + (x - 2.6) + '" cy="' + (Y - 3) + '" r="2.7" fill="' + (y ? "#fff0b8" : "#ff9d92") + '"/></g>'; }
      else if (c === "r") s += '<g class="th-o"><circle cx="' + x + '" cy="' + Y + '" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.6 2.8"/><circle cx="' + x + '" cy="' + Y + '" r="1.9" fill="currentColor"/></g>';
      else if (i === now) s += '<circle class="th-n" cx="' + x + '" cy="' + Y + '" r="7.5"/>';
      else s += '<circle class="th-w" cx="' + x + '" cy="' + Y + '" r="3.2"/>';
    }
    return '<svg class="thread" viewBox="0 0 230 40" role="img" aria-label="' + (grid ? ok + " of " + grid.length + " liars caught" : "No liars caught yet") + '">' + s + "</svg>";
  }
  function draw(x, left, top, width, grid) {
    var k = width / 230;
    x.save(); x.translate(left, top); x.scale(k, k); x.lineCap = "round";
    function line(l, dy, w, col) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(l[0] + dy * 0.6, Y + dy); x.quadraticCurveTo(l[1] + dy * 0.6, l[2] + dy, l[3] + dy * 0.6, l[4] + dy); x.stroke(); }
    var L = links(grid);
    L.forEach(function (l) { line(l, 3.5, 3.2, "rgba(0,0,0,.25)"); }); L.forEach(function (l) { line(l, 0, 3.6, "#7c0f14"); line(l, 0, 2.6, "#d92b2f"); });
    function dot(cx, cy, r, f) { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
    for (var i = 0; i < 5; i++) {
      var c = grid.charAt(i), px = X[i];
      if (held(c)) { var y = c === "y"; dot(px + 2.5, Y + 4.5, 8.5, "rgba(0,0,0,.28)"); dot(px, Y, 9, y ? "#8a5a06" : "#7c0f14"); dot(px - 0.4, Y - 0.7, 7.9, y ? "#e9ab2c" : "#d92b2f"); dot(px - 2.6, Y - 3, 2.7, y ? "#fff0b8" : "#ff9d92"); }
      else { x.strokeStyle = "rgba(16,19,28,.6)"; x.lineWidth = 1.6; x.setLineDash([2.2, 3.6]); x.beginPath(); x.arc(px, Y, 6.5, 0, 7); x.stroke(); x.setLineDash([]); dot(px, Y, 1.9, "rgba(16,19,28,.6)"); }
    }
    x.restore();
  }
  window.LH_THREAD = { svg: svg, draw: draw };
})();
