/* LiarHunt counter API (D-019): liarhunt.com/api/*, a Cloudflare Worker (worker/index.js).
   Everything here is optional: if the API is down, slow or blocked, callers get null and simply hide the numbers.
   One random id per browser (no account, nothing personal) lets the server count each player once per puzzle.
   Test sessions (?dev=1&date= on this computer) never send anything, so fake dates can't pollute the counts. */
(function () {
  "use strict";
  var LOCAL = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$|\.(localhost|test)$/.test(location.hostname);
  var q = new URLSearchParams(location.search);
  var DEV = LOCAL && q.get("dev") === "1" && /^\d{4}-\d{2}-\d{2}$/.test(q.get("date") || "");
  var ID_KEY = "liarhunt:id";

  function id() {
    var v = null;
    try { v = localStorage.getItem(ID_KEY); } catch (e) { /* private mode */ }
    if (!v || !/^[a-z0-9]{12,32}$/.test(v)) {
      v = "";
      var a = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(a);
      for (var i = 0; i < a.length; i++) v += (a[i] % 36).toString(36);
      v = "p" + v + Date.now().toString(36).slice(-6);
      try { localStorage.setItem(ID_KEY, v); } catch (e) { /* lasts this visit */ }
    }
    return v;
  }

  function call(method, path, body) {
    if (DEV || location.protocol === "file:" || !window.fetch) return Promise.resolve(null);
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 5000) : 0;
    var opt = { method: method, headers: { "Content-Type": "application/json" }, credentials: "omit" };
    if (ctl) opt.signal = ctl.signal;
    if (body) opt.body = JSON.stringify(body);
    return fetch("/api/" + path, opt)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (j) { clearTimeout(timer); return j; });
  }

  window.LH_API = {
    id: id,
    dev: DEV,
    get: function (path) { return call("GET", path); },
    post: function (path, body) { return call("POST", path, Object.assign({ id: id() }, body || {})); },
    // Numbers are only shown once this many detectives have played, so one early player never reads "100%".
    MIN: 20
  };
})();
