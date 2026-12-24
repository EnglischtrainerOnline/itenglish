/* TextGen: builds gap-fill items and multiple-choice questions from an uploaded text, fully in the browser.
   Used by the Test-Generator and the Arbeitsblatt-Generator ("Mein Text").
   API: TextGen.makeGaps(text, n, seed) -> [{sent, text(with @@), ans}]
        TextGen.makeMC(text, n, seed, label) -> [{q, o[4], a, e, topic, tx:true}] */
(function (root) {
"use strict";
var STOP = {};
("a about above after again against all also although always am an and any are as at be because been before being below between both but by can cannot could did do does doing down during each either else few for from further had has have having he her here hers him his how however if in into is it its itself just may might more most must my no nor not of off on once only or other our out over own same shall she should so some such than that the their them then there these they this those through to too under until up us very was we were what when where which while who whom why will with within without would you your often usually called every several another various different three two four five used use uses using many much make makes made well like etc " +
 "der die das und oder ein eine einer eines einem einen ist sind wird werden wurde wurden nicht mit von für auf dem den des im zu zum zur auch als bei nach aus über unter wie wenn dass sich können kann es sie er wir ihr man noch nur sehr mehr aber durch um an am").split(" ").forEach(function (w) { if (w) STOP[w] = 1; });

function rng(seed) { var a = (seed >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuf(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function strip(w) { return w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""); }
function isWord(w, min) { return /^\p{L}[\p{L}\-]*$/u.test(w) && w.length >= (min || 5) && w.length <= 16 && !STOP[w.toLowerCase()]; }

function sentences(text) {
  var out = [], seen = {};
  String(text || "").replace(/\r/g, "").replace(/([^.!?:;\n])[ \t]*\n(?=[\p{Ll}(])/gu, "$1 ").split(/\n+/).forEach(function (line) {
    line = line.replace(/\s+/g, " ").trim();
    var m = line.match(/.+?[.!?](?=\s|$)/g) || [];
    m.forEach(function (s) {
      s = s.trim();
      var ws = s.split(" ");
      if (ws.length < 6 || ws.length > 32 || s.length > 280) return;
      if (!/^[\p{Lu}\p{N}"“(]/u.test(s)) return;
      if (/https?:|www\.|@|\b(e\.g|i\.e|vs|etc|fig|approx)\./i.test(s)) return;
      if ((s.match(/\d/g) || []).length > s.length * 0.08) return;
      var k = s.toLowerCase(); if (seen[k]) return; seen[k] = 1;
      out.push(s);
    });
  });
  return out;
}
function freqMap(text) {
  var f = {};
  String(text || "").split(/\s+/).forEach(function (t) { t = strip(t); if (isWord(t)) { var k = t.toLowerCase(); f[k] = (f[k] || 0) + 1; } });
  return f;
}
function blankIn(s, f, used, r, min) {
  var ws = s.split(" "), best = -1, bs = -1, low = ws.map(function (w) { return strip(w).toLowerCase(); });
  ws.forEach(function (w, i) {
    if (i === 0) return;
    var c = strip(w); if (!isWord(c, min)) return;
    var k = c.toLowerCase(); if (used[k] || used['~' + k.slice(0, 5)]) return;
    if (low.filter(function (x) { return x === k; }).length !== 1) return;
    var sc = Math.min(f[k] || 1, 5) * 3 + c.length / 4 + r() * 0.5;
    if (sc > bs) { bs = sc; best = i; }
  });
  if (best < 0) return null;
  var ans = strip(ws[best]); ws[best] = ws[best].replace(ans, "@@");
  return { sent: s, text: ws.join(" "), ans: ans };
}
function looseLines(text, strictKeys) {
  var out = [], seen = {};
  String(text || "").replace(/\r/g, "").replace(/([^.!?:;\n])[ \t]*\n(?=[\p{Ll}(])/gu, "$1 ").split(/\n+/).forEach(function (line) {
    line.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/).forEach(function (s) {
      s = s.replace(/^\s*(\(?\d{1,3}[.)]|[-•*–▪●○])\s+/, "").trim();
      var ws = s.split(" ");
      if (ws.length < 4 || ws.length > 35 || s.length > 300) return;
      if (/https?:|www\.|@|_{2,}|\.{3,}|…|\s=\s|\t/.test(s)) return;
      if ((s.match(/\d/g) || []).length > s.length * 0.15) return;
      if (ws.filter(function (w) { return w.length > 1 && w === w.toUpperCase() && /\p{L}/u.test(w); }).length > ws.length / 2) return;
      if (!/^[\p{L}\p{N}"“(]/u.test(s)) return;
      var k = s.toLowerCase(); if (seen[k] || strictKeys[k]) return; seen[k] = 1; out.push(s);
    });
  });
  return out;
}
var AC = { t: null };
function an(text) {
  if (AC.t === text) return AC;
  var ss = sentences(text), forms = {}, sk = {};
  ss.forEach(function (s) { sk[s.toLowerCase()] = 1; });
  var lo = looseLines(text, sk);
  ss.concat(lo).forEach(function (s) { s.split(" ").forEach(function (w, i) { var c = strip(w); if (i > 0 && isWord(c, 4)) { var k = c.toLowerCase(); if (!forms[k]) forms[k] = c; } }); });
  AC = { t: text, s: ss, l: lo, f: freqMap(text), forms: forms, keys: Object.keys(forms) };
  return AC;
}
function makeGaps(text, n, seed) {
  var A = an(text), r = rng(seed), f = A.f, used = {}, out = [];
  shuf(A.s, r).forEach(function (s) {
    if (out.length >= n) return;
    var g = blankIn(s, f, used, r); if (!g) return;
    used[g.ans.toLowerCase()] = 1; used['~' + g.ans.toLowerCase().slice(0, 5)] = 1; out.push(g);
  });
  if (out.length < n) {
    var have = {}, cnt = {}; out.forEach(function (g) { have[g.sent] = 1; cnt[g.ans.toLowerCase()] = 1; });
    shuf(A.s, r).forEach(function (s) {
      if (out.length >= n || have[s]) return;
      var g = blankIn(s, f, {}, r); if (!g) return;
      var k = g.ans.toLowerCase(); if ((cnt[k] || 0) >= 3) return;
      cnt[k] = (cnt[k] || 0) + 1; have[s] = 1; out.push(g);
    });
  }
  if (out.length < n) {
    var u2 = {}, c2 = {};
    shuf(A.l, r).forEach(function (s) {
      if (out.length >= n) return;
      var g = blankIn(s, f, u2, r, 4); if (!g) return;
      u2[g.ans.toLowerCase()] = 1; u2['~' + g.ans.toLowerCase().slice(0, 4)] = 1; g.loose = true; out.push(g);
    });
    if (out.length < n) shuf(A.l, r).forEach(function (s) {
      if (out.length >= n) return;
      var g = blankIn(s, f, {}, r, 4); if (!g) return;
      var k = g.ans.toLowerCase(); if ((c2[k] || 0) >= 3) return;
      c2[k] = (c2[k] || 0) + 1; g.loose = true; if (out.some(function (o) { return o.sent === s; })) return; out.push(g);
    });
  }
  return out;
}
function cls(w) {
  w = w.toLowerCase();
  if (/ing$/.test(w)) return "ing"; if (/ed$/.test(w)) return "ed"; if (/(tion|sion|ment|ness|ity)$/.test(w)) return "n";
  if (/ly$/.test(w)) return "ly"; if (/[^s]s$/.test(w)) return "pl"; return "b";
}
function makeMC(text, n, seed, label) {
  var A = an(text), r = rng(seed), gaps = shuf(makeGaps(text, Math.max(500, n * 5), seed), r), forms = A.forms;
  var keys = A.keys, qs = [], left = [];
  function tryGap(g, relax) {
    var ak = g.ans.toLowerCase(), cap = /^\p{Lu}/u.test(g.ans), sl = g.sent.toLowerCase(), mx = relax ? 8 : 4;
    function ok(k) {
      if (k === ak || sl.indexOf(k) >= 0 || k.slice(0, 4) === ak.slice(0, 4)) return false;
      if (!relax && (/^\p{Lu}/u.test(forms[k])) !== cap) return false;
      return Math.abs(k.length - ak.length) <= mx;
    }
    var pool = keys.filter(ok), same = pool.filter(function (k) { return cls(k) === cls(ak); });
    var pick = shuf(same, r).slice(0, 3);
    if (pick.length < 3) pick = pick.concat(shuf(pool.filter(function (k) { return pick.indexOf(k) < 0; }), r)).slice(0, 3);
    if (pick.length < 3) return false;
    var opts = shuf([g.ans].concat(pick.map(function (k) { return forms[k]; })), r);
    qs.push({ q: "Ergänze die Lücke:\n" + g.text.replace("@@", "_______"), o: opts, a: opts.indexOf(g.ans), e: "Aus deinem Text: " + g.sent, topic: "Mein Text" + (label ? " \u00b7 " + label : ""), tx: true, rx: !!g.loose });
    return true;
  }
  gaps.forEach(function (g) { if (qs.length >= n) return; if (!tryGap(g, false)) left.push(g); });
  left.forEach(function (g) { if (qs.length >= n) return; tryGap(g, true); });
  return qs;
}
var out = { makeGaps: makeGaps, makeMC: makeMC, sentences: sentences };
if (typeof module !== "undefined" && module.exports) module.exports = out; else root.TextGen = out;
})(typeof window !== "undefined" ? window : this);
