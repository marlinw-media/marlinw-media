/* OS lernen — App: Router, Fortschritt, Podcast-Player, Lerntext, Quiz, Gamification */
(function () {
  'use strict';
  var O = window.OSTEP, VIS = window.OSTEP_VIS, TIMING = window.OSTEP_TIMING || {};
  var app = document.getElementById('app');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(s) { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + pad(Math.floor(s % 60)); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function kid(n) { return 'k' + pad(n); }
  /* Mini-Markdown: ```code```, `code`, **fett**, Absätze */
  function md(s) {
    s = String(s || '');
    var parts = s.split('```'), out = '';
    parts.forEach(function (p, i) {
      if (i % 2) { out += '<pre>' + esc(p.replace(/^\w*\n/, '').replace(/\n$/, '')) + '</pre>'; return; }
      out += p.split(/\n{2,}/).map(function (para) {
        if (!para.trim()) return '';
        return '<p>' + esc(para).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>').replace(/\n/g, '<br>') + '</p>';
      }).join('');
    });
    return out;
  }

  /* ================= Speicher ================= */
  var KEY = 'ostep-lernen-v1';
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = Object.assign({ voice: 'thorsten', xp: 0, q: {}, listen: {}, badges: {}, days: {}, answered: 0, correct: 0, tests: 0, perfect: 0, bestCombo: 0, goal: 100, last: null, sound: true }, S || {});
  /* Geräte-Sync: Zustand (Funktionen weiter unten) */
  var SYNC_API = 'https://ostep-sync.ostep-sync.workers.dev';
  var SY = (function () { try { return JSON.parse(localStorage.getItem('ostep-sync')) || {}; } catch (e) { return {}; } })();
  var SY_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var SY_K = null;
  var SY_LOCAL = { pushSub: 1, pushOn: 1, lastVisit: 1, pushNudge: 1 }, SY_ADD = { xp: 1, answered: 1, correct: 1, tests: 1, perfect: 1 };
  var SY_TIMER = 0, SY_BUSY = false, SY_AGAIN = false;
  var VOICES = [['thorsten', 'Thorsten', '🧔', 'männlich, warm'], ['karlsson', 'Karlsson', '👨', 'männlich, sachlich'], ['kerstin', 'Kerstin', '👩', 'weiblich, ruhig'], ['ramona', 'Ramona', '👩‍🦰', 'weiblich, klar'], ['eva', 'Eva', '👱‍♀️', 'weiblich, hell'], (TIMING.ki ? ['ki', 'KI-Stimme', '✨', 'neu & natürlich – bisher Kapitel 18 und 19'] : ['geraet', 'Gerätestimme', '📱', 'Sprachausgabe deines Handys'])];
  if (TIMING.ki && S.voice === 'geraet') S.voice = 'ki';
  function voiceInfo(id) { return VOICES.filter(function (v) { return v[0] === id; })[0] || VOICES[0]; }
  function tmOf(voice, key) { return voice === 'geraet' ? null : (TIMING[voice] || {})[key] || null; }
  if (S.theme) applyThemeEarly(S.theme);
  function applyThemeEarly(t) { document.documentElement.setAttribute('data-theme', t); }
  var GAP = (function () { var l = S.lastVisit; S.lastVisit = Date.now(); return l ? Math.floor((Date.now() - l) / 864e5) : 0; })();
  function addTime(n, tid, kind, sec) {
    if (!(sec > 0)) return;
    S.time = S.time || {}; S.dayTime = S.dayTime || {};
    var k = n + '-' + tid, r = S.time[k] = S.time[k] || { l: 0, q: 0 };
    r[kind] = (r[kind] || 0) + sec; S.dayTime[today()] = (S.dayTime[today()] || 0) + sec;
    tlog(0, sec, 0); checkGoal();
  }
  /* zuletzt bearbeitete Kapitel (für „Weitermachen“): S.chAt[n] = Zeitstempel; ältere Stände aus Quiz-Zeiten ableiten */
  function touchCh(n) { if (!n) return; S.chAt = S.chAt || {}; S.chAt[n] = Date.now(); }
  function chLastAll() {
    var o = {};
    Object.keys(S.q || {}).forEach(function (id) { var n = parseInt(id, 10), t = (S.q[id] || {}).t || 0; if (t > (o[n] || 0)) o[n] = t; });
    (S.hist || []).forEach(function (h) { if ((h.d || 0) > (o[h.n] || 0)) o[h.n] = h.d; });
    Object.keys(S.chAt || {}).forEach(function (n) { if (S.chAt[n] > (o[n] || 0)) o[n] = S.chAt[n]; });
    return o;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (window.OSTEP_SYNC_SOON) window.OSTEP_SYNC_SOON(); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayXp() { return S.days[today()] || 0; }
  /* ---------- Tagesziel: XP, Lernzeit oder Kapitel-Prozent ---------- */
  var GOAL_OPTS = { xp: [50, 100, 200, 300, 500], min: [10, 15, 20, 30, 45, 60, 90, 120], pct: [1, 2, 3, 5, 10, 15, 20] };
  var GOAL_NAMES = { xp: ['⭐', 'XP'], min: ['⏱️', 'Zeit'], pct: ['📈', 'Prozent'] };
  function goalType() { return GOAL_OPTS[S.goalType] ? S.goalType : 'xp'; }
  function goalTarget(t) { t = t || goalType(); return t === 'min' ? (S.goalMin || 20) : t === 'pct' ? (S.goalPct || 3) : (S.goal || 100); }
  function dayVal(t, k) { k = k || today(); return t === 'min' ? ((S.dayTime || {})[k] || 0) / 60 : t === 'pct' ? ((S.dayPct || {})[k] || 0) : ((S.days || {})[k] || 0); }
  function fmtGoal(t, v, short) { v = Math.max(0, v); if (t === 'min') return v >= 60 && !short ? (Math.floor(v / 60) + ' Std. ' + (Math.round(v % 60) ? Math.round(v % 60) + ' Min.' : '')).trim() : Math.ceil(v - 1e-9) + (short ? '' : ' Min.'); if (t === 'pct') return String(Math.round(v * 10) / 10).replace('.', ',') + (short ? '' : ' %-Punkte'); return Math.ceil(v - 1e-9) + (short ? '' : ' XP'); }
  function goalInfo() { var t = goalType(), tg = goalTarget(t), cur = dayVal(t); return { t: t, tg: tg, cur: cur, f: Math.min(1, cur / tg), done: cur >= tg - 1e-9, left: fmtGoal(t, tg - cur) }; }
  function checkGoal() {
    var g = goalInfo(); if (!g.done || S.goalShown === today()) return;
    S.goalShown = today(); save(); pushStateSoon(500);
    setTimeout(function () { cheer({ kicker: 'TAGESZIEL', title: 'Tagesziel geschafft! 🎯', text: (streak() >= 2 ? '🔥 ' + streak() + ' Tage in Folge! ' : '') + 'Alles, was du jetzt noch machst, ist Bonus fürs Gehirn.', mood: 'strong', btn: 'Noch ein bisschen 💪' }); }, 1300);
  }
  function addPct(d) { if (!(d > 0)) return; var v = d * 100; S.dayPct = S.dayPct || {}; S.dayPct[today()] = (S.dayPct[today()] || 0) + v; tlog(0, 0, v); checkGoal(); }
  /* Zeitgenaues Lernprotokoll (10-Minuten-Blöcke, 15 Tage) – für den Durchschnitt ab Donnerstag 13 Uhr */
  var DEV = (function () { try { var d = localStorage.getItem('ostep-dev'); if (!d) { d = Math.random().toString(36).slice(2, 8); localStorage.setItem('ostep-dev', d); } return d; } catch (e) { return 'x'; } })();
  function tlog(xp, sec, pct) {
    var L = S.tlog = S.tlog || [], b = Math.floor(Date.now() / 6e5) * 6e5, e = null;
    for (var i = L.length - 1; i >= 0 && i >= L.length - 6; i--) if (L[i][0] === b && L[i][4] === DEV) { e = L[i]; break; }
    if (!e) { e = [b, 0, 0, 0, DEV]; L.push(e); }
    e[1] += xp || 0; e[2] = Math.round((e[2] + (sec || 0)) * 10) / 10; e[3] = Math.round((e[3] + (pct || 0)) * 1000) / 1000;
    var cut = Date.now() - 15 * 864e5; if (L.length && L[0][0] < cut) S.tlog = L.filter(function (x) { return x[0] >= cut; });
  }
  function weekStart() { var n = new Date(), w = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 13, 0, 0); w.setDate(w.getDate() - (w.getDay() - 4 + 7) % 7); if (w > n) w.setDate(w.getDate() - 7); return w; }
  /* Summe einer Kennzahl im Zeitraum [a, b): volle Tage aus den Tageswerten, angeschnittene Tage aus dem zeitgenauen Protokoll */
  function winTotal(t, a, b) {
    var ak = dkey(a), bk = dkey(b), v = function (e) { return t === 'min' ? e[2] / 60 : t === 'pct' ? e[3] : e[1]; };
    var part = function (k, from, to) { var x = 0; (S.tlog || []).forEach(function (e) { if (e[0] >= from && e[0] < to && dkey(new Date(e[0])) === k) x += v(e); }); return x; };
    if (ak === bk) return part(ak, a.getTime(), b.getTime());
    var tot = part(ak, a.getTime(), Infinity);
    for (var d = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1); dkey(d) !== bk; d.setDate(d.getDate() + 1)) tot += dayVal(t, dkey(d));
    return tot + Math.max(0, dayVal(t, bk) - part(bk, b.getTime(), Infinity));
  }
  function weekAvgs(t) {
    var ws = weekStart(), now = new Date(), prev = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() - 7, 13, 0, 0);
    return { ws: ws, cur: winTotal(t, ws, now) / Math.max(1, Math.ceil((now - ws) / 864e5)), prev: winTotal(t, prev, ws) / 7 };
  }
  function histCard(t) {
    t = t || goalType();
    var vals = [], d0 = new Date(), i;
    for (i = 6; i >= 0; i--) { var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - i); vals.push([d, dayVal(t, dkey(d))]); }
    var w = weekAvgs(t), tg = goalTarget(t), max = Math.max(tg, w.cur, w.prev, 1); vals.forEach(function (v) { max = Math.max(max, v[1]); }); max *= 1.15;
    var Y = function (v) { return 116 - v / max * 92; }, svg = '', wk = dkey(w.ws), cx = 6;
    vals.forEach(function (v, j) {
      var x = 12 + j * 44, h = Math.max(v[1] > 0 ? 3 : 1.5, 116 - Y(v[1])), isT = j === 6, hit = v[1] >= tg - 1e-9;
      if (dkey(v[0]) === wk) cx = x + 32 * 13 / 24;
      svg += '<rect x="' + x + '" y="' + (116 - h) + '" width="32" height="' + h + '" rx="6" class="' + (hit ? 'hb hit' : v[1] > 0 ? 'hb on' : 'hb') + (isT ? ' today' : '') + '"/>' +
        (v[1] > 0 ? '<text x="' + (x + 16) + '" y="' + (112 - h) + '" class="hv">' + fmtGoal(t, v[1], true) + '</text>' : '') +
        '<text x="' + (x + 16) + '" y="132" class="hd' + (isT ? ' t' : '') + '">' + (isT ? 'heute' : 'SoMoDiMiDoFrSa'.substr(v[0].getDay() * 2, 2)) + '</text>';
    });
    svg += '<line x1="6" x2="314" y1="' + Y(tg) + '" y2="' + Y(tg) + '" class="hg"/>';
    if (cx > 8) svg += '<line x1="6" x2="' + cx + '" y1="' + Y(w.prev) + '" y2="' + Y(w.prev) + '" class="hp"/>';
    svg += '<line x1="' + cx + '" x2="314" y1="' + Y(w.cur) + '" y2="' + Y(w.cur) + '" class="ha"/>';
    if (cx > 8) svg += '<line x1="' + cx + '" x2="' + cx + '" y1="14" y2="118" class="hcut"/><text x="' + cx + '" y="10" class="hcutl">Do 13:00</text>';
    var nm = GOAL_NAMES[t];
    return '<div class="card histcard"><div class="hhead"><b>📅 Letzte 7 Tage</b><small>' + nm[0] + ' ' + nm[1] + '</small></div><svg viewBox="0 0 320 138" class="hist">' + svg + '</svg>' +
      '<div class="hleg"><span><i class="lp"></i>Ø Vorwoche: <b>' + fmtGoal(t, w.prev) + '</b>/Tag</span><span><i class="la"></i>Ø ab Do 13:00: <b>' + fmtGoal(t, w.cur) + '</b>/Tag</span><span><i class="lg"></i>Ziel: <b>' + fmtGoal(t, tg) + '</b></span></div></div>';
  }
  function goalHtml() {
    var t = goalType(), desc = { xp: 'XP gibt es für richtige Antworten, Tests und gehörte Podcasts.', min: 'Gezählt wird die Zeit beim Podcast-Hören und im Quiz.', pct: 'Summe der Prozentpunkte, um die deine Kapitel heute gewachsen sind – durch gemeisterte Fragen und gehörte Podcasts.' }[t];
    return '<div class="sec-title"><h2>🎯 Tagesziel</h2></div><div class="card goalcard"><div class="seg">' + ['xp', 'min', 'pct'].map(function (k) { return '<button class="segb' + (t === k ? ' on' : '') + '" data-gt="' + k + '">' + GOAL_NAMES[k][0] + ' ' + GOAL_NAMES[k][1] + '</button>'; }).join('') + '</div>' +
      '<div class="gq">' + (t === 'xp' ? 'Wie viele XP pro Tag?' : t === 'min' ? 'Wie lange willst du pro Tag lernen?' : 'Wie viele Kapitel-Prozentpunkte pro Tag?') + '</div>' +
      '<div class="gopts">' + GOAL_OPTS[t].map(function (v) { return '<button class="gopt' + (goalTarget(t) === v ? ' on' : '') + '" data-gv="' + v + '">' + (t === 'min' && v >= 60 ? (v / 60 + ' Std.').replace('.', ',') : t === 'min' ? v + ' Min.' : t === 'pct' ? v + ' %' : v + ' XP') + '</button>'; }).join('') + '</div>' +
      '<div class="gdesc">' + desc + '</div></div><div id="histbox">' + histCard(t) + '</div>';
  }
  function bindGoal(rerender) {
    $$('[data-gt]').forEach(function (b) { b.onclick = function () { S.goalType = b.dataset.gt; S.goalShown = goalInfo().done ? today() : null; save(); sfx('tap'); pushStateSoon(500); rerender(); }; });
    $$('[data-gv]').forEach(function (b) { b.onclick = function () { var t = goalType(), v = +b.dataset.gv; if (t === 'min') S.goalMin = v; else if (t === 'pct') S.goalPct = v; else S.goal = v; S.goalShown = goalInfo().done ? today() : null; save(); sfx('tap'); pushStateSoon(500); rerender(); }; });
  }
  function streak() {
    var n = 0, d = new Date();
    if (!S.days[today()]) d.setDate(d.getDate() - 1);
    for (;;) { var k = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); if (!S.days[k]) break; n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function lvlInfo(xp) { var l = 1, need = 120, x = xp; while (x >= need) { x -= need; l++; need = 120 + (l - 1) * 60; } return { lvl: l, cur: x, need: need }; }
  function addXp(n, el) {
    if (n <= 0) return;
    var before = lvlInfo(S.xp).lvl;
    var dBefore = dayXp();
    S.xp += n; S.days[today()] = dayXp() + n; tlog(n, 0, 0); save();
    if (!dBefore) pushStateSoon(500);
    checkGoal();
    if (el) floatXp('+' + n + ' XP', el);
    var after = lvlInfo(S.xp).lvl;
    if (after > before) setTimeout(function () { levelUp(after); }, 500);
    checkBadges();
  }

  /* ================= Fragenpool ================= */
  var poolCache = {};
  function pool(n, tid) {
    var key = n + '-' + tid; if (poolCache[key]) return poolCache[key];
    var ch = O.chapters[n], t = ch.topics.filter(function (x) { return x.id === tid; })[0], items = [];
    var EX = (O.ex || {})[key] || [], LG = (O.lang || {})[key] || {}, FXT = (O.fx || {})[key] || {};
    (t.q || []).forEach(function (q, i) { var x = EX[i]; items.push({ id: key + '-q' + i + (q[5] ? '-' + q[5] : ''), n: n, t: tid, q: q[0], a: q[1], e: (x && x[0]) || q[2], w: x ? x[1] : null, dw: ((O.dw || {})[key] || [])[i] || null, lang: (LG.q || [])[i] || null, s: q[3] || 0, m: q[4] || '', fx: (FXT.q || {})[i] || null, tip: ((O.tips || {})[key] || {})['q' + i] || '' }); });
    if (t.st && t.st.T.length >= 3 && t.st.F.length >= 3) {
      var cnt = t.st.n || Math.min(18, Math.min(t.st.T.length, t.st.F.length) * 3);
      for (var v = 0; v < cnt; v++) {
        var r = rng(hash(key + 'st' + v)), neg = v % 3 === 2;
        var T = shuffle(t.st.T.slice(), r), F = shuffle(t.st.F.slice(), r), item;
        if (!neg) {
          var tr = T[0], fs = F.slice(0, 3);
          item = { q: 'Welche Aussage zum Thema „' + t.st.about + '“ ist **richtig**?', a: [tr[0]].concat(fs.map(function (f) { return f[0]; })),
            e: '✔ ' + tr[0] + '\n\nDie anderen Aussagen sind falsch:\n' + fs.map(function (f) { return '✘ „' + f[0] + '“ – ' + f[1]; }).join('\n'), s: tr[1] || 0, m: '', wr: {} };
          fs.forEach(function (f) { item.wr[f[0]] = 'Diese Aussage ist falsch: ' + f[1]; });
          item.lang = (LG.T || [])[t.st.T.map(function (x) { return x[0]; }).indexOf(tr[0])] || null;
        } else {
          var fl = F[0], ts = T.slice(0, 3);
          item = { q: 'Welche Aussage zum Thema „' + t.st.about + '“ ist **falsch**?', a: [fl[0]].concat(ts.map(function (x) { return x[0]; })),
            e: '✘ Falsch ist: „' + fl[0] + '“\n\nRichtig wäre: ' + fl[1], s: fl[2] || 0, m: '', wr: {} };
          ts.forEach(function (x) { item.wr[x[0]] = 'Diese Aussage **stimmt** – gesucht war aber die **falsche** Aussage.'; });
          item.lang = (LG.F || [])[t.st.F.map(function (x) { return x[0]; }).indexOf(fl[0])] || null;
        }
        item.id = key + '-s' + v; item.n = n; item.t = tid; items.push(item);
      }
    }
    (t.gen || []).forEach(function (g, gi) {
      for (var v = 0; v < (g.n || 5); v++) {
        var r = rng(hash(key + 'g' + gi + '-' + v)), x;
        try { x = g.f(r, v); } catch (e) { continue; }
        var it0 = { id: key + '-g' + gi + '-' + v, n: n, t: tid, q: x.q, a: x.a, e: x.e, wr: x.wr || null, s: x.s || 0, m: x.m || '', lang: (LG.g || [])[gi] || null, gen: true, fx: (FXT.g || {})[gi] || null, tip: ((O.tips || {})[key] || {})['g' + gi] || '' };
        if (x.num != null) { it0.num = x.num; it0.unit = x.unit || ''; it0.hint = x.hint || ''; it0.a = [fmtNum(x.num) + (x.unit ? ' ' + x.unit : '')]; }
        items.push(it0);
      }
    });
    return (poolCache[key] = items);
  }
  function fmtNum(x) { var s = String(Math.round(x * 1000) / 1000).replace('.', ','); return /^\d{5,}$/.test(s) ? s.replace(/\B(?=(\d{3})+$)/g, '.') : s; }
  function parseNum(s) {
    s = String(s).trim().replace(/[\s'’%]/g, '');
    if (/^0x[0-9a-f]+$/i.test(s)) return parseInt(s, 16);
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
  }
  function box(id) { var r = S.q[id]; return r ? r.b : -1; }
  function mastery(n, tid) {
    var p = pool(n, tid); if (!p.length) return 0;
    var sum = 0; p.forEach(function (it) { var b = box(it.id); if (b > 0) sum += Math.min(b, 3) / 3; });
    return sum / p.length;
  }
  function listenOf(n, tid) { return S.listen[n + '-' + tid] || 0; }
  function chapterProgress(n) {
    var ch = O.chapters[n]; if (!ch) return 0;
    var s = 0; ch.topics.forEach(function (t) { s += mastery(n, t.id) * .8 + Math.min(1, listenOf(n, t.id) / .9) * .2; });
    return s / ch.topics.length;
  }
  function seenCount(n, tid) { return pool(n, tid).filter(function (it) { return box(it.id) >= 0; }).length; }
  /* Auswahl (gilt für Themen-Tests und das große Kapitel-Quiz):
     - Vorrang: noch nie gefragte UND zuletzt falsch beantwortete Fragen (gleichberechtigt, zufällig gemischt)
     - richtig beantwortete Fragen nur selten: pro Platz 10 % Chance, höchstens 10 % des Tests
     - nur wenn keine offenen Fragen mehr übrig sind, wird mit gefestigten Fragen aufgefüllt */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function pick(items, k) {
    var now = Date.now(), open = [], known = [];
    items.forEach(function (it) {
      var r = S.q[it.id];
      if (!r || r.b === 0) open.push({ it: it, s: Math.random() + (r && now - r.t < 3 * 60 * 1000 ? .6 : 0) });
      else known.push({ it: it, s: r.b + Math.random() * 1.5 - Math.min(1, (now - r.t) / (3 * 864e5)) });
    });
    open.sort(function (a, b) { return a.s - b.s; });
    known.sort(function (a, b) { return a.s - b.s; });
    /* höchstens 2 Varianten derselben Rechenaufgabe bzw. Aussagen-Frage pro Test */
    var fam = {}, famOf = function (id) { var m = id.match(/^(.*-(?:g\d+|s))(?:-?\d+)$/); return m ? m[1] : id; };
    var spread = function (list) { var a = [], b = []; list.forEach(function (x) { var f = famOf(x.it.id); if ((fam[f] || 0) < 2) { fam[f] = (fam[f] || 0) + 1; a.push(x); } else b.push(x); }); return a.concat(b); };
    open = spread(open); known = spread(known);
    var cap = Math.max(1, Math.floor(k * .1)), nKnown = 0;
    for (var i = 0; i < k; i++) if (nKnown < cap && Math.random() < .1) nKnown++;
    nKnown = Math.min(nKnown, known.length);
    var nOpen = Math.min(open.length, k - nKnown);
    nKnown = Math.min(known.length, k - nOpen);   // auffüllen, falls nicht genug offene Fragen da sind
    return shuffle(open.slice(0, nOpen).concat(known.slice(0, nKnown)).map(function (x) { return x.it; }));
  }

  /* ================= Sound, Konfetti, Toast ================= */
  /* Leise, weiche Klänge: alles läuft über einen Master mit Tiefpass + Kompressor, keine harten Rechteckwellen. */
  var AC = null, MASTER = null, NOISE = null;
  function audioCtx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); var comp = AC.createDynamicsCompressor(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; MASTER = AC.createGain(); MASTER.gain.value = .8; MASTER.connect(lp); lp.connect(comp); comp.connect(AC.destination); } catch (e) {} }
    if (AC && AC.state !== 'running') AC.resume(); return AC;
  }
  function tone(f, t0, d, type, vol, f2) {
    var c = audioCtx(); if (!c) return; var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + d + .05);
  }
  function bell(f, t0, d, vol) { tone(f, t0, d, 'sine', vol); tone(f * 2, t0, d * .6, 'sine', vol * .3); tone(f * 3.01, t0, d * .3, 'sine', vol * .12); }
  function noise(t0, d, vol, freq, type, f2) {
    var c = audioCtx(); if (!c) return;
    if (!NOISE) { NOISE = c.createBuffer(1, c.sampleRate, c.sampleRate); var a = NOISE.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
    s.buffer = NOISE; s.loop = true; fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(freq || 800, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .05, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(MASTER); s.start(t); s.stop(t + d + .05);
  }
  function sfx(name, combo) {
    if (!S.sound) return;
    switch (name) {
      case 'tap': if (Date.now() - (sfx.lt || 0) < 90) break; sfx.lt = Date.now(); tone(1250, 0, .045, 'sine', .022); break;
      case 'open': tone(560, 0, .09, 'sine', .03, 760); tone(840, .05, .1, 'sine', .022); break;
      case 'close': tone(760, 0, .09, 'sine', .028, 520); break;
      case 'nav': tone(700, 0, .07, 'sine', .018, 880); break;
      case 'toggle': tone(980, 0, .05, 'triangle', .025); tone(1310, .04, .05, 'triangle', .02); break;
      case 'pop': tone(520, 0, .08, 'sine', .04, 980); break;
      case 'ok': { var b = 659 * Math.pow(1.0595, Math.min(combo || 0, 8)); bell(b, 0, .35, .06); bell(b * 1.26, .07, .4, .05); break; }
      case 'bad': tone(330, 0, .22, 'sine', .055, 220); tone(262, .1, .26, 'triangle', .03, 196); break;
      case 'win': [523, 659, 784, 1047].forEach(function (f, i) { bell(f, i * .1, .5, .05); }); break;
      case 'lvl': [392, 523, 659, 784, 1047, 1319].forEach(function (f, i) { bell(f, i * .08, .55, .045); }); break;
      case 'fanfare': [[523, 659, 784], [587, 740, 880], [659, 831, 988], [784, 988, 1175, 1568]].forEach(function (ch, i) { ch.forEach(function (f) { tone(f, i * .18, i === 3 ? 1 : .2, 'triangle', .022); tone(f, i * .18, i === 3 ? 1.1 : .22, 'sine', .028); }); }); break;
      case 'dig': noise(0, .12, .07, 700, 'lowpass', 200); tone(140, 0, .1, 'sine', .05, 80); break;
      case 'thud': noise(0, .22, .08, 380, 'lowpass', 120); tone(110, 0, .2, 'sine', .07, 55); break;
      case 'stamp': noise(0, .07, .06, 900, 'lowpass'); tone(180, 0, .09, 'sine', .06, 120); break;
      case 'whoosh': noise(0, .3, .03, 400, 'bandpass', 2200); break;
      case 'coin': bell(1319, 0, .22, .045); bell(1760, .07, .3, .04); break;
      case 'up': tone(420, 0, .16, 'sine', .035, 840); bell(1047, .12, .25, .025); break;
      case 'tick': tone(1600, 0, .04, 'sine', .04); tone(800, 0, .06, 'sine', .02); break;
      case 'launch': noise(0, 2.4, .12, 200, 'lowpass', 900); tone(60, 0, 2.2, 'sine', .08, 120); break;
    }
  }
  /* jeder Knopf / Link klickt leise (Antworten haben eigene Töne) */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a, button, [role=button], input[type=checkbox], select');
    if (!el || el.closest('.opt') || el.hasAttribute('data-nosfx') || el.id === 'numok' || el.id === 'gnumok' || el.classList.contains('tipbtn')) return;
    sfx(el.matches('input[type=checkbox]') ? 'toggle' : 'tap');
  }, true);
  var toastT;
  function toast(msg, ms) { var t = $('#toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, ms || 2600); }
  function floatXp(txt, el) {
    var r = el.getBoundingClientRect(), d = document.createElement('div');
    d.className = 'xp-float'; d.textContent = txt; d.style.left = (r.left + r.width / 2 - 30) + 'px'; d.style.top = (r.top) + 'px';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1000);
  }
  var cf = $('#confetti'), cfx = cf.getContext('2d'), parts = [], cfRun = false;
  /* ================= Motivation: Maskottchen „Chippy“ ================= */
  function chippy(mood, size) {
    size = size || 64; mood = mood || 'happy';
    var eyes = mood === 'sleep' ? '<path d="M21 31 q4 3 8 0 M35 31 q4 3 8 0" stroke="#1a1040" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : mood === 'cool' ? '<rect x="17" y="26" width="14" height="8" rx="3" fill="#11112a"/><rect x="33" y="26" width="14" height="8" rx="3" fill="#11112a"/><path d="M31 29 h2" stroke="#11112a" stroke-width="2"/>'
      : '<circle cx="25" cy="30" r="4.2" fill="#fff"/><circle cx="39" cy="30" r="4.2" fill="#fff"/><circle cx="26" cy="31" r="2.2" fill="#1a1040"/><circle cx="40" cy="31" r="2.2" fill="#1a1040"/>';
    var mouth = mood === 'think' ? '<path d="M26 42 h12" stroke="#1a1040" stroke-width="2.6" stroke-linecap="round"/>'
      : mood === 'sleep' ? '<circle cx="32" cy="42" r="2.4" fill="#1a1040"/>'
      : mood === 'wow' ? '<ellipse cx="32" cy="42" rx="4" ry="5" fill="#1a1040"/>'
      : '<path d="M24 39 q8 8 16 0" stroke="#1a1040" stroke-width="2.8" fill="#ff8fb8" stroke-linecap="round"/>';
    var extra = mood === 'party' ? '<path d="M24 12 L32 -6 L40 12 z" fill="#ffd166" stroke="#ff5fa2" stroke-width="2"/><circle cx="32" cy="-6" r="3" fill="#ff5fa2"/>'
      : mood === 'strong' ? '<path d="M8 36 q-8 -10 2 -16" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 36 q8 -10 -2 -16" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/>'
      : mood === 'think' ? '<circle cx="54" cy="10" r="3" fill="#c9c3ff"/><circle cx="60" cy="2" r="4.5" fill="#c9c3ff"/>'
      : mood === 'sleep' ? '<text x="48" y="10" font-size="12" font-weight="900" fill="#c9c3ff">z</text><text x="55" y="2" font-size="9" font-weight="900" fill="#c9c3ff">z</text>' : '';
    var pins = ''; for (var i = 0; i < 4; i++) { var o = 16 + i * 10.7; pins += '<rect x="' + o + '" y="2" width="4" height="7" rx="1.5" style="fill:var(--cpin)"/><rect x="' + o + '" y="55" width="4" height="7" rx="1.5" style="fill:var(--cpin)"/><rect x="2" y="' + o + '" width="7" height="4" rx="1.5" style="fill:var(--cpin)"/><rect x="55" y="' + o + '" width="7" height="4" rx="1.5" style="fill:var(--cpin)"/>'; }
    return '<svg class="chippy ' + mood + '" width="' + size + '" height="' + size + '" viewBox="-6 -14 76 80" aria-hidden="true">' + pins +
      '<rect x="8" y="8" width="48" height="48" rx="12" fill="url(#chipg)" style="stroke:var(--soft)" stroke-width="1.5"/>' +
      '<circle cx="18" cy="38" r="3.4" fill="#ff8fb8" opacity=".55"/><circle cx="46" cy="38" r="3.4" fill="#ff8fb8" opacity=".55"/>' + eyes + mouth + extra + '</svg>';
  }
  var pepT = 0, pepLast = 0;
  function pep(msg, mood, force) {
    var now = Date.now(); if (!force && now - pepLast < 4500) return; pepLast = now;
    var el = $('#pep'); if (!el) { el = document.createElement('div'); el.id = 'pep'; document.body.appendChild(el); }
    el.innerHTML = chippy(mood || 'happy', 46) + '<div>' + msg + '</div>';
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(pepT); pepT = setTimeout(function () { el.classList.remove('on'); }, 3600);
    el.onclick = function () { el.classList.remove('on'); };
  }
  function cheer(o) {
    sfx('lvl'); confetti(o.confetti || 140);
    var d = document.createElement('div'); d.className = 'levelup';
    d.innerHTML = '<div class="box cheer">' + chippy(o.mood || 'party', 96) + '<div style="font-weight:900;color:#ffd166;letter-spacing:.15em;font-size:13px;margin-top:6px">' + (o.kicker || 'MEILENSTEIN') + '</div><h2 style="font-size:24px;font-weight:900;margin:6px 0">' + o.title + '</h2><p style="color:#d8d5f5;margin:0 0 14px">' + o.text + '</p>' +
      (o.progress != null ? '<div class="xpbar" style="height:12px;margin:0 0 16px;width:100%"><i style="width:0%"></i></div>' : '') + '<button class="btn main block">' + (o.btn || 'Weiter so 🚀') + '</button></div>';
    document.body.appendChild(d);
    if (o.progress != null) setTimeout(function () { var i = d.querySelector('.xpbar i'); if (i) i.style.width = Math.round(o.progress * 100) + '%'; }, 120);
    d.querySelector('button').onclick = function () { d.remove(); };
  }
  /* Chippy zwischen den Fragen: kurze Sprüche (englisch mit englischer, deutsch mit deutscher Stimme) + aufwendige Szenen */
  var cheerLast = [], sceneLast = '';
  function rr(a, b) { return a + Math.random() * (b - a); }
  function pick1(a) { return a[Math.floor(Math.random() * a.length)]; }
  function cheerScene(sc, kind) {
    var h = '', i, n, PAL = ['#7c5cff', '#ff5fa2', '#ffb347', '#4cc9ff', '#2fd17c', '#ffd166'];
    var pt = function (cls, txt, st) { return '<i class="pt ' + cls + '" style="' + st + '">' + (txt || '') + '</i>'; };
    if (sc === 'burst') {
      h += '<div class="rays"></div><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>';
      for (i = 0; i < 28; i++) { var an = i / 28 * 6.283 + rr(-.1, .1), d = rr(140, 260); h += pt('fly', pick1(['✦', '★', '✧', '•']), '--x:' + (Math.cos(an) * d).toFixed(0) + 'px;--y:' + (Math.sin(an) * d).toFixed(0) + 'px;--r:' + rr(-360, 360).toFixed(0) + 'deg;--s:' + rr(.6, 1.6).toFixed(2) + ';--d:' + rr(.9, 1.5).toFixed(2) + 's;--dl:' + rr(.05, .35).toFixed(2) + 's;color:' + pick1(PAL) + ';font-size:' + rr(14, 28).toFixed(0) + 'px'); }
    } else if (sc === 'fireworks') {
      for (n = 0; n < 4; n++) {
        var cx = rr(18, 82), cy = rr(14, 40), col = pick1(PAL), dl = .15 + n * .38;
        h += '<i class="fwtrail" style="left:' + cx + '%;--ty:' + (100 - cy) + 'vh;--dl:' + (dl - .3).toFixed(2) + 's;background:' + col + '"></i>';
        for (i = 0; i < 18; i++) { var a2 = i / 18 * 6.283, d2 = rr(60, 110); h += pt('fw', '', 'left:' + cx + '%;top:' + cy + '%;--x:' + (Math.cos(a2) * d2).toFixed(0) + 'px;--y:' + (Math.sin(a2) * d2 + 30).toFixed(0) + 'px;--dl:' + dl.toFixed(2) + 's;background:' + col + ';box-shadow:0 0 10px ' + col); }
      }
    } else if (sc === 'rocket') {
      h += '<div class="speed">'; for (i = 0; i < 16; i++) h += '<i style="top:' + rr(0, 100).toFixed(0) + '%;--dl:' + rr(0, .8).toFixed(2) + 's;--w:' + rr(60, 180).toFixed(0) + 'px"></i>'; h += '</div>';
      h += '<i class="rkt">🚀</i>'; for (i = 0; i < 12; i++) h += '<i class="puff" style="--p:' + (i / 12).toFixed(2) + ';--dl:' + (i * .055).toFixed(2) + 's"></i>';
    } else if (sc === 'disco') {
      h += '<i class="ball">🪩</i>'; for (i = 0; i < 4; i++) h += '<i class="spot s' + i + '" style="--c:' + PAL[i] + '"></i>';
      for (i = 0; i < 12; i++) h += pt('rise', pick1(['🎵', '🎶', '✨']), 'left:' + rr(8, 92).toFixed(0) + '%;--x:' + rr(-40, 40).toFixed(0) + 'px;--y:' + rr(260, 520).toFixed(0) + 'px;--d:' + rr(1.6, 2.6).toFixed(2) + 's;--dl:' + rr(0, 1.2).toFixed(2) + 's;font-size:' + rr(18, 30).toFixed(0) + 'px');
    } else if (sc === 'orbit') {
      var em = kind === 'w' ? ['💪', '🧠', '✨', '📚', '💡', '🌱'] : ['🧠', '⚡', '🔥', '⭐', '💾', '🚀'];
      h += '<div class="orb">'; em.forEach(function (e, k) { h += '<i style="--a:' + (k * 60) + 'deg">' + e + '</i>'; }); h += '</div><div class="orb o2">'; for (i = 0; i < 10; i++) h += '<i class="dot" style="--a:' + (i * 36) + 'deg;background:' + PAL[i % 6] + '"></i>'; h += '</div>';
    } else if (sc === 'lightning') {
      h += '<div class="flash"></div>'; [[10, 12, -15], [78, 18, 20], [16, 62, 10], [80, 64, -20]].forEach(function (b, k) { h += '<i class="bolt" style="left:' + b[0] + '%;top:' + b[1] + '%;--r:' + b[2] + 'deg;--dl:' + (k * .12).toFixed(2) + 's">⚡</i>'; });
      for (i = 0; i < 14; i++) { var a3 = rr(0, 6.283), d3 = rr(90, 170); h += pt('fly', '⚡', '--x:' + (Math.cos(a3) * d3).toFixed(0) + 'px;--y:' + (Math.sin(a3) * d3).toFixed(0) + 'px;--r:' + rr(-90, 90).toFixed(0) + 'deg;--s:' + rr(.6, 1.2).toFixed(2) + ';--d:1s;--dl:' + rr(.1, .4).toFixed(2) + 's;font-size:18px'); }
    } else if (sc === 'hearts') {
      h += '<div class="softglow"></div>'; for (i = 0; i < 18; i++) h += pt('rise', pick1(['💜', '💗', '💪', '✨', '🌟']), 'left:' + rr(6, 94).toFixed(0) + '%;--x:' + rr(-50, 50).toFixed(0) + 'px;--y:' + rr(300, 560).toFixed(0) + 'px;--d:' + rr(1.8, 2.8).toFixed(2) + 's;--dl:' + rr(0, 1).toFixed(2) + 's;font-size:' + rr(18, 34).toFixed(0) + 'px');
    } else if (sc === 'stage') {
      h += '<div class="curtain cl"></div><div class="curtain cr"></div><div class="spotc"></div><i class="mic">🎤</i>';
      for (i = 0; i < 22; i++) { var a4 = rr(0, 6.283), d4 = rr(120, 230); h += pt('fly lol', pick1(['😂', '🤣', '😆', '😄']), '--x:' + (Math.cos(a4) * d4).toFixed(0) + 'px;--y:' + (Math.sin(a4) * d4).toFixed(0) + 'px;--r:' + rr(-60, 60).toFixed(0) + 'deg;--s:' + rr(.8, 1.6).toFixed(2) + ';--d:' + rr(1.1, 1.7).toFixed(2) + 's;--dl:' + rr(0, .3).toFixed(2) + 's;font-size:' + rr(20, 34).toFixed(0) + 'px'); }
    } else if (sc === 'galaxy') {
      for (i = 0; i < 40; i++) h += '<i class="star" style="left:' + rr(0, 100).toFixed(1) + '%;top:' + rr(0, 100).toFixed(1) + '%;--dl:' + rr(0, 1.5).toFixed(2) + 's;--sz:' + rr(2, 5).toFixed(1) + 'px"></i>';
      for (i = 0; i < 4; i++) h += '<i class="shoot" style="left:' + rr(30, 100).toFixed(0) + '%;top:' + rr(-5, 35).toFixed(0) + '%;--dl:' + (.2 + i * .55).toFixed(2) + 's"></i>';
      h += '<i class="planet">🪐</i>';
    } else if (sc === 'balloons') {
      for (i = 0; i < 14; i++) h += '<i class="balloon" style="left:' + rr(2, 92).toFixed(0) + '%;--dl:' + rr(0, 1).toFixed(2) + 's;--d:' + rr(2.2, 3.4).toFixed(2) + 's;--sw:' + rr(-30, 30).toFixed(0) + 'px;font-size:' + rr(34, 56).toFixed(0) + 'px;filter:hue-rotate(' + rr(0, 360).toFixed(0) + 'deg)">🎈</i>';
    } else if (sc === 'sunrise') {
      h += '<div class="rainbow"></div><i class="sun">☀️</i><i class="cloud">☁️</i>'; for (i = 0; i < 14; i++) h += '<i class="drop" style="left:' + rr(36, 64).toFixed(0) + '%;--dl:' + rr(0, .7).toFixed(2) + 's"></i>';
    }
    return h;
  }
  function showCheer(lastRight, done) {
    var all = O.cheers || []; if (!all.length) { done(); return; }
    var jokes = all.filter(function (c) { return c[2] === 'j'; });
    var kind = jokes.length && Math.random() < .25 ? 'j' : lastRight != null && Math.random() < .6 ? (lastRight ? 'r' : 'w') : 'g';
    var pool = all.filter(function (c) { return c[2] === kind && cheerLast.indexOf(c[0]) < 0; }); if (!pool.length) pool = all.filter(function (c) { return c[2] === kind; });
    var c = pick1(pool); cheerLast.push(c[0]); if (cheerLast.length > 10) cheerLast.shift();
    var scenes = (kind === 'j' ? ['stage'] : kind === 'r' ? ['burst', 'fireworks', 'disco', 'orbit', 'balloons', 'galaxy'] : kind === 'w' ? ['hearts', 'sunrise', 'orbit', 'galaxy'] : ['rocket', 'disco', 'orbit', 'lightning', 'burst', 'galaxy', 'balloons']).filter(function (x) { return x !== sceneLast || kind === 'j'; });
    var sc = pick1(scenes); sceneLast = sc;
    var moods = kind === 'j' ? ['happy', 'cool'] : kind === 'r' ? ['party', 'cool', 'strong'] : kind === 'w' ? ['think', 'happy', 'strong'] : ['happy', 'strong', 'cool', 'wow', 'party'];
    var ent = pick1(['bounce', 'spin', 'jump', 'wiggle', 'zoom', 'slide', 'flip']), idle = pick1(['dance', 'float', 'pulse', 'sway']);
    var li = 0, letters = c[1].split(' ').map(function (w) { return '<span class="w">' + w.split('').map(function (ch) { return '<span style="--i:' + (li++) + '">' + esc(ch) + '</span>'; }).join('') + '</span>'; }).join(' ');
    var d = document.createElement('div'); d.className = 'cheerpop k-' + kind + ' sc-' + sc;
    d.innerHTML = '<div class="cpscene">' + cheerScene(sc, kind) + '</div><div class="cpglow"></div><div class="cpin a-' + ent + '"><div class="cpidle i-' + idle + '">' + chippy(pick1(moods), 140) + '</div></div><div class="cpbub ' + kind + '">' + letters + '</div>' + (kind === 'j' ? '<div class="cppunch">' + esc(c[4]) + '</div>' : '') + '<div class="cpskip">Tippen zum Weitermachen</div>';
    document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); });
    if (kind === 'r' && sc !== 'fireworks') setTimeout(function () { confetti(70); }, 250);
    if (navigator.vibrate && kind === 'r') navigator.vibrate([15, 40, 15]);
    var closed = false, au = null, close = function () { if (closed) return; closed = true; if (au) try { au.pause(); } catch (e) {} if (window.speechSynthesis && S.voice === 'geraet') speechSynthesis.cancel(); d.classList.add('out'); setTimeout(function () { d.remove(); done(); }, 300); };
    var revealed = false, reveal = function () { if (revealed || closed) return; revealed = true; d.classList.add('punch'); if (navigator.vibrate) navigator.vibrate(20); };
    var tmo = setTimeout(close, kind === 'j' ? 6000 : 3000);
    if (kind === 'j') setTimeout(reveal, S.sound ? 4200 : 2600);
    d.onclick = function () { if (kind === 'j' && !revealed) { reveal(); clearTimeout(tmo); tmo = setTimeout(close, 2600); return; } clearTimeout(tmo); close(); };
    if (!S.sound) return;
    if (kind === 'j') {
      var finish = function () { clearTimeout(tmo); tmo = setTimeout(close, 1700); };
      if (S.voice === 'geraet' && window.speechSynthesis) {
        var uq = new SpeechSynthesisUtterance(c[1]), ua = new SpeechSynthesisUtterance(c[4]); uq.lang = ua.lang = 'de-DE';
        uq.onend = function () { setTimeout(function () { reveal(); speechSynthesis.speak(ua); }, 500); }; ua.onend = finish; speechSynthesis.speak(uq);
      } else {
        var vj = VOICES.some(function (x) { return x[0] === S.voice; }) && S.voice !== 'ki' ? S.voice : 'thorsten';
        au = new Audio('audio/' + vj + '/cheer/' + c[0] + '.m4a?v=3'); var aa = new Audio('audio/' + vj + '/cheer/' + c[0] + 'a.m4a?v=3');
        clearTimeout(tmo); tmo = setTimeout(close, 9000);
        au.onended = function () { setTimeout(function () { if (closed) return; reveal(); au = aa; aa.play().catch(finish); }, 550); };
        aa.onended = finish;
        setTimeout(function () { if (!closed) au.play().catch(function () {}); }, 300);
      }
      return;
    }
    if (S.voice === 'geraet' && window.speechSynthesis) {
      var ut = new SpeechSynthesisUtterance(c[1]), en = c[3] === 'en'; ut.lang = en ? 'en-US' : 'de-DE';
      var vs = speechSynthesis.getVoices().filter(function (v) { return (en ? /^en/i : /^de/i).test(v.lang); }); if (vs.length) ut.voice = vs[0]; speechSynthesis.speak(ut);
    } else {
      var v = VOICES.some(function (x) { return x[0] === S.voice; }) && S.voice !== 'ki' ? S.voice : 'thorsten';
      au = new Audio('audio/' + v + '/cheer/' + c[0] + '.m4a?v=3');
      au.onloadedmetadata = function () { if (isFinite(au.duration) && au.duration > 2) { clearTimeout(tmo); tmo = setTimeout(close, au.duration * 1000 + 900); } };
      setTimeout(function () { if (!closed) au.play().catch(function () {}); }, 280);
    }
  }
  function rnd(a) { var l = a.filter(function (x) { return S.name || x.indexOf('{n}') < 0; }); var x = l[Math.floor(Math.random() * l.length)] || a[0]; return x.replace(/\{n\}/g, esc(S.name || '')); }
  var MOT = {
    combo: { 3: ['3 richtig in Folge – du bist warm! 🔥', 'Hattrick! Weiter so ⚡'], 5: ['5er-Combo! Dein Gehirn cached gerade alles 🧠', '{n} ist on fire! 5 in Folge 🔥', 'Fünf am Stück – TLB-Hit-Rate: 100 % 😎'], 8: ['8 in Folge! Du bist schneller als ein TLB-Hit ⚡'], 10: ['10er-Combo!! Professor-Level erreicht 🎓', '{n}, das ist Wahnsinn – 10 am Stück! 🎓'], 15: ['15 am Stück – das ist Kernel-Modus! 👑'] },
    wrong: ['{n}, kein Problem – genau aus Fehlern lernt man am meisten 💡', 'Kopf hoch, {n}! Beim nächsten Mal sitzt die 💪', 'Fehler sind nur Page Faults – danach sitzt es im Speicher 💾', 'Kein Stress – falsche Fragen kommen gezielt wieder, bis sie sitzen 💪', 'Durchatmen. Lies die Erklärung – genau so lernt man 🌱', 'Auch Prozessoren brauchen manchmal einen Retry ↺'],
    half: ['Halbzeit! {ok} von {cnt} richtig – zieh durch! 🏃', 'Die Hälfte ist geschafft – {ok} Treffer bisher 💪', 'Halbzeit, {n}! {ok} von {cnt} richtig 🔥'],
    listened: ['Stark, {n}! Thema gehört – jetzt im Quiz festigen 🎯', 'Thema gehört! 🎧 Jetzt im Quiz festigen – so bleibt es hängen.', 'Podcast geschafft! Ein kurzes Quiz macht daraus echtes Wissen 🎯'],
    home: ['{n}, heute schon gelernt? Chippy wartet auf dich 😊', 'Schön, dass du da bist, {n}! 10 Minuten machen den Unterschied 🚀', 'Jede Frage heute ist ein Punkt weniger Prüfungsstress 📚', 'Kleine Schritte, großer Fortschritt – 10 Minuten reichen heute 🚀', 'Du lernst nicht für die Prüfung, du lernst, wie Computer wirklich denken 🧠', 'Der beste Zeitpunkt zu lernen war gestern. Der zweitbeste ist jetzt ⏰', 'Wiederholung schlägt Talent – und du wiederholst gerade 💪', 'Ein Kapitel nach dem anderen – genau wie ein Scheduler 😉']
  };
  function confetti(n) {
    cf.width = innerWidth * (devicePixelRatio || 1); cf.height = innerHeight * (devicePixelRatio || 1);
    var cols = ['#7c5cff', '#ff5fa2', '#ffb347', '#4cc9ff', '#2fd17c', '#ffd166'];
    for (var i = 0; i < (n || 120); i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, r: Math.random() * 6, c: cols[i % 6], s: 4 + Math.random() * 5, life: 1 });
    if (!cfRun) { cfRun = true; requestAnimationFrame(cfLoop); }
  }
  function cfLoop() {
    var d = devicePixelRatio || 1; cfx.setTransform(d, 0, 0, d, 0, 0); cfx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(function (p) { return p.life > 0 && p.y < innerHeight + 20; });
    parts.forEach(function (p) { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .15; p.life -= .006; cfx.save(); cfx.translate(p.x, p.y); cfx.rotate(p.r); cfx.globalAlpha = Math.min(1, p.life * 2); cfx.fillStyle = p.c; cfx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cfx.restore(); });
    if (parts.length) requestAnimationFrame(cfLoop); else { cfRun = false; cfx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function levelUp(l) {
    if (document.body.classList.contains('jobmode')) { sfx('lvl'); toast('⭐ XP-Stufe <b>' + l + '</b> erreicht!', 2600); return; }
    sfx('lvl'); confetti(180);
    var d = document.createElement('div'); d.className = 'levelup';
    d.innerHTML = '<div class="box cheer">' + chippy('party', 88) + '<div style="font-weight:900;color:#ffd166;letter-spacing:.15em;font-size:13px">LEVEL UP</div><div class="lv grad-text">' + l + '</div><p style="color:#d8d5f5;margin:10px 0 18px">Stark' + (S.name ? ', ' + esc(S.name) : '') + '! Du bist jetzt auf Level ' + l + '.</p><button class="btn main block">Weiter so 🚀</button></div>';
    document.body.appendChild(d); d.querySelector('button').onclick = function () { d.remove(); };
  }

  /* ================= Abzeichen ================= */
  var BADGES = [
    ['first', '🌱', 'Erste Schritte', 'Erste richtige Antwort', function () { return S.correct >= 1; }],
    ['test1', '📝', 'Testpilot', 'Ersten Test abgeschlossen', function () { return S.tests >= 1; }],
    ['perfect', '💯', 'Fehlerfrei', 'Einen Test ohne Fehler', function () { return S.perfect >= 1; }],
    ['combo10', '⚡', 'Combo-König', '10 richtige am Stück', function () { return S.bestCombo >= 10; }],
    ['streak3', '🔥', 'Dranbleiber', '3 Tage Serie', function () { return streak() >= 3; }],
    ['streak7', '🌋', 'Wochen-Held', '7 Tage Serie', function () { return streak() >= 7; }],
    ['q100', '🧠', 'Hundert', '100 Fragen beantwortet', function () { return S.answered >= 100; }],
    ['q500', '🏋️', 'Fleißig', '500 Fragen beantwortet', function () { return S.answered >= 500; }],
    ['q1000', '🦾', 'Unaufhaltsam', '1000 Fragen beantwortet', function () { return S.answered >= 1000; }],
    ['pod1', '🎧', 'Zuhörer', 'Ersten Podcast gehört', function () { return Object.keys(S.listen).some(function (k) { return S.listen[k] >= .9; }); }],
    ['pod10', '📻', 'Podcast-Fan', '10 Podcasts gehört', function () { return Object.keys(S.listen).filter(function (k) { return S.listen[k] >= .9; }).length >= 10; }],
    ['lvl5', '⭐', 'Level 5', 'Level 5 erreicht', function () { return lvlInfo(S.xp).lvl >= 5; }],
    ['lvl10', '🌟', 'Level 10', 'Level 10 erreicht', function () { return lvlInfo(S.xp).lvl >= 10; }],
    ['ch1', '👑', 'Kapitel-Meister', 'Ein Kapitel zu 90 % gemeistert', function () { return O.meta.some(function (m) { return O.chapters[m.n] && chapterProgress(m.n) >= .9; }); }],
    ['cpu', '🖥️', 'CPU-Profi', 'Kapitel 4–8 zu 80 %', function () { return [4, 5, 6, 7, 8].every(function (n) { return O.chapters[n] && chapterProgress(n) >= .8; }); }],
    ['mem', '💾', 'Speicher-Profi', 'Kapitel 13–21 zu 80 %', function () { return [13, 14, 15, 17, 18, 19, 20, 21].every(function (n) { return O.chapters[n] && chapterProgress(n) >= .8; }); }],
    ['night', '🦉', 'Nachteule', 'Nach 23 Uhr gelernt', function () { return !!S.flagNight; }],
    ['early', '🌅', 'Frühaufsteher', 'Vor 7 Uhr gelernt', function () { return !!S.flagEarly; }]
  ];
  function checkBadges() {
    var h = new Date().getHours(); if (h >= 23) S.flagNight = 1; if (h < 7) S.flagEarly = 1;
    BADGES.forEach(function (b) {
      if (!S.badges[b[0]] && b[4]()) { S.badges[b[0]] = Date.now(); save(); setTimeout(function () { toast(b[1] + ' Abzeichen freigeschaltet: <b>' + b[2] + '</b>', 3200); sfx('win'); }, 900); }
    });
  }

  /* ================= Bausteine ================= */
  function ring(pct, size, stroke, color, label) {
    var r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px"><svg width="' + size + '" height="' + size + '"><circle class="bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (color || 'url(#rg)') + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + c * (1 - Math.min(1, pct)) + '"/></svg><b>' + (label === undefined ? Math.round(pct * 100) + '%' : label) + '</b></div>';
  }
  function topBar() {
    var L = lvlInfo(S.xp), st = streak();
    return '<div class="top"><div class="lvl"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="5"/><circle cx="26" cy="26" r="22" fill="none" stroke="#ffd166" stroke-width="5" stroke-linecap="round" stroke-dasharray="138.2" stroke-dashoffset="' + 138.2 * (1 - L.cur / L.need) + '"/></svg><b>' + L.lvl + '</b></div>' +
      '<div class="top-mid"><small>Level ' + L.lvl + ' · ' + L.cur + ' / ' + L.need + ' XP</small><div class="xpbar"><i style="width:' + (L.cur / L.need * 100) + '%"></i></div></div>' +
      '<span class="chip fire ' + (st ? 'on' : '') + '">🔥 ' + st + '</span><span class="chip">⚡ ' + S.xp + '</span></div>';
  }
  function chapterRow(m) {
    var has = !!O.chapters[m.n], pr = has ? chapterProgress(m.n) : 0, ex = exChapters()[m.n];
    var exc = ex ? ' ex-' + ex.s : '', tag = ex ? '<i class="exbadge">' + (ex.s === 'done' ? '✓ ' + fmtP(ex.p) + ' P.' : ex.s === 'miss' ? '✗ verpasst' : '📝 Test') + '</i>' : '';
    return '<a class="ch ' + (has ? '' : 'locked') + exc + '" href="' + (has ? '#/k/' + m.n : 'javascript:void 0') + '"><div class="num" style="background:' + m.color + '">' + m.n + '</div><div class="meta"><b>' + esc(m.title) + '</b><small>' + esc(m.short) + '</small></div>' + tag +
      (has ? (pr >= .9 ? '<span class="crown">👑</span>' : '') + ring(pr, 46, 5, m.color) : '<small style="color:var(--faint)">folgt</small>') + '</a>';
  }
  function recommend() {
    /* nächstes sinnvolles Thema: erst hören, dann üben */
    for (var i = 0; i < O.meta.length; i++) {
      var n = O.meta[i].n, ch = O.chapters[n]; if (!ch) continue;
      for (var j = 0; j < ch.topics.length; j++) {
        var t = ch.topics[j];
        if (listenOf(n, t.id) < .9) return { n: n, t: t, mode: 'lernen', label: '🎧 Podcast hören' };
        if (mastery(n, t.id) < .67) return { n: n, t: t, mode: 'quiz', label: '🎯 Quiz üben' };
      }
    }
    return null;
  }

  /* ================= Ansichten ================= */
  function viewHome() {
    var gi = goalInfo(), g = gi.f, rec = recommend(), h = new Date().getHours();
    var hi = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
    var html = topBar() +
      '<div class="hero"><div class="row"><h1>' + hi + (S.name ? ', ' + esc(S.name) : '') + '! 👋</h1><p>' + (gi.done ? 'Tagesziel geschafft – stark! Jede weitere Frage festigt dein Wissen.' : 'Noch ' + gi.left + ' bis zu deinem Tagesziel.') + '</p></div>' +
      '<div class="goal">' + ring(g, 70, 8, '#ffd166', Math.round(g * 100) + '%') + '<div style="flex:1">' +
      (rec ? '<div style="font-size:13px;color:#d8d5f5;font-weight:700">Als Nächstes · Kapitel ' + rec.n + '</div><div style="font-weight:900;font-size:17px;margin:2px 0 10px">' + esc(rec.t.title) + '</div><a class="btn main block" href="#/k/' + rec.n + '/' + rec.mode + '/' + rec.t.id + '">' + rec.label + '</a>'
        : '<div style="font-weight:900">Alles gemeistert! 🏆</div>') + '</div></div></div>' + motCard() + '<a href="#/profil/einstellungen" class="histlink">' + histCard() + '</a>';
    var last = chLastAll(), started = O.meta.filter(function (m) { return O.chapters[m.n] && chapterProgress(m.n) > 0; })
      .sort(function (a, b) { return (last[b.n] || 0) - (last[a.n] || 0); });
    var rows_ = started.map(function (m) { return { d: last[m.n] || 0, h: chapterRow(m) }; });
    if (S.klAt) rows_.push({ d: S.klAt, h: klRow() });
    rows_.sort(function (a, b) { return b.d - a.d; });
    if (rows_.length) html += '<div class="sec-title"><h2>Weitermachen</h2></div><div class="chapters">' + rows_.slice(0, 4).map(function (x) { return x.h; }).join('') + '</div>';
    html += '<div class="sec-title"><h2>Alle Kapitel</h2><small>' + O.meta.length + ' Kapitel</small></div>' + chapterList();
    app.innerHTML = html;
  }
  function motCard() {
    var st = streak(), msg, mood = 'happy', allOpen = 0, best = null;
    O.meta.forEach(function (m) { var ch = O.chapters[m.n]; if (!ch || !chapterProgress(m.n)) return; ch.topics.forEach(function (t) { var c = pool(m.n, t.id).filter(function (it) { var r = S.q[it.id]; return r && r.b === 0; }).length; allOpen += c; if (c && (!best || c > best.c)) best = { n: m.n, t: t, c: c }; }); });
    var pushNudge = !S.pushOn && standalone() && ('PushManager' in window) && (S.pushNudge || '') !== today();
    if (pushNudge) { S.pushNudge = today(); msg = '🔔 Soll ich dich ans Lernen erinnern? <a href="#/profil/erinnerungen" style="color:#ffd166;text-decoration:underline">Push-Erinnerungen einschalten</a> – mit Streak-Schutz und süßen Sprüchen.'; mood = 'wow'; }
    else if (GAP >= 3) { msg = 'Willkommen zurück' + (S.name ? ', ' + esc(S.name) : '') + '! 👋 ' + GAP + ' Tage Pause – eine kurze Runde bringt dich sofort wieder rein.'; mood = 'wow'; }
    else if (st >= 2 && !goalInfo().done) { msg = '🔥 <b>' + st + ' Tage</b> in Folge – lass die Serie heute nicht reißen!'; mood = 'strong'; }
    else if (st >= 2) { msg = '🔥 <b>' + st + ' Tage</b> Streak und Tagesziel erreicht – du bist eine Lernmaschine!'; mood = 'cool'; }
    else if (best) { msg = '<b>' + best.c + '</b> Fragen in „' + esc(best.t.title) + '“ warten auf eine zweite Chance – die schaffst du jetzt!'; mood = 'strong'; }
    else msg = rnd(MOT.home);
    var acc = S.answered ? Math.round(S.correct / S.answered * 100) : 0;
    return '<div class="motcard home">' + chippy(mood, 62) + '<div><div>' + msg + '</div>' +
      (S.answered ? '<div class="motstats"><span>✅ ' + S.correct + ' richtig</span><span>🎯 ' + acc + ' % Treffer</span>' + (allOpen ? '<span>↻ ' + allOpen + ' zu wiederholen</span>' : '') + '</div>' : '') +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' + (best ? '<a class="btn sm" href="#/k/' + best.n + '/quiz/' + best.t.id + '">Fehler wiederholen ↻</a>' : '') + (S.rem ? '' : '<a class="btn sm" href="#/profil/erinnerungen">🔔 Erinnerungen</a>') + '</div></div></div>';
  }
  function chapterList() {
    var html = '', part = '';
    O.meta.forEach(function (m) { if (m.part !== part) { part = m.part; html += (html ? '</div>' : '') + '<div class="part-label">' + esc(part) + '</div><div class="chapters">'; } html += chapterRow(m); });
    html += '</div><div class="part-label">Prüfungsvorbereitung</div><div class="chapters">' + klRow();
    html += '</div>' + (O.soon.length ? '<div class="part-label">Demnächst</div><div class="chapters">' : '<div>') + O.soon.map(function (s) { return '<div class="ch locked"><div class="num" style="background:#3a3f6b">' + s.n + '</div><div class="meta"><b>' + esc(s.title) + '</b><small>wird ergänzt</small></div></div>'; }).join('') + '</div>';
    return html;
  }
  function viewChapters() { app.innerHTML = topBar() + '<div class="sec-title"><h2>Kapitel</h2></div>' + chapterList(); }
  function viewChapter(n, tab) {
    var ch = O.chapters[n], m = O.meta.filter(function (x) { return x.n === +n; })[0];
    if (!ch) { app.innerHTML = '<div class="empty">Kapitel nicht gefunden.</div>'; return; }
    tab = tab || sessionStorage.getItem('ostep-tab') || 'lernen';
    var pr = chapterProgress(n);
    var html = '<a class="back" href="#/">‹ Übersicht</a>' +
      '<div class="hero" style="background:linear-gradient(140deg,' + m.color + '55,var(--card) 70%)"><div class="row" style="display:flex;gap:14px;align-items:center"><div style="flex:1"><div style="font-size:13px;font-weight:900;color:#d8d5f5;letter-spacing:.1em">KAPITEL ' + n + '</div><h1>' + esc(m.title) + '</h1><p>' + esc(m.short) + '</p></div>' + ring(pr, 78, 8, '#ffd166') + '</div></div>' +
      '<div class="seg' + (TERMS(n) ? ' three' : '') + '"><button data-tab="lernen" class="' + (tab === 'lernen' ? 'on' : '') + '">🎧 Lernen</button>' + (TERMS(n) ? '<button data-tab="begriffe" class="' + (tab === 'begriffe' ? 'on' : '') + '">📖 Begriffe</button>' : '') + '<button data-tab="quiz" class="' + (tab === 'quiz' ? 'on' : '') + '">🎯 Quiz</button></div><div class="topics">';
    if ((tab === 'begriffe' && !TERMS(n)) || tab === 'merken') tab = 'lernen';
    if (tab !== 'begriffe') ch.topics.forEach(function (t, i) {
      var ma = mastery(n, t.id), li = listenOf(n, t.id), dur = (tmOf(S.voice, kid(n) + '-' + t.id) || tmOf('thorsten', kid(n) + '-' + t.id) || {}).d;
      if (tab === 'lernen') html += '<a class="topic" href="#/k/' + n + '/lernen/' + t.id + '"><div class="ic">' + t.icon + '</div><div class="meta"><b>' + esc(t.title) + '</b><small>' + (dur ? '🎧 ' + fmt(dur) + ' · ' : '') + t.segs.length + ' Abschnitte' + (li >= .9 ? ' · ✓ gehört' : '') + '</small><div class="mini-bar listen"><i style="width:' + Math.min(100, li * 100) + '%"></i></div></div><span style="font-size:22px">' + (li >= .9 ? '✅' : '▶️') + '</span></a>';
      else html += '<a class="topic" href="#/k/' + n + '/quiz/' + t.id + '"><div class="ic">' + t.icon + '</div><div class="meta"><b>' + esc(t.title) + '</b><small>' + Math.round(ma * 100) + ' % gemeistert · ' + seenCount(n, t.id) + '/' + pool(n, t.id).length + ' Fragen gesehen</small><div class="mini-bar"><i style="width:' + ma * 100 + '%"></i></div></div><span style="font-size:22px">' + (ma >= .9 ? '👑' : '🎯') + '</span></a>';
    });
    html += '</div>';
    if (tab === 'begriffe') html += termCards(n);
    if (tab === 'lernen' && MERK(n)) html += '<a class="big-quiz merk-btn" href="#/k/' + n + '/merken"><div class="ic">💡</div><div style="flex:1"><b style="font-size:17px">Merksätze des Kapitels</b><div style="color:#d8d5f5;font-size:13px;font-weight:600">' + MERK(n).length + ' wichtige Merksätze mit Erklärung – ideal nach dem Lernen</div></div><span style="font-size:22px">›</span></a>';
    if (tab === 'lernen' && PDFS[n]) html += '<a class="big-quiz pdf-btn" href="#" data-pdf="' + n + '"><div class="ic">🗺️</div><div style="flex:1"><b style="font-size:17px">Übersicht als PDF</b><div style="color:#d8d5f5;font-size:13px;font-weight:600">Alles aus Kapitel ' + n + ' als Grafik – ansehen &amp; speichern</div></div><span style="font-size:22px">⤓</span></a>';
    if (tab === 'lernen' && FPDFS[n]) html += '<a class="big-quiz pdf-btn fpdf-btn" href="#" data-pdf="' + n + '" data-kind="f"><div class="ic">🧮</div><div style="flex:1"><b style="font-size:17px">Formeln als PDF</b><div style="color:#d8d5f5;font-size:13px;font-weight:600">Alle Formeln aus Kapitel ' + n + ' mit Buch-Beispiel</div></div><span style="font-size:22px">⤓</span></a>';
    if (tab === 'quiz') {
      var tot = ch.topics.reduce(function (a, t) { return a + pool(n, t.id).length; }, 0);
      html += careerCard(n);
      if (CODEQ(n)) html += '<a class="big-quiz code-btn" href="#/k/' + n + '/quiz/code"><div class="ic">💻</div><div style="flex:1"><b style="font-size:17px">Code-Test</b><div style="color:#d8d5f5;font-size:13px;font-weight:600">' + codeItems(n).length + ' Aufgaben mit Code aus dem Buch – jede Zeile antippbar</div></div><span style="font-size:22px">›</span></a>';
      html += '<a class="big-quiz" href="#/k/' + n + '/quiz/alle"><div class="ic">🏆</div><div style="flex:1"><b style="font-size:17px">Großes Kapitel-Quiz</b><div style="color:#d8d5f5;font-size:13px;font-weight:600">20 Fragen aus allen ' + tot + ' Fragen des Kapitels</div></div><span style="font-size:22px">›</span></a>';
    } else if (tab === 'lernen') html += '<p style="color:var(--dim);font-size:13px;text-align:center;margin-top:16px">Tipp: Erst den Podcast hören, dann im Quiz festigen. 🎧 → 🎯</p>';
    app.innerHTML = html;
    var hero_ = $('.hero'); if (hero_) hero_.insertAdjacentHTML('afterend', '<div class="offl" id="offl" data-n="' + n + '" hidden></div>');
    offlinePrep(n); offlineBadge();
    $$('.seg button').forEach(function (b) { b.onclick = function () { sessionStorage.setItem('ostep-tab', b.dataset.tab); sfx('tap'); viewChapter(n, b.dataset.tab); }; });
    $$('.pdf-btn').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); sfx('tap'); openPdf(b.dataset.pdf, b.dataset.kind || ''); }; });
    if (tab === 'begriffe') animateTerms(n);
  }
  /* ---------- Fachbegriffe: Grafik in Endlosschleife (wie ein GIF) + Text ---------- */
  function MERK(n) { return (O.merk || {})[n] || null; }
  var PDFS = { 2: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 13: 1, 14: 1, 15: 1, 17: 1, 18: 1, 19: 1, 20: 2, 21: 2, 22: 1, 26: 1, 27: 1, 28: 1, 30: 1, 31: 1, 32: 1, 36: 1 }, FPDFS = { 2: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 13: 1, 14: 1, 15: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 26: 1, 27: 1, 28: 1, 30: 1, 31: 1, 32: 1, 36: 1 };   /* FPDFS: Formel-Übersicht pdf/kNNf.pdf */
    /* Übersichts-PDF je Kapitel: pdf/kNN.pdf + Vorschau pdf/kNN.png (?v=) */
  /* Vorschau-Fenster: Bild mit Zoom (Pinch, Doppeltipp, +/−), Schließen, PDF speichern */
  function openPdf(n, kind) {
    closePdf(); kind = kind || '';
    var v = (kind ? FPDFS : PDFS)[n], base = 'pdf/k' + n + kind, url = base + '.pdf?v=' + v, name = 'OSTEP-Kapitel-' + n + (kind ? '-Formeln' : '-Uebersicht') + '.pdf';
    var d = document.createElement('div'); d.className = 'pdfview'; d.id = 'pdfview';
    d.innerHTML = '<div class="pdfbar"><button class="pdfx" aria-label="Schließen">✕</button><b>Kapitel ' + n + (kind ? ' · Formeln' : ' · Übersicht') + '</b>' +
      '<button class="pdfz" data-z="-1" aria-label="Verkleinern">−</button><button class="pdfz" data-z="1" aria-label="Vergrößern">+</button></div>' +
      '<div class="pdfscroll"><img alt="Kapitel ' + n + '" src="' + base + '.png?v=' + v + '"></div>' +
      '<div class="pdffoot"><button class="pdfdl">⤓ PDF speichern</button></div>';
    document.body.appendChild(d); document.body.classList.add('noscroll');
    var sc = d.querySelector('.pdfscroll'), img = d.querySelector('img'), z = 1;
    function setZ(nz, cx, cy) {
      nz = Math.max(1, Math.min(6, nz));
      cx = cx == null ? sc.clientWidth / 2 : cx; cy = cy == null ? sc.clientHeight / 2 : cy;
      var fx = (sc.scrollLeft + cx) / img.offsetWidth, fy = (sc.scrollTop + cy) / img.offsetHeight;
      z = nz; img.style.width = (z * 100) + '%';
      sc.scrollLeft = fx * img.offsetWidth - cx; sc.scrollTop = fy * img.offsetHeight - cy;
    }
    d.querySelector('.pdfx').onclick = closePdf;
    $$('.pdfz', d).forEach(function (b) { b.onclick = function () { setZ(z * (b.dataset.z > 0 ? 1.6 : 1 / 1.6)); }; });
    var last = 0, pinch = null;
    sc.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        var a = e.touches[0], b = e.touches[1], r = sc.getBoundingClientRect();
        pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: z, cx: (a.clientX + b.clientX) / 2 - r.left, cy: (a.clientY + b.clientY) / 2 - r.top };
        e.preventDefault();
      } else if (e.touches.length === 1) {
        var t = Date.now(), r2 = sc.getBoundingClientRect();
        if (t - last < 300) { setZ(z > 1.5 ? 1 : 3, e.touches[0].clientX - r2.left, e.touches[0].clientY - r2.top); e.preventDefault(); }
        last = t;
      }
    }, { passive: false });
    sc.addEventListener('touchmove', function (e) {
      if (pinch && e.touches.length === 2) {
        var a = e.touches[0], b = e.touches[1];
        setZ(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, pinch.cx, pinch.cy); e.preventDefault();
      }
    }, { passive: false });
    sc.addEventListener('touchend', function (e) { if (e.touches.length < 2) pinch = null; });
    d.querySelector('.pdfdl').onclick = function () {
      var btn = this; btn.textContent = 'Lädt …';
      fetch(url).then(function (r) { return r.blob(); }).then(function (blob) {
        var file = new File([blob], name, { type: 'application/pdf' });
        btn.textContent = '⤓ PDF speichern';
        if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: name }).catch(function () {});
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      }).catch(function () { btn.textContent = '⤓ PDF speichern'; toast('Download fehlgeschlagen – Internet prüfen'); });
    };
  }
  function closePdf() { var d = $('#pdfview'); if (d) d.remove(); document.body.classList.remove('noscroll'); }
  function viewMerk(n) {
    if (!MERK(n)) { viewChapter(n); return; }
    var m = O.meta.filter(function (x) { return x.n === +n; })[0];
    app.innerHTML = '<a class="back" href="#/k/' + n + '">‹ Kapitel ' + n + '</a><h1 style="font-size:24px;font-weight:900;margin:4px 2px 4px">💡 Merksätze</h1><div style="color:#c9c3ff;font-weight:800;margin:0 2px 10px">Kapitel ' + n + ' · ' + esc(m ? m.title : '') + '</div>' + merkCards(n);
    animateSvgs($$('.merk svg.vis'), function (s) { return MERK(n)[+s.dataset.m][4]; });
  }
  function merkCards(n) {
    var ch = O.chapters[n];
    return '<p class="merk-lead">Die wichtigsten Merksätze aus Kapitel ' + n + ' – ideal zum Wiederholen nach dem Lernen. Tippe auf einen Satz für die Erklärung.</p><div class="merks">' + MERK(n).map(function (m, i) {
      var t = ch.topics.filter(function (x) { return x.id === m[2]; })[0];
      return '<details class="merk"' + (i === 0 ? ' open' : '') + '><summary><span class="mn">' + (i + 1) + '</span><span class="ms">' + md(m[0]).replace(/^<p>|<\/p>$/g, '') + '</span></summary>' +
        '<div class="mx">' + (m[4] ? '<div class="mstage"><svg class="vis" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" data-m="' + i + '"></svg></div>' : '') + md(m[1]) + '<a class="tlink" href="#/k/' + n + '/text/' + m[2] + '/' + (m[3] || 0) + '">📄 ' + esc(t ? t.title : 'Lerntext') + ' nachlesen ›</a></div></details>';
    }).join('') + '</div>';
  }
  function TERMS(n) { return (O.terms || {})[n] || null; }
  var TERM_RAF = 0, TERM_OBS = null;
  function stopTerms() { cancelAnimationFrame(TERM_RAF); TERM_RAF = 0; if (TERM_OBS) { TERM_OBS.disconnect(); TERM_OBS = null; } }
  function termCards(n) {
    return '<div class="terms">' + TERMS(n).map(function (x, i) {
      return '<article class="term" id="term-' + i + '"><div class="tstage"><svg class="vis" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" data-i="' + i + '"></svg></div>' +
        '<div class="tbody"><h3>' + esc(x.t) + '</h3><small>' + esc(x.d) + '</small><div class="ttext">' + md(x.e) + '</div>' +
        '<a class="tlink" href="#/k/' + n + '/text/' + x.k + '/' + (x.s || 0) + '">📄 Im Lerntext nachlesen ›</a></div></article>';
    }).join('') + '</div>';
  }
  function animateTerms(n) { var list = TERMS(n); animateSvgs($$('.term svg.vis'), function (s) { return list[+s.dataset.i].v; }); }
  /* Grafiken in Endlosschleife abspielen (wie ein GIF), nur solange sichtbar */
  function animateSvgs(svgs, getV) {
    stopTerms();
    var vis = [], t0 = performance.now();
    svgs.forEach(function (s, k) { s.dataset.k = k; vis[k] = false; OSTEP_VIS.render(s, getV(s), 1, 0); });
    if ('IntersectionObserver' in window) {
      TERM_OBS = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[+e.target.dataset.k] = e.isIntersecting; }); }, { rootMargin: '60px' });
      svgs.forEach(function (s) { TERM_OBS.observe(s); });
    } else svgs.forEach(function (s, k) { vis[k] = true; });
    var LOOP = 6200, PLAY = 4300, last = 0;
    (function frame(now) {
      TERM_RAF = requestAnimationFrame(frame);
      if (now - last < 33) return; last = now;
      var tt = (now - t0) % LOOP, p = Math.min(1, tt / PLAY);
      svgs.forEach(function (s, k) { if (vis[k]) OSTEP_VIS.render(s, getV(s), p, (now - t0) / 1000); });
    })(t0);
  }
  function fmtDur(sec) { sec = Math.round(sec || 0); if (sec < 60) return sec + ' s'; var m = Math.round(sec / 60); if (m < 60) return m + ' Min.'; return Math.floor(m / 60) + ' Std. ' + (m % 60) + ' Min.'; }
  function topicStats(n, t) {
    var tm = (S.time || {})[n + '-' + t.id] || { l: 0, q: 0 }, pl = pool(n, t.id), seen = 0, ans = 0, cor = 0;
    pl.forEach(function (it) { var r = S.q[it.id]; if (r) { seen++; ans += r.n || 0; cor += r.c || 0; } });
    return { l: tm.l || 0, q: tm.q || 0, tot: (tm.l || 0) + (tm.q || 0), seen: seen, size: pl.length, acc: ans ? cor / ans : null, ma: mastery(n, t.id) };
  }
  function profHead() {
    var L = lvlInfo(S.xp);
    return '<div class="profhead">' + chippy(streak() >= 3 ? 'cool' : 'happy', 74) + '<div style="flex:1;min-width:0"><div class="pname">' + (S.name ? esc(S.name) : 'Dein Profil') + '</div><div class="psub">Level ' + L.lvl + ' · ' + S.xp + ' XP · 🔥 ' + streak() + ' Tage</div><div class="xpbar"><i style="width:' + Math.round(L.cur / L.need * 100) + '%"></i></div></div></div>';
  }
  function viewProfile(sub) {
    var back = '<a class="back" href="#/profil">‹ Profil</a>';
    if (sub === 'erfolge') { app.innerHTML = back + badgesHtml(); return; }
    if (sub === 'erinnerungen') { app.innerHTML = back + remSection(); bindRem(); return; }
    if (sub === 'einstellungen') { app.innerHTML = back + settingsHtml(); bindSettings(); return; }
    if (sub === 'stats') { app.innerHTML = back + statsHtml(); return; }
    if (sub === 'noten') { app.innerHTML = back + gradesHtml(); return; }
    if (sub === 'sync') { app.innerHTML = back + syncHtml(); bindSync(); return; }
    if (sub === 'tests') { app.innerHTML = back + examsHtml(); bindExams(); return; }
    var tot = 0, today0 = (S.dayTime || {})[today()] || 0; Object.keys(S.time || {}).forEach(function (k) { tot += (S.time[k].l || 0) + (S.time[k].q || 0); });
    var got = BADGES.filter(function (b) { return S.badges[b[0]]; }).length;
    app.innerHTML = topBar() + profHead() +
      '<div class="card namecard"><label for="pname">Wie dürfen Chippy und die Erinnerungen dich nennen?</label><div class="numrow" style="padding:2px 12px"><input id="pname" type="text" maxlength="24" autocomplete="given-name" placeholder="Dein Vorname" value="' + esc(S.name || '') + '"><button class="btn sm main" id="psave">Speichern</button></div></div>' +
      '<div class="stat-grid"><div><b>' + fmtDur(today0) + '</b><small>heute gelernt</small></div><div><b>' + fmtDur(tot) + '</b><small>gesamt</small></div><div><b>' + (S.answered ? Math.round(S.correct / S.answered * 100) : 0) + '%</b><small>Trefferquote</small></div></div>' +
      gradeCard() + examCard(true) +
      '<div class="menu">' +
      '<a href="#/profil/noten"><span>🎓</span><div><b>Noten & Quiz-Übersicht</b><small>alle 20-Fragen-Quizze und deine Gesamtnote</small></div>›</a>' +
      '<a href="#/profil/stats"><span>📊</span><div><b>Fortschritt & Analytics</b><small>Lernzeit, Noten, Zeit pro Thema und Kapitel</small></div>›</a>' +
      '<a href="#/profil/erfolge"><span>🏆</span><div><b>Erfolge</b><small>' + got + ' von ' + BADGES.length + ' Abzeichen</small></div>›</a>' +
      '<a href="#/profil/sync"><span>🔄</span><div><b>Geräte-Sync</b><small>' + syncSub() + '</small></div>›</a>' +
      '<a href="#/profil/erinnerungen"><span>🔔</span><div><b>Erinnerungen</b><small>Lernzeiten, Streak-Warnung, Kalender</small></div>›</a>' +
      '<a href="#/profil/einstellungen"><span>⚙️</span><div><b>Einstellungen & Farbstil</b><small>Tagesziel & Verlauf, 5 Farbstile, Stimme, Töne</small></div>›</a></div>';
    $('#psave').onclick = function () { var v = $('#pname').value.trim().slice(0, 24); S.name = v || null; save(); sfx('win'); toast(v ? '👋 Hallo ' + esc(v) + '! Chippy merkt sich deinen Namen.' : 'Name entfernt'); viewProfile(); };
    $('#pname').onkeydown = function (e) { if (e.key === 'Enter') $('#psave').click(); };
  }
  function chQuizzes() { return (S.hist || []).filter(function (h) { return h.tid === 'alle'; }); }
  function gnum(h) { return parseFloat(grade(h.ok / h.total).replace(',', '.')); }
  function overall() { var q = chQuizzes(); if (!q.length) return null; var g = q.reduce(function (a, h) { return a + gnum(h); }, 0) / q.length; return { g: g, n: q.length, pct: q.reduce(function (a, h) { return a + h.ok / h.total; }, 0) / q.length }; }
  function gcolor(g) { return g <= 1.7 ? '#7ff0b2' : g <= 2.7 ? '#ffd166' : g <= 4 ? '#ffb347' : '#ff8a95'; }
  function gradeCard() {
    var o = overall();
    return '<a class="gradecard" href="#/profil/noten"><div><small>🎓 Gesamtnote</small><b class="gv" style="color:' + (o ? gcolor(o.g) : 'var(--dim)') + '">' + (o ? o.g.toFixed(1).replace('.', ',') : '–') + '</b></div><div style="flex:1;font-size:13.5px;font-weight:700;color:#d8d5f5">' +
      (o ? 'Durchschnitt aus <b>' + o.n + '</b> Kapitelquiz' + (o.n === 1 ? '' : 'zen') + ' · Ø ' + Math.round(o.pct * 100) + ' % richtig' : 'Mach ein großes 20-Fragen-Kapitelquiz, um deine erste Note zu bekommen.') + '</div><span>›</span></a>';
  }
  function gradesHtml() {
    var q = chQuizzes().slice().reverse(), o = overall();
    var html = '<h1 style="font-size:24px;font-weight:900;margin:4px 2px 10px">🎓 Noten</h1>' + gradeCard().replace('<a class="gradecard" href="#/profil/noten">', '<div class="gradecard">').replace(/<span>›<\/span><\/a>$/, '</div>');
    if (!q.length) return html + '<div class="empty">Noch keine Kapitelquizze. Im Kapitel unter 🎯 Quiz → „Großes Kapitel-Quiz“ starten.</div>';
    var by = {}; chQuizzes().forEach(function (h) { (by[h.n] = by[h.n] || []).push(h); });
    html += '<div class="sec-title"><h2>Pro Kapitel</h2></div><div class="card" style="display:grid;gap:8px">' + Object.keys(by).sort(function (a, b) { return a - b; }).map(function (n) {
      var l = by[n], g = l.reduce(function (a, h) { return a + gnum(h); }, 0) / l.length, best = Math.min.apply(null, l.map(gnum)), m = O.meta.filter(function (x) { return x.n === +n; })[0];
      return '<div class="grow"><div class="num" style="background:' + (m ? m.color : '#7c5cff') + '">' + n + '</div><div style="flex:1;min-width:0"><b>' + esc(m ? m.title : 'Kapitel ' + n) + '</b><small>' + l.length + '× angetreten · beste Note ' + String(best.toFixed(1)).replace('.', ',') + '</small></div><b style="font-size:20px;color:' + gcolor(g) + '">' + g.toFixed(1).replace('.', ',') + '</b></div>';
    }).join('') + '</div><div class="sec-title"><h2>Alle Quizze</h2><small>' + q.length + '</small></div><div class="card" style="display:grid;gap:8px">' + q.map(function (h) {
      var d = new Date(h.d), g = grade(h.ok / h.total);
      return '<div class="grow"><div style="flex:1;min-width:0"><b>Kapitel ' + h.n + '</b><small>' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + h.ok + '/' + h.total + ' · ' + Math.round(h.ok / h.total * 100) + ' %' + (h.sec ? ' · ' + fmtDur(h.sec) : '') + '</small></div><b style="font-size:20px;color:' + gcolor(parseFloat(g.replace(',', '.'))) + '">' + g + '</b></div>';
    }).join('') + '</div>';
    return html;
  }
  /* ---------- Uni-Tests: Punkte 0–10, Ziel Schnitt 6 · Punkte später nachtragen · verpasste Tests zählen nicht ---------- */
  var EX_GOAL = 6, EX_MAX = 10;
  function exAll() { return Object.keys(S.exams || {}).map(function (k) { return S.exams[k]; }).filter(function (e) { return e && !e.del; }).sort(function (a, b) { return (a.c || a.u) - (b.c || b.u); }); }
  function graded(e) { return !e.miss && typeof e.p === 'number'; }
  function fmtP(x) { return (Math.round(x * 100) / 100).toString().replace('.', ','); }
  function exStats() {
    var all = exAll(), miss = all.filter(function (e) { return e.miss; }).length, l = all.filter(graded), sum = l.reduce(function (a, e) { return a + e.p; }, 0), k = l.length;
    var tot = Math.max(S.examTotal || 0, all.length) - miss;   /* verpasste Tests zählen nicht mit */
    var o = { all: all, l: l, k: k, sum: sum, avg: k ? sum / k : null, tot: tot, miss: miss, planned: all.length - k - miss };
    if (tot > k) { o.rem = tot - k; o.need = (EX_GOAL * tot - sum) / o.rem; }
    else if (S.examTotal && tot <= k) o.done = true;
    o.next = Math.max(0, EX_GOAL * (k + 1) - sum);
    return o;
  }
  /* Kapitel → Status aus den Tests: 'done' (bewertet) > 'next' (offen) > 'miss' (verpasst) */
  function exChapters() {
    var m = {}, rank = { miss: 1, next: 2, done: 3 };
    exAll().forEach(function (e) {
      var st = graded(e) ? { s: 'done', p: e.p } : e.miss ? { s: 'miss' } : { s: 'next' };
      (e.ch || []).forEach(function (n) { if (!m[n] || rank[st.s] > rank[m[n].s] || (st.s === 'done' && m[n].s === 'done')) m[n] = st; });
    });
    return m;
  }
  function needTxt(o) {
    if (o.done) return o.avg >= EX_GOAL ? '✅ Alle Tests geschrieben – Ziel geschafft!' : '❌ Alle Tests geschrieben – Schnitt unter ' + EX_GOAL;
    if (o.rem) {
      if (o.need <= 0) return '✅ Ziel sicher – egal, wie die restlichen ' + o.rem + ' Tests laufen';
      if (o.need > EX_MAX) return '⚠️ Rechnerisch nicht mehr erreichbar (nötig wären Ø ' + fmtP(o.need) + ' Punkte)';
      return 'In ' + (o.rem === 1 ? 'deinem nächsten Test' : 'den restlichen <b>' + o.rem + '</b> Tests') + ' brauchst du ' + (o.rem === 1 ? 'mindestens' : 'im Schnitt') + ' <b>' + fmtP(Math.ceil(o.need * 100) / 100) + ' Punkte</b>';
    }
    if (!o.all.length) return 'Leg deinen ersten Test an – Ziel: Schnitt ' + EX_GOAL + ' Punkte';
    return o.next > EX_MAX ? '⚠️ Mit dem nächsten Test allein nicht auf Ø ' + EX_GOAL : 'Nächster Test: mindestens <b>' + fmtP(o.next) + ' Punkte</b>, damit dein Schnitt ≥ ' + EX_GOAL + ' bleibt';
  }
  function exColor(a) { return a == null ? 'var(--dim)' : a >= 8 ? '#7ff0b2' : a >= EX_GOAL ? '#ffd166' : a >= 5 ? '#ffb347' : '#ff8a95'; }
  function examCard(link) {
    var o = exStats();
    return (link ? '<a class="gradecard examcard" href="#/profil/tests">' : '<div class="gradecard examcard">') +
      '<div><small>📝 Uni-Tests</small><b class="gv" style="color:' + exColor(o.avg) + '">' + (o.avg == null ? '–' : fmtP(Math.round(o.avg * 100) / 100)) + '</b><small style="color:var(--dim)">Ziel ' + EX_GOAL + ' / ' + EX_MAX + '</small></div>' +
      '<div style="flex:1;font-size:13.5px;font-weight:700;color:#d8d5f5">' + needTxt(o) + '</div>' + (link ? '<span>›</span></a>' : '</div>');
  }
  function chPick(id, on) { on = on || []; return '<div class="chpick" id="' + id + '">' + O.meta.map(function (m) { return '<button type="button" data-n="' + m.n + '" class="' + (on.indexOf(m.n) >= 0 ? 'on' : '') + '" style="--c:' + m.color + '">' + m.n + '</button>'; }).join('') + '</div>'; }
  function missToggle(cls, on) { return '<button type="button" class="exmiss ' + cls + (on ? ' on' : '') + '">' + (on ? '✗ Verpasst – zählt nicht' : 'Test verpasst?') + '</button>'; }
  function examsHtml() {
    var o = exStats(), cm = exChapters();
    var bar = o.avg == null ? '' : '<div class="exbar"><i style="width:' + Math.min(100, o.avg / EX_MAX * 100) + '%;background:' + exColor(o.avg) + '"></i><span style="left:' + EX_GOAL / EX_MAX * 100 + '%"></span></div>';
    var html = '<h1 style="font-size:24px;font-weight:900;margin:4px 2px 10px">📝 Uni-Tests</h1>' + examCard(false) + bar;
    /* neuer Test: zum Ausklappen */
    html += '<button class="exopen" id="exopen" aria-expanded="' + (o.all.length ? 'false' : 'true') + '"><span class="plus">＋</span><b>Test hinzufügen</b><span class="chev">›</span></button>' +
      '<div class="card exform exnew" id="exnew"' + (o.all.length ? ' hidden' : '') + '>' +
      '<label>Name (optional)</label><div class="numrow"><input id="exname" type="text" maxlength="40" placeholder="z. B. Test ' + (o.all.length + 1) + '"></div>' +
      '<label>Welche Kapitel kommen dran?</label>' + chPick('exch') +
      '<label>Punkte (0–10) – kannst du auch später eintragen</label><div class="numrow"><input id="expts" type="text" inputmode="decimal" placeholder="leer lassen, wenn noch offen"><span class="unit">/ 10</span></div>' +
      missToggle('newmiss', false) +
      '<button class="btn main block" id="exadd">Test speichern</button></div>';
    if (o.all.length) html += '<div class="sec-title"><h2>Deine Tests</h2><small>' + o.k + ' bewertet' + (o.planned ? ' · ' + o.planned + ' offen' : '') + (o.miss ? ' · ' + o.miss + ' verpasst' : '') + '</small></div><div class="card" style="display:grid;gap:12px">' + o.all.map(function (e, i) {
      var nm = esc(e.name || ('Test ' + (i + 1))), chs = e.ch && e.ch.length ? 'Kapitel ' + e.ch.join(', ') : 'keine Kapitel gewählt';
      var right = graded(e) ? '<b style="font-size:20px;color:' + exColor(e.p) + '">' + fmtP(e.p) + '</b>'
        : e.miss ? '<span class="exmisstag">✗ verpasst</span>'
        : '<div class="numrow expin"><input type="text" inputmode="decimal" placeholder="Punkte" data-id="' + e.id + '"><button class="btn sm main exsave" data-id="' + e.id + '">OK</button></div>';
      return '<div class="exrow' + (e.miss ? ' missed' : '') + '"><div class="grow"><div style="flex:1;min-width:0"><b>' + nm + '</b><small>' + chs + '</small></div>' + right +
        '<button class="exedit" data-id="' + e.id + '" aria-label="Bearbeiten">✏️</button><button class="exdel" data-id="' + e.id + '" aria-label="Löschen">🗑️</button></div>' +
        '<div class="exform exeditform" data-id="' + e.id + '" hidden><label>Name</label><div class="numrow"><input class="efname" type="text" maxlength="40" value="' + esc(e.name || '') + '" placeholder="Test ' + (i + 1) + '"></div>' +
        '<label>Kapitel</label>' + chPick('efch-' + e.id, e.ch || []) +
        '<label>Punkte (0–10, leer = noch offen)</label><div class="numrow"><input class="efpts" type="text" inputmode="decimal" value="' + (graded(e) ? fmtP(e.p) : '') + '"><span class="unit">/ 10</span></div>' +
        missToggle('efmiss', !!e.miss) +
        '<div style="display:flex;gap:8px"><button class="btn sm efcancel" data-id="' + e.id + '" style="flex:1">Abbrechen</button><button class="btn sm main efsave" data-id="' + e.id + '" style="flex:2">Änderungen speichern</button></div></div></div>';
    }).join('') + '</div>';
    html += '<div class="card exform"><b>Tests im Semester insgesamt</b><small>Optional – wenn noch nicht alle Tests angelegt sind, rechne ich mit dieser Zahl. Verpasste Tests werden abgezogen.</small>' +
      '<div class="numrow"><input id="extot" type="number" inputmode="numeric" min="0" max="50" placeholder="z. B. 8" value="' + (S.examTotal || '') + '"><span class="unit">Tests</span></div></div>';
    if (Object.keys(cm).length) html += '<div class="sec-title"><h2>Kapitel in Tests</h2></div><div class="card exleg">' + O.meta.map(function (m) { var st = cm[m.n]; return '<span class="exch ' + (st ? st.s : 'none') + '" style="--c:' + m.color + '">' + m.n + '</span>'; }).join('') +
      '<div class="exlegtxt"><span class="exch done">✓</span> im Test dran · <span class="exch next">•</span> kommt im offenen Test · <span class="exch miss">✗</span> verpasst</div></div>';
    return html;
  }
  function parseP(v) { var p = parseFloat(String(v).replace(',', '.')); return p >= 0 && p <= EX_MAX ? Math.round(p * 100) / 100 : null; }
  function exPut(e) { if (!e.c && !e.del) e.c = e.u || Date.now(); e.u = Date.now(); S.exams = S.exams || {}; S.exams[e.id] = e; save(); syncSoon(1500); viewProfile('tests'); }
  function bindExams() {
    var sel = {};
    $('#exopen').onclick = function () { sfx('tap'); var f = $('#exnew'); f.hidden = !f.hidden; this.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('#exname').focus(); };
    $$('.exmiss').forEach(function (b) { b.onclick = function () { sfx('tap'); var on = !b.classList.contains('on'); b.classList.toggle('on', on); b.textContent = on ? '✗ Verpasst – zählt nicht' : 'Test verpasst?'; }; });
    $$('#exch button').forEach(function (b) { b.onclick = function () { sfx('tap'); sel[b.dataset.n] = !sel[b.dataset.n]; b.classList.toggle('on', !!sel[b.dataset.n]); }; });
    $('#extot').onchange = function () { var v = parseInt(this.value, 10); S.examTotal = v > 0 ? Math.min(50, v) : 0; save(); syncSoon(1500); viewProfile('tests'); };
    $('#exadd').onclick = function () {
      var miss = $('.newmiss').classList.contains('on'), raw = String($('#expts').value).trim(), p = raw && !miss ? parseP(raw) : null;
      if (raw && !miss && p == null) { $('#expts').classList.add('err'); toast('Punkte von 0 bis 10 – oder leer lassen'); return; }
      var ch = Object.keys(sel).filter(function (n) { return sel[n]; }).map(Number).sort(function (a, b) { return a - b; });
      var id = 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), e = { id: id, c: Date.now(), name: $('#exname').value.trim().slice(0, 40), ch: ch };
      if (miss) e.miss = true; else if (p != null) e.p = p;
      sfx('win'); toast(miss ? '✗ Verpasster Test eingetragen – zählt nicht' : p == null ? '📝 Test angelegt – Punkte später eintragen' : '📝 Test gespeichert'); exPut(e);
    };
    $$('.exsave').forEach(function (b) { b.onclick = function () {
      var inp = $('input[data-id="' + b.dataset.id + '"]'), p = parseP(inp.value);
      if (p == null) { inp.classList.add('err'); toast('Bitte Punkte von 0 bis 10 eingeben'); return; }
      sfx('win'); exPut(Object.assign({}, S.exams[b.dataset.id], { p: p }));
    }; });
    $$('.expin input').forEach(function (i) { i.onkeydown = function (ev) { if (ev.key === 'Enter') $('.exsave[data-id="' + i.dataset.id + '"]').click(); }; });
    $$('.exedit').forEach(function (b) { b.onclick = function () { sfx('tap'); var f = $('.exeditform[data-id="' + b.dataset.id + '"]'); f.hidden = !f.hidden; }; });
    $$('.exeditform .chpick button').forEach(function (b) { b.onclick = function () { sfx('tap'); b.classList.toggle('on'); }; });
    $$('.efcancel').forEach(function (b) { b.onclick = function () { $('.exeditform[data-id="' + b.dataset.id + '"]').hidden = true; }; });
    $$('.efsave').forEach(function (b) { b.onclick = function () {
      var f = $('.exeditform[data-id="' + b.dataset.id + '"]'), miss = $('.efmiss', f).classList.contains('on'), raw = String($('.efpts', f).value).trim(), p = raw && !miss ? parseP(raw) : null;
      if (raw && !miss && p == null) { $('.efpts', f).classList.add('err'); toast('Punkte von 0 bis 10 – oder leer lassen'); return; }
      var n = Object.assign({}, S.exams[b.dataset.id], { name: $('.efname', f).value.trim().slice(0, 40), ch: $$('.chpick button.on', f).map(function (x) { return +x.dataset.n; }).sort(function (a, c) { return a - c; }) });
      delete n.p; delete n.miss;
      if (miss) n.miss = true; else if (p != null) n.p = p;
      sfx('win'); toast('✏️ Test geändert'); exPut(n);
    }; });
    $$('.exdel').forEach(function (b) { b.onclick = function () {
      var e = S.exams[b.dataset.id]; if (!e || !confirm('Test „' + (e.name || 'ohne Namen') + '“ löschen?')) return;
      exPut({ id: e.id, del: true });
    }; });
  }
  function badgesHtml() {
    var got = BADGES.filter(function (b) { return S.badges[b[0]]; }).length;
    return '<div class="sec-title"><h2>🏆 Erfolge</h2><small>' + got + ' / ' + BADGES.length + '</small></div><div class="badges">' +
      BADGES.map(function (b) { return '<div class="badge ' + (S.badges[b[0]] ? '' : 'off') + '"><div class="e">' + b[1] + '</div><b>' + b[2] + '</b><small>' + b[3] + '</small></div>'; }).join('') + '</div>';
  }
  function statsHtml() {
    var days = [], max = 1, d0 = new Date();
    for (var i = 13; i >= 0; i--) { var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - i), k = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), v = (S.dayTime || {})[k] || 0; days.push([d, v, (S.days || {})[k] || 0]); max = Math.max(max, v); }
    var week = days.slice(7).reduce(function (a, x) { return a + x[1]; }, 0), hist = S.hist || [], chq = hist.filter(function (h) { return h.tid === 'alle'; });
    var ov = overall(), avgGrade = ov ? ov.g : null;
    var avgTest = hist.length ? hist.reduce(function (a, h) { return a + (h.sec || 0); }, 0) / hist.length : 0;
    var html = '<h1 style="font-size:24px;font-weight:900;margin:4px 2px 10px">📊 Fortschritt & Analytics</h1>' +
      '<div class="stat-grid"><div><b>' + fmtDur(week) + '</b><small>letzte 7 Tage</small></div><div><b>' + fmtDur(week / 7) + '</b><small>Ø pro Tag</small></div><div><b>' + (avgGrade ? avgGrade.toFixed(1).replace('.', ',') : '–') + '</b><small>Gesamtnote</small></div></div>' +
      '<div class="stat-grid"><div><b>' + S.tests + '</b><small>Tests</small></div><div><b>' + fmtDur(avgTest) + '</b><small>Ø Dauer pro Test</small></div><div><b>' + S.answered + '</b><small>Fragen beantwortet</small></div></div>' +
      '<div class="card"><div style="font-weight:900;margin-bottom:8px">Lernzeit der letzten 14 Tage</div><div class="daybars">' + days.map(function (x) {
        return '<div><i style="height:' + Math.max(2, Math.round(x[1] / max * 100)) + '%" class="' + (x[1] ? 'on' : '') + '"></i><small>' + 'SMDMDFS'[x[0].getDay()] + '</small></div>';
      }).join('') + '</div><div style="font-size:12px;color:var(--faint);margin-top:6px">Gemessen wird Podcast-Hören und Quiz-Zeit (seit diesem Update).</div></div>' +
      '<div class="sec-title"><h2>Pro Kapitel</h2></div>';
    O.meta.forEach(function (m) {
      var ch = O.chapters[m.n]; if (!ch) return;
      var ts = ch.topics.map(function (t) { return [t, topicStats(m.n, t)]; }), tot = ts.reduce(function (a, x) { return a + x[1].tot; }, 0), act = ts.filter(function (x) { return x[1].tot > 0; });
      var mq = chq.filter(function (h) { return h.n === m.n; }).pop(), pr = chapterProgress(m.n);
      if (!tot && !pr) return;
      html += '<details class="kstat"><summary><div class="num" style="background:' + m.color + '">' + m.n + '</div><div style="flex:1;min-width:0"><b>' + esc(m.title) + '</b><small>' + Math.round(pr * 100) + ' % · ' + fmtDur(tot) + (act.length ? ' · Ø ' + fmtDur(tot / act.length) + ' pro Thema' : '') + (mq ? ' · letzte Note ' + grade(mq.ok / mq.total) : '') + '</small><div class="mini-bar"><i style="width:' + Math.round(pr * 100) + '%"></i></div></div></summary>' +
        ts.map(function (x) {
          var st = x[1];
          return '<div class="tstat"><div><b>' + x[0].icon + ' ' + esc(x[0].title) + '</b><small>🎧 ' + fmtDur(st.l) + ' · 🎯 ' + fmtDur(st.q) + ' · ' + st.seen + '/' + st.size + ' Fragen gesehen' + (st.acc != null ? ' · ' + Math.round(st.acc * 100) + ' % richtig' : '') + '</small></div><span>' + Math.round(st.ma * 100) + '%</span></div>';
        }).join('') + '</details>';
    });
    return html;
  }
  function settingsHtml() {
    var sel = 'style="font:inherit;background:var(--card2);color:var(--text);border:1px solid var(--line2);border-radius:10px;padding:6px 8px"';
    return goalHtml() + themeHtml() + '<div class="sec-title"><h2>⚙️ Einstellungen</h2></div><div class="card" style="display:grid;gap:12px">' +
      '<label style="display:flex;justify-content:space-between;align-items:center;font-weight:700">Podcast-Stimme <select id="vc" ' + sel + '>' + VOICES.map(function (v) { return '<option value="' + v[0] + '"' + (S.voice === v[0] ? ' selected' : '') + '>' + v[2] + ' ' + v[1] + '</option>'; }).join('') + '</select></label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;font-weight:700">Soundeffekte <input type="checkbox" id="snd" ' + (S.sound ? 'checked' : '') + ' style="width:22px;height:22px;accent-color:var(--a2)"></label></div>';
  }
  var THEMES = [['', 'Violett', 'Standard'], ['ozean', 'Ozean', 'Blau & Türkis'], ['sunset', 'Sunset', 'Orange & Gold'], ['gold', 'Midnight Gold', 'Schwarz & Gold'], ['sakura', 'Kirschblüte', 'Pink & Lila']];
  var THEME_SW = { '': ['#7c5cff', '#ff5fa2', '#ffb347', '#0d0f1f'], ozean: ['#2f7bff', '#22c3e6', '#8fb8ff', '#06121f'], sunset: ['#ff8a3d', '#ffb03d', '#ffd76a', '#170d10'], gold: ['#c9a227', '#e8c66a', '#f5e0a0', '#0c0c0f'], sakura: ['#ff4fa3', '#c86bff', '#ffa8d4', '#160c18'] };
  function applyTheme(t) {
    if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', THEME_SW[t || ''][3]);
    try { localStorage.setItem('ostep-theme', t || ''); } catch (e) {}
  }
  function themeHtml() {
    return '<div class="sec-title"><h2>🎨 Farbstil</h2></div><div class="themes">' + THEMES.map(function (t) {
      var c = THEME_SW[t[0]];
      return '<button class="theme' + ((S.theme || '') === t[0] ? ' on' : '') + '" data-th="' + t[0] + '"><i style="background:linear-gradient(135deg,' + c[0] + ',' + c[1] + ' 55%,' + c[2] + ');box-shadow:inset 0 0 0 3px ' + c[3] + '"></i><b>' + t[1] + '</b><small>' + t[2] + '</small></button>';
    }).join('') + '</div><div style="font-size:12.5px;color:var(--dim);margin:8px 2px 0">✅ Richtige Antworten bleiben in jedem Stil grün, ❌ falsche rot.</div>';
  }
  function bindSettings() {
    bindGoal(function () { var y = window.scrollY; viewProfile('einstellungen'); window.scrollTo(0, y); });
    $$('.theme').forEach(function (b) { b.onclick = function () { S.theme = b.dataset.th; save(); applyTheme(S.theme); sfx('tap'); $$('.theme').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#snd').onchange = function () { S.sound = this.checked; save(); };
    $('#vc').onchange = function () { S.voice = this.value; save(); toast('🗣️ Stimme: ' + voiceInfo(S.voice)[1]); };
  }
  function viewBadges() {
    var L = lvlInfo(S.xp), got = BADGES.filter(function (b) { return S.badges[b[0]]; }).length;
    var html = topBar() + '<div class="stat-grid"><div><b>' + L.lvl + '</b><small>Level</small></div><div><b>' + streak() + '🔥</b><small>Tage Serie</small></div><div><b>' + (S.answered ? Math.round(S.correct / S.answered * 100) : 0) + '%</b><small>Trefferquote</small></div><div><b>' + S.answered + '</b><small>Antworten</small></div><div><b>' + S.tests + '</b><small>Tests</small></div><div><b>' + S.bestCombo + '</b><small>beste Combo</small></div></div>' +
      '<div class="sec-title"><h2>Abzeichen</h2><small>' + got + ' / ' + BADGES.length + '</small></div><div class="badges">' +
      BADGES.map(function (b) { return '<div class="badge ' + (S.badges[b[0]] ? '' : 'off') + '"><div class="e">' + b[1] + '</div><b>' + b[2] + '</b><small>' + b[3] + '</small></div>'; }).join('') + '</div>' +
      '<div class="sec-title"><h2>Einstellungen</h2></div><div class="card" style="display:grid;gap:10px">' +
      '<label style="display:flex;justify-content:space-between;align-items:center;font-weight:700">Podcast-Stimme <select id="vc" style="font:inherit;background:var(--card2);color:var(--text);border:1px solid var(--line2);border-radius:10px;padding:6px 8px">' + VOICES.map(function (v) { return '<option ' + (S.voice === v[0] ? 'selected' : '') + ' value="' + v[0] + '">' + v[2] + ' ' + v[1] + '</option>'; }).join('') + '</select></label>' +
      '<label style="display:flex;justify-content:space-between;align-items:center;font-weight:700">Soundeffekte <input type="checkbox" id="snd" ' + (S.sound ? 'checked' : '') + ' style="width:22px;height:22px;accent-color:var(--a2)"></label></div>' + remSection();
    app.innerHTML = html;
    bindRem();
    $('#snd').onchange = function () { S.sound = this.checked; save(); };
    $('#vc').onchange = function () { S.voice = this.value; save(); toast('🗣️ Stimme: ' + voiceInfo(S.voice)[1]); };
  }

  /* ================= Erinnerungen (Kalender + Benachrichtigungen) ================= */
  var REM_SLOTS = [['morgens', '🌅 Morgens', '07:30'], ['mittags', '🥪 Mittags', '12:30'], ['abends', '🌆 Abends', '18:30'], ['nachts', '🦉 Late Night', '22:30']];
  var REM_TXT = {
    morgens: ['☀️ Guten Morgen, {n}! Zeit für 5 schnelle Fragen', '☕ Kaffee + 5 Fragen = perfekter Start in den Tag', '🌅 Guten Morgen! Dein Gehirn ist jetzt am frischesten – nutz es', '🧠 Morgenrunde: Ein Podcast-Thema zum Wachwerden?', '🚀 Wer morgens lernt, hat abends frei', '🐦 Der frühe Vogel cached den Wurm – 10 Minuten OS?', '☀️ Neuer Tag, neue XP. Chippy wartet schon!', '📚 5 Minuten jetzt sparen dir 5 Stunden vor der Prüfung'],
    mittags: ['🥪 {n}, Mittagspause? Ein Podcast-Thema passt genau rein', '🥪 Mittagspause? Ein Podcast-Thema passt genau rein', '🍝 Nudeln + Paging = perfekte Kombi', '⏸️ Kurze Pause vom Alltag: 5 Fragen, dann weiter', '🎧 Ohren frei? Ein Thema hören, während du isst', '⚡ Mittags-Boost: Ein schneller Quiz-Sprint!', '🧩 Halbzeit des Tages – Zeit für ein bisschen Kernel-Wissen'],
    abends: ['🌆 {n}, Feierabend-Runde: 10 Minuten OS, dann Serie', '🌆 Feierabend-Runde: 10 Minuten OS, dann Serie', '🔥 Halte deine Streak am Leben – eine Runde reicht', '🎯 Deine falschen Fragen warten auf Revanche', '🧠 Abends gelernt, über Nacht gespeichert – Schlaf ist dein Cache', '📈 Ein Quiz heute = Fortschritt, den du morgen spürst', '🎮 Level-Up in Reichweite? Schau mal rein!'],
    nachts: ['🦉 {n}, noch wach? Late-Night-Lernsession gefällig?', '🦉 Late-Night-Lernsession? 10 Minuten, dann ab ins Bett', '🌙 Noch wach? Ein Podcast zum Einschlafen über TLBs', '⭐ Nachteulen-Bonus: Eine letzte Runde Fragen?', '😴 Kurz lernen, dann schlafen – dein Gehirn sortiert über Nacht', '🌌 Kernel-Modus aktiviert: Late Night Learning'],
    streak: ['🔥 {n}, deine Streak ist in Gefahr! 5 Fragen retten sie', '🥺 {n}, Chippy vermisst dich – eine kleine Runde für die Streak?', '🔥 Deine Streak ist in Gefahr! Noch nicht gelernt? 5 Fragen retten sie', '😱 Chippy macht sich Sorgen um deine Streak – schnell eine Runde!', '⏳ Der Tag ist fast vorbei – lass deine Serie nicht reißen', '🚨 Streak-Alarm! Nur ein paar Fragen bis Mitternacht', '🥺 Chippy vermisst dich. Eine kleine Runde für die Streak?']
  };
  function remCfg() {
    var r = S.rem || {}; REM_SLOTS.forEach(function (x) { if (!r[x[0]]) r[x[0]] = { on: x[0] === 'abends', t: x[2] }; });
    if (!r.streak) r.streak = { on: true, t: '21:00' };
    S.rem = r; return r;
  }
  function remSection() {
    var r = remCfg(), inp = 'style="font:inherit;font-weight:800;background:var(--card2);color:var(--text);border:1px solid var(--line2);border-radius:10px;padding:6px 8px"';
    var row = function (key, label, cfg, sub) {
      return '<div class="remrow"><label class="remlab"><input type="checkbox" data-rk="' + key + '" ' + (cfg.on ? 'checked' : '') + '><span><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></label><input type="time" data-rt="' + key + '" value="' + cfg.t + '" ' + inp + '></div>';
    };
    return '<div class="sec-title"><h2>🔔 Erinnerungen</h2></div><div class="card" style="display:grid;gap:12px">' +
      '<div style="display:flex;gap:10px;align-items:center">' + chippy('happy', 48) + '<div style="font-size:14px;color:#d8d5f5;font-weight:700">Wann lernst du am liebsten? Chippy erinnert dich – jeden Tag mit einem neuen Spruch.</div></div>' +
      REM_SLOTS.map(function (x) { return row(x[0], x[1], r[x[0]]); }).join('') +
      row('streak', '🔥 Streak-Warnung', r.streak, 'nur falls du heute noch nicht gelernt hast') +
      '<div class="pushbox"><div class="pushhead">🔔 Push-Benachrichtigungen</div><div id="rempushinfo" class="pushinfo"></div><div class="pushbtns"><button class="btn main block" id="pushbtn">🔔 Benachrichtigungen erlauben</button><button class="btn sm" id="pushtest">Test-Nachricht senden</button><button class="btn sm" id="pushoff">Auf diesem Gerät ausschalten</button></div></div>' +
      '<div style="font-size:12.5px;color:var(--dim);line-height:1.5">Die Zeiten werden automatisch übernommen – kein Kalender nötig. Ist dein Tagesziel schon erreicht, bleibt Chippy still (abends gibt es höchstens ein Lob). Die Streak-Warnung kommt nur, wenn deine Serie sonst reißen würde.</div></div>';
  }
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dparse(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function bindRem() {
    $$('[data-rk]').forEach(function (c) { c.onchange = function () { remCfg()[c.dataset.rk].on = c.checked; save(); syncPush(); }; });
    $$('[data-rt]').forEach(function (c) { c.onchange = function () { if (c.value) { remCfg()[c.dataset.rt].t = c.value; save(); syncPush(); } }; });
    $('#pushbtn').onclick = enablePush; $('#pushtest').onclick = pushTest; $('#pushoff').onclick = pushOff;
    pushInfo();
  }
  /* Push-Benachrichtigungen über den eigenen Server (Cloudflare Worker) */
  var PUSH_API = SYNC_API + '/push';
  function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
  function standalone() { return window.navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
  function pushInfo(msg) {
    var el = $('#rempushinfo'); if (!el) return;
    var on = !!S.pushOn, sup = ('serviceWorker' in navigator) && ('PushManager' in window), blockedIOS = isIOS() && !standalone();
    $('#pushbtn').style.display = on || blockedIOS || !sup ? 'none' : ''; $('#pushtest').style.display = on ? '' : 'none'; $('#pushoff').style.display = on ? '' : 'none';
    if (msg) { el.innerHTML = msg; return; }
    if (on) el.innerHTML = '✅ <b>Aktiv auf diesem Gerät.</b> Chippy meldet sich zu deinen Zeiten – die Streak-Warnung nur, wenn du heute noch nicht gelernt hast. Hast du dein Tagesziel schon, gibt es keine Erinnerung, abends höchstens ein Lob.';
    else if (blockedIOS) el.innerHTML = 'Auf dem iPhone gehen Push-Nachrichten nur in der <b>App vom Home-Bildschirm</b>: in Safari Teilen → „Zum Home-Bildschirm“, dann die App öffnen und hier aktivieren.';
    else if (!sup) el.innerHTML = 'Dieser Browser unterstützt keine Push-Nachrichten (auf dem iPhone ist iOS 16.4 oder neuer nötig). Nutze solange den Kalender.';
    else el.innerHTML = 'Echte Mitteilungen wie bei anderen Apps – auch wenn OS lernen geschlossen ist. Tippe auf den Knopf und erlaube die Mitteilungen.';
  }
  function b64u(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function enablePush() {
    if (isIOS() && !standalone()) { pushInfo(); return; }
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { pushInfo('Dieses Gerät unterstützt keine Web-Push-Nachrichten (iOS 16.4 oder neuer nötig).'); return; }
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { pushInfo('Benachrichtigungen wurden nicht erlaubt. Ändern kannst du das in den iOS-Einstellungen → Mitteilungen.'); return; }
      return navigator.serviceWorker.register('sw.js').then(function (reg) { return navigator.serviceWorker.ready.then(function () { return reg; }); }).then(function (reg) {
        return fetch(PUSH_API + '/key').then(function (r) { return r.text(); }).then(function (key) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key.trim()) }); });
      }).then(function (sub) { S.pushSub = sub.toJSON(); S.pushOn = true; save(); return syncPush(); }).then(function () { pushStateSoon(10, true); pushInfo(); toast('🔔 Erinnerungen aktiv!'); sfx('win'); });
    }).catch(function (e) { pushInfo('Das hat nicht geklappt: ' + esc(e && e.message || e)); });
  }
  /* Gruppe: alle Geräte mit demselben Sync-Code teilen sich den Zustand (heute gelernt? Ziel? Serie?) */
  var PG = null;
  function pushGroup() {
    if (SY.code) { if (PG && PG.code === SY.code) return Promise.resolve(PG.g); return sySha('ostep-push|' + SY.code).then(function (h) { PG = { code: SY.code, g: syHex(h) }; return PG.g; }); }
    var g; try { g = localStorage.getItem('ostep-pg'); if (!g) { var a = new Uint8Array(16); crypto.getRandomValues(a); g = syHex(a.buffer); localStorage.setItem('ostep-pg', g); } } catch (e) { g = null; }
    return Promise.resolve(g);
  }
  function syncPush() {
    if (!S.pushOn || !S.pushSub) return Promise.resolve();
    return pushGroup().then(function (g) {
      var body = { sub: S.pushSub, rem: remCfg(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone, url: location.href.split('#')[0].split('?')[0], g: g };
      return fetch(PUSH_API + '/sub', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }).catch(function () {});
  }
  function lastLearnDay() { var ks = Object.keys(S.days || {}).filter(function (k) { return S.days[k] > 0; }).sort(); return ks.length ? ks[ks.length - 1] : null; }
  var PST = 0;
  function pushStateSoon(ms, force) { if (!S.pushOn && !SY.code) return; clearTimeout(PST); PST = setTimeout(function () { pushState(force); }, ms || 8000); }
  function pushState(force) {
    if (!S.pushOn && !SY.code) return;
    var gi = goalInfo(), rc = recommend(), st = { day: today(), learned: dayXp() > 0, goal: gi.done, goalLeft: gi.done ? '' : gi.left, streak: streak(), lastLearn: lastLearnDay(), next: rc ? rc.t.title : '' };
    var prev = null; try { prev = JSON.parse(localStorage.getItem('ostep-pstate')); } catch (e) {}
    var core = function (x) { return x ? [x.day, x.learned, x.goal, x.streak, x.lastLearn].join('|') : ''; };
    var stale = !prev || core(prev.s) !== core(st) || (prev.s.goalLeft !== st.goalLeft && Date.now() - prev.t > 90 * 60000);
    if (!force && !stale) return;
    pushGroup().then(function (g) {
      if (!g) return;
      return fetch(PUSH_API + '/state', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ g: g, state: st }) }).then(function (r) { if (r.ok) try { localStorage.setItem('ostep-pstate', JSON.stringify({ s: st, t: Date.now() })); } catch (e) {} });
    }).catch(function () {});
  }
  function pushTest() {
    if (!S.pushSub) return;
    fetch(PUSH_API + '/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: S.pushSub.endpoint }) }).then(function (r) { return r.json(); })
      .then(function (j) { toast(j.ok ? '📨 Test gesendet – gleich sollte die Mitteilung kommen' : '⚠️ Test fehlgeschlagen – bitte Push neu aktivieren'); if (!j.ok) { S.pushOn = false; save(); pushInfo(); } }).catch(function () { toast('Keine Verbindung zum Server'); });
  }
  function pushOff() {
    var ep = S.pushSub && S.pushSub.endpoint;
    S.pushOn = false; S.pushSub = null; save(); pushInfo(); toast('🔕 Push auf diesem Gerät aus');
    if (ep) fetch(PUSH_API + '/off', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: ep }) }).catch(function () {});
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(function (reg) { return reg && reg.pushManager.getSubscription(); }).then(function (sub) { if (sub) sub.unsubscribe(); }).catch(function () {});
  }

  /* ================= Podcast-Player ================= */
  var P = null;
  function stopPlayer() {
    if (!P) return;
    if (P.acc && P.tn) { addTime(P.tn[0], P.tn[1], 'l', P.acc); P.acc = 0; save(); syncSoon(1500); }
    if (P.audio) { P.audio.pause(); P.audio.src = ''; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    cancelAnimationFrame(P.raf); P = null;
    document.body.classList.remove('immersive');
  }
  function viewLearn(n, tid, startSeg) {
    offlinePrep(n);
    var ch = O.chapters[n], t = ch && ch.topics.filter(function (x) { return x.id === tid; })[0];
    if (!t) return viewChapter(n);
    var tm = tmOf(S.voice, kid(n) + '-' + tid);
    document.body.classList.add('immersive');
    var idx = ch.topics.indexOf(t), next = ch.topics[idx + 1];
    app.innerHTML = '<a class="back" href="#/k/' + n + '">‹ Kapitel ' + n + '</a><div class="player">' +
      '<div class="stage-wrap"><div class="stage"><svg class="vis" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet"></svg></div><div class="subs" id="cap"></div></div>' +
      '<div class="ptitle"><small>Kapitel ' + n + ' · Thema ' + (idx + 1) + '/' + ch.topics.length + '</small><h1>' + t.icon + ' ' + esc(t.title) + '</h1><div class="segnow" id="segh"></div></div>' +
      (tm ? '' : '<div class="audio-missing">🔈 ' + (S.voice === 'ki' ? 'Die KI-Stimme gibt es bisher nur für Kapitel 18 und 19 – hier liest die Sprachausgabe deines Geräts.' : 'Für diese Stimme fehlt die Aufnahme noch – es wird die Sprachausgabe deines Geräts verwendet.') + '</div>') +
      '<div class="scrub"><input type="range" id="seek" min="0" max="1000" value="0" aria-label="Position"><div class="times"><span id="tcur">0:00</span><span id="ttot">' + (tm ? fmt(tm.d) : '') + '</span></div></div>' +
      '<div class="controls"><button class="c" id="back15">−15</button><button class="c play" id="play" aria-label="Abspielen">▶</button><button class="c" id="fwd15">+15</button></div>' +
      '<div class="prow' + (next ? '' : ' four') + '"><button class="btn sm tile" id="voice"><i>' + voiceInfo(S.voice)[2] + '</i><span>' + voiceInfo(S.voice)[1] + '</span></button><button class="btn sm tile" id="speed"><i>⏩</i><span>1×</span></button><button class="btn sm tile" id="text"><i>📄</i><span>Text</span></button><a class="btn sm tile" href="#/k/' + n + '/quiz/' + tid + '"><i>🎯</i><span>Quiz</span></a>' + (next ? '<a class="btn sm tile" href="#/k/' + n + '/lernen/' + next.id + '"><i>⏭️</i><span>Weiter</span></a>' : '') + '</div>' +
      '<div class="segs" id="segs">' + t.segs.map(function (s, i) { return '<button data-i="' + i + '">' + (i + 1) + '. ' + esc(s.h) + '</button>'; }).join('') + '</div></div>' +
      '<div class="sheet" id="sheet"><div class="panel"><div class="grab"></div><div class="article" id="art"></div></div></div>';
    var svg = $('.vis'), segh = $('#segh'), cap = $('#cap'), seek = $('#seek'), playB = $('#play');
    P = { n: n, t: t, tm: tm, cur: 0, segP: 0, speed: 1, playing: false, seeking: false, startT: performance.now(), tn: [n, tid], acc: 0, lt: 0 };
    var key = n + '-' + tid;
    if (tm) {
      var au = new Audio(); au.preload = 'metadata'; au.src = 'audio/' + S.voice + '/' + kid(n) + '-' + tid + '.m4a?v=' + (tm.v || 1);
      if (startSeg) { au.addEventListener('loadedmetadata', function () { au.currentTime = tm.s[startSeg] || 0; au.play().catch(function () {}); }, { once: true }); }
      P.audio = au;
      au.addEventListener('play', function () { P.playing = true; playB.textContent = '❚❚'; });
      au.addEventListener('pause', function () { P.playing = false; playB.textContent = '▶'; });
      au.addEventListener('ended', function () { markListened(key, 1); toast('🎧 Thema fertig gehört! +30 XP'); });
      au.addEventListener('loadedmetadata', function () { $('#ttot').textContent = fmt(au.duration); });
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: 'Kapitel ' + n + ' · ' + O.meta.filter(function (x) { return x.n === +n; })[0].title, album: 'OS lernen' });
        navigator.mediaSession.setActionHandler('play', function () { au.play(); });
        navigator.mediaSession.setActionHandler('pause', function () { au.pause(); });
        navigator.mediaSession.setActionHandler('seekbackward', function () { au.currentTime = Math.max(0, au.currentTime - 15); });
        navigator.mediaSession.setActionHandler('seekforward', function () { au.currentTime = Math.min(au.duration, au.currentTime + 15); });
      }
    }
    function segAt(time) { var st = tm.s, i = 0; while (i < st.length - 1 && time >= st[i + 1]) i++; return i; }
    function curTime() { return P.audio ? P.audio.currentTime : 0; }
    function frame() {
      if (!P) return;
      var time, i, p, nowT = performance.now();
      if (P.playing && P.lt) { P.acc += Math.min(1, (nowT - P.lt) / 1000); if (P.acc >= 15) { addTime(P.tn[0], P.tn[1], 'l', P.acc); P.acc = 0; save(); } }
      P.lt = nowT;
      if (tm) {
        time = curTime(); i = segAt(time);
        var s0 = tm.s[i], s1 = i + 1 < tm.s.length ? tm.s[i + 1] : tm.d; p = (time - s0) / Math.max(.1, s1 - s0);
        if (!P.seeking) { seek.value = Math.round(time / tm.d * 1000); seek.style.setProperty('--fill', (time / tm.d * 100) + '%'); }
        $('#tcur').textContent = fmt(time);
        if (P.playing) markListened(key, time / tm.d);
      } else { i = P.cur; p = P.segP; }
      if (i !== P.shownSeg) {
        P.shownSeg = i; segh.textContent = (i + 1) + ' · ' + t.segs[i].h;
        $$('#segs button').forEach(function (b, k) { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
        var b = $('#segs button[data-i="' + i + '"]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        P.sents = sentences(t.segs[i].t); P.sentShown = -1;
        $$('#art section').forEach(function (sct, k) { sct.classList.toggle('now', k === i); });
      }
      if (P.sents && P.sents.list.length) {
        var target = Math.max(0, Math.min(1, p)) * P.sents.total, si = 0;
        while (si < P.sents.list.length - 1 && P.sents.cum[si + 1] <= target) si++;
        if (si !== P.sentShown) { P.sentShown = si; cap.textContent = P.sents.list[si]; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); }
      }
      VIS.render(svg, t.segs[i].v || { type: 'points', items: [['💡', t.segs[i].h]] }, p, (performance.now() - P.startT) / 1000);
      P.raf = requestAnimationFrame(frame);
    }
    /* Fallback ohne Audiodatei: Sprachausgabe des Geräts */
    function speakFrom(i) {
      if (!window.speechSynthesis) { toast('Keine Sprachausgabe verfügbar'); return; }
      speechSynthesis.cancel(); P.cur = i; P.segP = 0;
      var u = new SpeechSynthesisUtterance(spoken(t.segs[i])); u.lang = 'de-DE'; u.rate = P.speed;
      var de = speechSynthesis.getVoices().filter(function (v) { return /^de/i.test(v.lang); }); if (de.length) u.voice = de[0];
      var len = u.text.length, st = performance.now();
      u.onboundary = function (e) { if (e.charIndex) P.segP = e.charIndex / len; };
      u.onend = function () { if (!P || !P.playing) return; if (i + 1 < t.segs.length) speakFrom(i + 1); else { P.playing = false; playB.textContent = '▶'; markListened(key, 1); } };
      P.playing = true; playB.textContent = '❚❚';
      markListened(key, (i + 1) / t.segs.length * .99);
      speechSynthesis.speak(u);
      var tick = function () { if (P && P.playing && P.cur === i && P.segP < .98) { P.segP = Math.min(.98, Math.max(P.segP, (performance.now() - st) / (len * 62 / P.speed))); requestAnimationFrame(tick); } };
      tick();
    }
    playB.onclick = function () {
      sfx('tap');
      if (tm) { if (P.audio.paused) P.audio.play().catch(function () { toast('Tippe nochmal auf ▶'); }); else P.audio.pause(); }
      else { if (P.playing) { P.playing = false; speechSynthesis.cancel(); playB.textContent = '▶'; } else speakFrom(P.cur); }
    };
    $('#back15').onclick = function () { if (tm) P.audio.currentTime = Math.max(0, P.audio.currentTime - 15); else speakFrom(Math.max(0, P.cur - 1)); };
    $('#fwd15').onclick = function () { if (tm) P.audio.currentTime = Math.min(tm.d, P.audio.currentTime + 15); else speakFrom(Math.min(t.segs.length - 1, P.cur + 1)); };
    seek.addEventListener('input', function () { P.seeking = true; if (tm) $('#tcur').textContent = fmt(seek.value / 1000 * tm.d); });
    seek.addEventListener('change', function () { P.seeking = false; if (tm) P.audio.currentTime = seek.value / 1000 * tm.d; else speakFrom(Math.floor(seek.value / 1000 * t.segs.length)); });
    var speeds = [1, 1.25, 1.5, 1.75, 2, .75];
    $('#speed').onclick = function () { P.speed = speeds[(speeds.indexOf(P.speed) + 1) % speeds.length]; this.querySelector('span').textContent = P.speed + '×'; if (P.audio) { P.audio.playbackRate = P.speed; } };
    $$('#segs button').forEach(function (b) { b.onclick = function () { var i = +b.dataset.i; if (tm) { P.audio.currentTime = tm.s[i] + .01; if (P.audio.paused) P.audio.play(); } else speakFrom(i); }; });
    $('#voice').onclick = function () {
      var cur = P.shownSeg || 0;
      openSheetHtml('<h1 style="font-size:20px">🗣️ Stimme wählen</h1><p class="lead">Wer soll dir den Podcast vorlesen?</p><div style="display:grid;gap:8px">' + VOICES.map(function (v) {
        return '<button class="topic" data-v="' + v[0] + '" style="text-align:left;' + (v[0] === S.voice ? 'border-color:var(--a2);background:rgba(var(--a2r),.12)' : '') + '"><div class="ic">' + v[2] + '</div><div class="meta"><b>' + v[1] + '</b><small>' + v[3] + '</small></div>' + (v[0] === S.voice ? '✓' : '') + '</button>';
      }).join('') + '</div>', function (box) {
        $$('[data-v]', box).forEach(function (b) { b.onclick = function () { S.voice = b.dataset.v; save(); sfx('tap'); closeSheets(); stopPlayer(); viewLearn(n, tid, cur); }; });
      });
    };
    $('#art').innerHTML = articleHtml(n, t, -1, '');
    $('#text').onclick = function () { $('#sheet').classList.add('on'); var now = $('#art section.now'); if (now) setTimeout(function () { now.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 300); };
    $('#sheet').onclick = function (e) { if (e.target.id === 'sheet') this.classList.remove('on'); };
    P.raf = requestAnimationFrame(frame);
  }
  function sentences(s) {
    s = String(s).replace(/```[\s\S]*?```/g, ' ').replace(/[`*]/g, '').replace(/\s+/g, ' ').trim();
    var list = s.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || [s], merged = [];
    list.forEach(function (x) { x = x.trim(); if (!x) return; if (merged.length && (merged[merged.length - 1].length < 28 || /\b(z|d|u|bzw|ca|Nr)\.$/.test(merged[merged.length - 1]))) merged[merged.length - 1] += ' ' + x; else merged.push(x); });
    // lange Sätze für Untertitel in Häppchen (≤ 90 Zeichen) teilen – passt in zwei Zeilen
    var MAXC = 90, parts = [];
    merged.forEach(function (x) {
      if (x.length <= MAXC) { parts.push(x); return; }
      var bits = x.split(/([,;:–]\s+)/), cur = '';
      var pieces = []; for (var i = 0; i < bits.length; i += 2) pieces.push(bits[i] + (bits[i + 1] || ''));
      var words = [];
      pieces.forEach(function (pc) { if (pc.length > MAXC) words = words.concat(pc.split(' ').map(function (w) { return w + ' '; })); else words.push(pc); });
      words.forEach(function (w) { if (cur && (cur + w).trim().length > MAXC) { parts.push(cur.trim()); cur = ''; } cur += w; });
      if (cur.trim()) parts.push(cur.trim());
    });
    merged = parts;
    var cum = [], tot = 0; merged.forEach(function (x) { cum.push(tot); tot += x.length + 12; });
    return { list: merged, cum: cum, total: tot };
  }
  /* ---------- „i“: ausführliche Erklärung zur Frage + Vokabelheft ---------- */
  function plain(s) { return String(s || '').replace(/```[\s\S]*?```/g, ' ').replace(/[`*]/g, ''); }
  function vocab(text) {
    var found = [], seen = {};
    (O.gloss || []).forEach(function (g) {
      if (seen[g[1]]) return;
      var m = new RegExp(g[0], 'i').exec(text); if (!m) return;
      seen[g[1]] = 1; found.push({ pos: m.index, g: g });
    });
    found.sort(function (a, b) { return a.pos - b.pos; });
    /* Grundbegriffe ergänzen: z. B. bei „TLB-Miss“ auch „TLB“ erklären (direkt davor) */
    var byName = {}; (O.gloss || []).forEach(function (g) { byName[g[1]] = g; });
    var out = [], have = {};
    var add = function (g, depth) {
      if (!g || have[g[1]]) return;
      if (depth < 2) ((O.glossReq || {})[g[1]] || []).forEach(function (r) { if (!have[r] && byName[r]) add(byName[r], depth + 1); });
      if (!have[g[1]]) { have[g[1]] = 1; out.push({ g: g, dep: depth > 0 }); }
    };
    found.forEach(function (f) { add(f.g, 0); });
    return out;
  }
  function termLink(l) {
    if (!l || !O.terms || !O.terms[l[0]]) return '';
    var i = O.terms[l[0]].map(function (x) { return x.t; }).indexOf(l[1]);
    return i < 0 ? '' : '#/k/' + l[0] + '/begriffe/' + i;
  }
  function openExplain(it, ai, right, reason) {
    var t = O.chapters[it.n].topics.filter(function (x) { return x.id === it.t; })[0], strip = function (h) { return md(h).replace(/^<p>|<\/p>$/g, ''); };
    var html = '<h1 style="font-size:21px">💡 Ausführliche Erklärung</h1><p class="lead">' + esc(t.title) + ' · Kapitel ' + it.n + '</p>' +
      '<div class="xq">' + md(it.q) + '</div>';
    if (it.num != null) {
      html += (!right ? '<div class="xopt bad"><span class="ans bad">' + strip(it.a[1] || '') + '</span>' + (reason ? '<div>' + strip(reason) + '</div>' : '') + '</div>' : '') + '<div class="xopt ok"><span class="ans ok">' + strip(it.a[0]) + '</span></div>' +
        '<div class="xopt hint"><b>Format:</b> ' + esc(it.hint || '') + (it.unit ? ' · Einheit: ' + esc(it.unit) : '') + '</div>';
    }
    if (it.dw) html += '<h3 style="margin-top:16px">🧭 So kommst du drauf</h3><ol class="dw">' + it.dw.split('|').map(function (st) { return '<li>' + strip(st.trim()) + '</li>'; }).join('') + '</ol>';
    else if (it.gen || !it.lang) html += '<h3 style="margin-top:16px">' + (it.gen ? '🧭 Rechenweg' : 'Erklärung') + '</h3><div class="xexp">' + md(it.e) + '</div>';
    if (it.lang) html += '<h3 style="margin-top:16px">📘 Ausführlich erklärt</h3><div class="xexp long">' + md(it.lang) + '</div>';
    var voc = vocab(plain(it.q) + ' ' + it.a.map(plain).join(' ') + ' ' + plain(it.e) + ' ' + plain(it.dw || '') + ' ' + plain(it.lang || ''));
    var fxn = (it.fx || []).filter(function (k) { return (O.FX || {})[k]; }).length;
    if (fxn) html += '<details class="vocabbox fxbox"><summary><span>🧮 Formeln <small>(' + fxn + ')</small></span><i class="plus"></i></summary><div class="vocab">' + fxRows(it.fx) + '</div></details>';
    if (voc.length) html += '<details class="vocabbox"><summary><span>📖 Fachbegriffe <small>(' + voc.length + ')</small></span><i class="plus"></i></summary><div class="vocab">' + voc.map(function (v) {
      var g = v.g, href = termLink(g[3]), full = (O.glossFull || {})[g[1]];
      return '<div class="vrow"><div><b>' + esc(g[1]) + '</b>' + (full ? '<em class="full">' + esc(full) + '</em>' : '') + '<span>' + esc(full ? g[2].replace(full + ' – ', '').replace(/^./, function (c) { return c.toUpperCase(); }) : g[2]) + '</span></div>' + (href ? '<a class="vi" href="' + href + '" title="Zum Begriff">i</a>' : '') + '</div>';
    }).join('') + '</div></details>';
    html += '<a class="tlink" style="display:block;margin-top:14px" target="_blank" href="#/k/' + it.n + '/text/' + it.t + '/' + (it.s || 0) + (it.m ? '?m=' + encodeURIComponent(it.m) : '') + '">📄 Stelle im Lerntext öffnen ›</a>' +
      '<button class="btn main block" style="margin-top:14px" id="xclose">Verstanden 👍</button>';
    openSheetHtml(html, function (box) {
      box.querySelector('#xclose').onclick = function () { box.remove(); };
      $$('.vi', box).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var m = a.getAttribute('href').match(/k\/(\d+)\/begriffe\/(\d+)/); if (m) openTerm(+m[1], +m[2]); }; });
    });
  }
  function openTerm(n, i) {
    var x = TERMS(n)[i]; if (!x) return;
    openSheetHtml('<article class="term" style="margin-top:4px"><div class="tstage"><svg class="vis" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet"></svg></div><div class="tbody"><h3>' + esc(x.t) + '</h3><small>' + esc(x.d) + '</small><div class="ttext">' + md(x.e) + '</div></div></article>' +
      '<a class="tlink" style="display:block;margin-top:12px" target="_blank" href="#/k/' + n + '/begriffe/' + i + '">📖 Alle Begriffe von Kapitel ' + n + ' ›</a><button class="btn main block" style="margin-top:12px" id="tclose">Zurück zur Erklärung</button>', function (box) {
      animateSvgs([box.querySelector('svg.vis')], function () { return x.v; });
      var close = function () { stopTerms(); box.remove(); };
      box.querySelector('#tclose').onclick = close; box.onclick = function (e) { if (e.target === box) close(); };
    });
  }
  function openSheetHtml(html, bind) {
    sfx('open');
    var d = document.createElement('div'); d.className = 'sheet on voice-sheet';
    d.innerHTML = '<div class="panel"><div class="grab"></div><div class="article">' + html + '</div></div>';
    document.body.appendChild(d);
    d.onclick = function (e) { if (e.target === d) d.remove(); };
    if (bind) bind(d);
  }
  function closeSheets() { $$('.voice-sheet').forEach(function (x) { x.remove(); }); }
  function firstSentence(s) { s = String(s).replace(/```[\s\S]*?```/g, '').replace(/[`*]/g, ''); var m = s.match(/^(.{20,160}?[.!?:])(\s|$)/); return m ? m[1] : s.slice(0, 150); }
  function spoken(seg) { return String(seg.say || seg.t).replace(/```[\s\S]*?```/g, ' ').replace(/[`*]/g, '').replace(/\(\)/g, ''); }
  function markListened(key, f) {
    var before = S.listen[key] || 0;
    if (f > before) {
      var cn = +String(key).split('-')[0], pb = chapterProgress(cn);
      S.listen[key] = Math.min(1, f); addPct(chapterProgress(cn) - pb); touchCh(cn);
      if (before < .9 && f >= .9) { syncSoon(1500); addXp(30, $('#play')); confetti(80); sfx('win'); pep(rnd(MOT.listened), 'cool', true); }
      if (Math.floor(f * 20) !== Math.floor(before * 20)) save();
    }
  }

  /* ================= Lerntext ================= */
  function articleHtml(n, t, target, mark) {
    return '<h1>' + t.icon + ' ' + esc(t.title) + '</h1><p class="lead">Kapitel ' + n + ' · ' + esc(t.sum || '') + '</p>' +
      t.segs.map(function (s, i) {
        var body = md(s.t);
        if (i === target && mark) { var re = new RegExp('(' + mark.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'); body = body.replace(re, '<mark>$1</mark>'); }
        return '<section id="s' + i + '" class="' + (i === target ? 'target' : '') + '"><h3>' + (i + 1) + '. ' + esc(s.h) + '</h3>' + body + (s.keys ? '<div class="keys">' + s.keys.map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</div>' : '') + '</section>';
      }).join('');
  }
  function viewText(n, tid, seg, mark) {
    var ch = O.chapters[n], t = ch && ch.topics.filter(function (x) { return x.id === tid; })[0];
    if (!t) return viewChapter(n);
    app.innerHTML = '<a class="back" href="#/k/' + n + '">‹ Kapitel ' + n + '</a><div class="article">' + articleHtml(n, t, seg, mark) + '</div>' +
      '<div style="display:flex;gap:10px;margin-top:18px"><a class="btn main" style="flex:1" href="#/k/' + n + '/lernen/' + tid + '">🎧 Podcast</a><a class="btn" style="flex:1" href="#/k/' + n + '/quiz/' + tid + '">🎯 Quiz</a></div>';
    var el = document.getElementById('s' + seg);
    if (el) setTimeout(function () { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 250);
  }

  /* ================= Quiz ================= */
  /* ================= Offline-Modus ================= */
  /* Die App selbst (Seite, Skripte, alle Lerninhalte) speichert der Service Worker (sw.js).
     Beim Öffnen eines Kapitels werden zusätzlich seine Podcast-Audios (aktuelle Stimme) und PDFs vorgeladen. */
  var MEDIA_CACHE = 'ostep-media-v1', OFFL = {};
  function swInit() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').catch(function () {});
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
    window.addEventListener('online', function () { var m = location.hash.match(/^#\/k\/(\d+)/); if (m) offlinePrep(+m[1]); offlineBadge(); });
    window.addEventListener('offline', offlineBadge);
  }
  function chapterMedia(n) {
    var ch = O.chapters[n], out = [], T = TIMING[S.voice] || {};
    if (!ch) return out;
    ch.topics.forEach(function (t) { var tm = T[kid(n) + '-' + t.id]; if (tm) out.push('audio/' + S.voice + '/' + kid(n) + '-' + t.id + '.m4a?v=' + (tm.v || 1)); });
    if (PDFS[n]) out.push('pdf/k' + n + '.pdf?v=' + PDFS[n], 'pdf/k' + n + '.png?v=' + PDFS[n]);
    if (FPDFS[n]) out.push('pdf/k' + n + 'f.pdf?v=' + FPDFS[n], 'pdf/k' + n + 'f.png?v=' + FPDFS[n]);
    return out.map(function (u) { return new URL(u, location.href).href; });
  }
  function offlinePrep(n) {
    if (!('caches' in window) || !O.chapters[n]) return;
    var key = n + '|' + S.voice, st = OFFL[key];
    if (st && (st.busy || st.ok)) { offlineBadge(); return; }
    var urls = chapterMedia(n); st = OFFL[key] = { n: n, total: urls.length, have: 0, busy: true, ok: false };
    caches.open(MEDIA_CACHE).then(function (c) {
      var i = 0;
      var next = function () {
        if (i >= urls.length) { st.busy = false; st.ok = st.have === st.total; offlineBadge(); return; }
        var u = urls[i++];
        c.match(u).then(function (hit) {
          if (hit) { st.have++; return; }
          if (!navigator.onLine) return;
          return fetch(u).then(function (r) { if (r.ok && r.status === 200) return c.put(u, r).then(function () { st.have++; }); });
        }).catch(function () {}).then(function () { offlineBadge(); next(); });
      };
      next();
    }).catch(function () { st.busy = false; });
  }
  /* kleine Statuszeile im Kapitel: offline bereit / wird gespeichert / fehlt */
  function offlineBadge() {
    var el = document.getElementById('offl'); if (!el) return;
    var st = OFFL[el.dataset.n + '|' + S.voice];
    if (!('caches' in window)) { el.hidden = true; return; }
    el.hidden = false;
    if (st && st.ok) { el.className = 'offl ok'; el.innerHTML = '✈️ Offline verfügbar · Podcasts, Quiz & PDFs'; }
    else if (st && st.busy) { el.className = 'offl load'; el.innerHTML = '⏳ Wird für offline gespeichert … ' + st.have + ' / ' + st.total; }
    else if (!navigator.onLine) { el.className = 'offl no'; el.innerHTML = '📵 Offline · ' + (st && st.have ? st.have + ' von ' + st.total + ' Dateien gespeichert' : 'Podcasts noch nicht gespeichert – Quiz geht trotzdem'); }
    else { el.className = 'offl no'; el.innerHTML = st ? '📶 ' + st.have + ' von ' + st.total + ' Dateien offline gespeichert – der Rest lädt, sobald Internet da ist' : '⏳ Wird vorbereitet …'; }
  }
  var Q = null;
  /* ================= Code-Aufgaben (data/kNN-code.js) ================= */
  function CODEQ(n) { return (O.codeq || {})[n] || null; }
  /* alle Aufgaben des Code-Tests: feste (Buch-Code) + je eine frisch erzeugte Variante pro Generator */
  function codeItems(n) {
    var C = CODEQ(n); if (!C) return [];
    var out = C.fix.map(function (x) { return Object.assign({}, x, { id: n + '-code-' + x.id, n: n, isCode: true }); });
    C.gen.forEach(function (g) {
      var x; try { x = g.f(rng((Math.random() * 2147483646) | 0)); } catch (e) { return; }
      out.push(Object.assign({ t: g.t, s: g.s, title: g.title }, x, { id: n + '-code-' + g.id, n: n, isCode: true, gen: true }));
    });
    return out;
  }
  function codeMastery(n) {
    var C = CODEQ(n); if (!C) return 0;
    var ids = C.fix.map(function (x) { return n + '-code-' + x.id; }).concat(C.gen.map(function (g) { return n + '-code-' + g.id; }));
    var sum = 0; ids.forEach(function (id) { var b = box(id); if (b > 0) sum += Math.min(b, 3) / 3; });
    return sum / ids.length;
  }
  /* Code-Fenster: jede Zeilennummer und jedes Token antippbar, Erklärung erscheint unten im Fenster */
  function codeBox(it) {
    var body = it.code.map(function (ln, li) {
      var toks = O.ctok(ln).map(function (t, ti) {
        if (t[1] === 'ws') return esc(t[0]);
        return '<span class="tk k-' + t[1] + '" data-l="' + li + '" data-t="' + ti + '">' + esc(t[0]) + '</span>';
      }).join('');
      return '<div class="cl" data-l="' + li + '"><button type="button" class="cln" data-l="' + li + '" aria-label="Zeile ' + (li + 1) + '">' + (li + 1) + '</button><span class="clt">' + (toks || ' ') + '</span></div>';
    }).join('');
    return '<div class="cq" id="cq"><div class="cqhead"><span>📄 ' + esc(it.title || 'Code') + '</span><small>Zeile oder Wort antippen</small></div><div class="cqcode">' + body + '</div>' +
      '<div class="cqexp" id="cqexp"><span class="cqhint">👆 Tippe auf eine Zeilennummer oder ein Wort im Code.</span></div></div>';
  }
  function bindCodeBox(it, scope) {
    var cq = $('#cq', scope); if (!cq) return;
    var ex = $('#cqexp', cq);
    var clear = function () { $$('.tk.sel, .cl.lsel', cq).forEach(function (x) { x.classList.remove('sel', 'lsel'); }); };
    cq.addEventListener('click', function (e) {
      var tk = e.target.closest('.tk'), ln = e.target.closest('.cln');
      if (tk) {
        var li = +tk.dataset.l, tok = O.ctok(it.code[li])[+tk.dataset.t], txt = O.codeExplain(it.n, it, tok[0], li);
        clear(); tk.classList.add('sel');
        ex.innerHTML = '<div class="cxh"><code>' + esc(tok[0]) + '</code><em>' + esc(O.codeKind[tok[1]] || '') + '</em><span>Zeile ' + (li + 1) + '</span></div><div class="cxt">' + md(txt).replace(/^<p>|<\/p>$/g, '') + '</div>';
        sfx('tap');
      } else if (ln) {
        var l = +ln.dataset.l;
        clear(); ln.parentNode.classList.add('lsel');
        ex.innerHTML = '<div class="cxh"><b>Zeile ' + (l + 1) + '</b></div><div class="cxt">' + md((it.lines || [])[l] || '').replace(/^<p>|<\/p>$/g, '') + '</div>';
        sfx('tap');
      }
    });
  }
  function viewQuiz(n, tid) {
    offlinePrep(n);
    var ch = O.chapters[n]; if (!ch) return;
    var items, title;
    if (tid === 'code') { items = shuffle(codeItems(n)); title = 'Code-Test'; if (!items.length) { location.hash = '#/k/' + n; return; } }
    else if (tid === 'alle') { items = []; ch.topics.forEach(function (t) { items = items.concat(pool(n, t.id)); }); items = pick(items, 20); title = 'Kapitel-Quiz'; }
    else { var t = ch.topics.filter(function (x) { return x.id === tid; })[0]; if (!t) return; items = pick(pool(n, tid), 15); title = t.title; }
    items = items.map(function (it) { var order = shuffle(it.a.map(function (_, i) { return i; })); return Object.assign({}, it, { order: order }); });
    Q = { n: n, tid: tid, title: title, items: items, i: 0, ok: 0, combo: 0, maxCombo: 0, xp: 0, wrong: [], nextCheer: 4 + Math.floor(Math.random() * 4), lastRight: null, masteryBefore: tid === 'code' ? codeMastery(n) : tid === 'alle' ? chapterProgress(n) : mastery(n, tid) };
    document.body.classList.add('immersive');
    renderQ();
  }
  function renderQ() {
    Q.qStart = Date.now();
    var it = Q.items[Q.i], ch = O.chapters[Q.n], t = ch.topics.filter(function (x) { return x.id === it.t; })[0];
    var isNew = box(it.id) < 0, fxH = it.fx && it.fx.length ? '<div class="fxwrap"><button class="fxbtn" id="fxbtn" type="button">🧮 Formeln</button></div>' : '';
    app.innerHTML = '<div class="qtop"><a class="x" href="#/k/' + Q.n + '" aria-label="Beenden">✕</a><div class="qprog"><i style="width:' + (Q.i / Q.items.length * 100) + '%"></i></div><div class="combo" id="combo">' + (Q.combo >= 2 ? '🔥×' + Q.combo : '') + '</div></div>' +
      (it.isCode ? codeBox(it) : '') + '<div class="qcard' + (it.isCode ? ' codeq' : '') + '"><div class="qmeta"><span>' + (Q.i + 1) + ' / ' + Q.items.length + ' · ' + esc(it.isCode ? 'Code-Test' : t.title) + '</span><span>' + (isNew ? '✨ neu' : box(it.id) === 0 ? '↻ Wiederholung' : '') + ' <button class="tipbtn" id="tipbtn">💡 Tipp</button></span></div>' +
      '<div class="qtext">' + md(it.q) + '</div><div class="tipbox" hidden></div>' + (it.num != null ?
      '<div class="numq"><div class="numhint">⌨️ Antwort eintippen · <b>' + esc(it.hint || 'Zahl') + '</b></div><div class="numrow"><input id="numin" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Zahl eingeben"><span class="unit">' + esc(it.unit || '') + '</span></div><button class="btn main block" id="numok">Prüfen</button></div></div><div class="fb" id="fb"></div>' :
      '<div class="opts">' +
      it.order.map(function (ai, k) { return '<button class="opt" data-a="' + ai + '"><span class="k">' + 'ABCD'[k] + '</span><span>' + md(it.a[ai]).replace(/^<p>|<\/p>$/g, '') + '</span></button>'; }).join('') +
      '</div></div><div class="fb" id="fb"></div>');
    $$('.opt').forEach(function (b) { b.onclick = function () { answer(+b.dataset.a, b); }; });
    if (it.isCode) bindCodeBox(it, app);
    Q.tipUsed = false; $('#tipbtn').onclick = function () { if (Q.tipUsed) return; Q.tipUsed = true; this.disabled = true; useTip(it, app); };
    $$('.fxwrap').forEach(function (x) { x.remove(); });
    if (fxH) { document.body.insertAdjacentHTML('beforeend', fxH); $('#fxbtn').onclick = function () { openFx(it.fx); }; }
    if (it.num != null) {
      var inp = $('#numin'), ok = $('#numok');
      var go = function () {
        var v = parseNum(inp.value);
        if (isNaN(v)) { inp.classList.add('err'); toast('Bitte eine Zahl eingeben – ' + (it.hint || '')); return; }
        inp.blur(); inp.disabled = true; ok.disabled = true;
        var right = Math.abs(v - it.num) <= (it.tol || 0) + 1e-9;
        it.given = String(v); it.a = [it.a[0], fmtNum(v) + (it.unit ? ' ' + it.unit : '')];
        inp.classList.add(right ? 'right' : 'wrong');
        answer(right ? 0 : 1, ok);
      };
      ok.onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go(); }; inp.oninput = function () { inp.classList.remove('err'); };
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 350);
    }
  }
  /* Formel-Hilfe: nur während die Frage gestellt ist, nie in der Lösung */
  function fxRows(keys) {
    var F = O.FX || {};
    return (keys || []).filter(function (k) { return F[k]; }).map(function (k) {
      return '<div class="fxitem"><div class="fxname">' + esc(F[k][0]) + '</div><div class="fxf">' + F[k][1].split('\n').map(function (l) { return '<div' + (/[=≈]/.test(l) ? ' class="eq"' : '') + '>' + md(l).replace(/^<p>|<\/p>$/g, '') + '</div>'; }).join('') + '</div></div>';
    }).join('');
  }
  function openFx(keys) {
    var rows = fxRows(keys);
    openSheetHtml('<h2 style="margin:0 0 4px">🧮 Formeln</h2><p class="fxsub">Was du für diese Aufgabe brauchst – rechnen musst du selbst 😉</p>' + rows + '<button class="btn main block" style="margin-top:14px" id="fxclose">Zurück zur Aufgabe</button>', function (box) {
      box.querySelector('#fxclose').onclick = function () { box.remove(); };
    });
  }
  function answer(ai, btn) {
    var fxb = $('.fxwrap'); if (fxb) fxb.remove(); closeSheets();
    var it = Q.items[Q.i], right = ai === 0, pctBefore = chapterProgress(it.n); Q.lastRight = right;
    var tb_ = $('#tipbtn'); if (tb_) tb_.disabled = true;
    $$('.opt').forEach(function (b) { b.disabled = true; var a = +b.dataset.a; if (a === 0) b.classList.add('right'); else if (b === btn) b.classList.add('wrong'); else b.classList.add('dim'); });
    var r = S.q[it.id] || { b: 0, n: 0, c: 0, t: 0 };
    r.n++; r.t = Date.now(); touchCh(it.n);
    var qsec = Math.min(180, (Date.now() - (Q.qStart || Date.now())) / 1000); Q.sec = (Q.sec || 0) + qsec; addTime(it.n, it.t, 'q', qsec);
    S.answered++;
    var gain = 0;
    if (right) {
      r.b = Math.min(5, (S.q[it.id] ? r.b : 0) + 1); r.c++; S.correct++;
      Q.ok++; Q.combo++; Q.maxCombo = Math.max(Q.maxCombo, Q.combo); S.bestCombo = Math.max(S.bestCombo, Q.combo);
      gain = 10 + Math.min(Q.combo - 1, 5) * 2;
      if (Q.tipUsed) gain = Math.ceil(gain / 2);
      sfx('ok', Q.combo);
      Q.wrongRow = 0;
      if (MOT.combo[Q.combo]) { if (Q.combo >= 5) confetti(60); pep(rnd(MOT.combo[Q.combo]), Q.combo >= 8 ? 'cool' : 'party', true); }
    } else { r.b = 0; Q.combo = 0; Q.wrong.push(it); sfx('bad'); if (navigator.vibrate) navigator.vibrate(60); Q.wrongRow = (Q.wrongRow || 0) + 1; if (Q.wrongRow === 2 || Q.wrongRow === 4) pep(rnd(MOT.wrong), 'think', true); }
    if (Q.i + 1 === Math.ceil(Q.items.length / 2) && Q.items.length >= 10) setTimeout(function () { pep(rnd(MOT.half).replace('{ok}', Q.ok).replace('{cnt}', Q.i + 1), Q.ok >= (Q.i + 1) * .7 ? 'cool' : 'strong'); }, 900);
    S.q[it.id] = r; addPct(chapterProgress(it.n) - pctBefore); save(); syncSoon(1500);
    if (gain) { Q.xp += gain; addXp(gain, btn); }
    var c = $('#combo'); c.textContent = Q.combo >= 2 ? '🔥×' + Q.combo : ''; c.classList.remove('pop'); void c.offsetWidth; if (Q.combo >= 2) c.classList.add('pop');
    var praise = ['Richtig!', 'Super!', 'Stark!', 'Genau so!', 'Perfekt!', 'Klasse!', 'Volltreffer!'], comfort = ['Nicht ganz.', 'Knapp daneben.', 'Fast!', 'Das sitzt beim nächsten Mal.'];
    var fb = $('#fb'), reason = right ? '' : (it.w ? it.w[ai - 1] : (it.wr && (it.wr[it.a[ai]] || it.wr[it.given]))) || '';
    fb.className = 'fb ' + (right ? 'good' : 'bad');
    fb.innerHTML = '<div class="inner"><h3>' + (right ? '✅ ' + praise[Math.floor(Math.random() * praise.length)] + (gain ? ' <span style="color:#ffd166;font-size:15px">+' + gain + ' XP</span>' : '') : '💡 ' + comfort[Math.floor(Math.random() * comfort.length)]) + '</h3>' +
      (right ? '<div class="why ok"><b>✔ Warum das stimmt</b></div>' : '<div class="why bad"><span class="ans bad">' + md(it.a[ai]).replace(/^<p>|<\/p>$/g, '') + '</span>' + (reason ? '<div class="reason">' + md(reason).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') + '</div><div class="why ok"><span class="ans ok">' + md(it.a[0]).replace(/^<p>|<\/p>$/g, '') + '</span></div><div class="why"><b>Erklärung</b></div>') +
      '<div class="ex">' + md(it.e) + '</div><div class="row"><button class="info" id="info" title="Im Lerntext nachlesen">i</button><button class="btn ' + (right ? 'ok' : 'main') + ' block" id="next">' + (Q.i + 1 < Q.items.length ? 'Weiter' : 'Auswertung') + '</button></div></div>';
    requestAnimationFrame(function () { fb.classList.add('on'); });
    $('#info').onclick = function () { openExplain(it, ai, right, reason); };
    $('#next').onclick = function () {
      Q.i++; if (Q.i >= Q.items.length) { result(); return; }
      if (Q.i >= Q.nextCheer && Q.items.length - Q.i >= 2) { Q.nextCheer = Q.i + 4 + Math.floor(Math.random() * 4); $('#fb').classList.remove('on'); showCheer(Q.lastRight, renderQ); }
      else renderQ();
    };
  }
  function grade(pct) {
    var t = [[.95, '1,0'], [.9, '1,3'], [.85, '1,7'], [.8, '2,0'], [.75, '2,3'], [.7, '2,7'], [.65, '3,0'], [.6, '3,3'], [.55, '3,7'], [.5, '4,0']];
    for (var i = 0; i < t.length; i++) if (pct >= t[i][0] - 1e-9) return t[i][1];
    return '5,0';
  }
  function result() {
    var total = Q.items.length, pct = Q.ok / total, perfect = Q.ok === total;
    var bonus = 20 + (perfect ? 50 : 0);
    S.tests++; if (perfect) S.perfect++; syncSoon(800);
    (S.hist = S.hist || []).push({ d: Date.now(), n: Q.n, tid: Q.tid, ok: Q.ok, total: total, sec: Math.round(Q.sec || 0) }); if (S.hist.length > 400) S.hist = S.hist.slice(-400);
    save();
    addXp(bonus);
    var after = Q.tid === 'code' ? codeMastery(Q.n) : Q.tid === 'alle' ? chapterProgress(Q.n) : mastery(Q.n, Q.tid);
    var openList = Q.tid === 'code' ? codeItems(Q.n) : Q.tid === 'alle' ? O.chapters[Q.n].topics.reduce(function (a, t) { return a.concat(pool(Q.n, t.id)); }, []) : pool(Q.n, Q.tid);
    var openN = openList.filter(function (it) { var r = S.q[it.id]; return !r || r.b === 0; }).length;
    var ms = [.25, .5, .75, 1].filter(function (m) { return Q.masteryBefore < m && after >= m; }).pop();
    if (ms) setTimeout(function () { cheer({ title: ms === 1 ? 'Komplett gemeistert! 👑' : Math.round(ms * 100) + ' % gemeistert!', text: ms === 1 ? 'Du hast ' + (Q.tid === 'alle' ? 'das ganze Kapitel' : 'dieses Thema') + ' gemeistert. Respekt!' : 'Schon ' + Math.round(ms * 100) + ' % ' + (Q.tid === 'alle' ? 'von Kapitel ' + Q.n : 'dieses Themas') + ' sitzen. Noch ' + openN + ' offene Fragen bis zum Ziel.', progress: after, mood: ms === 1 ? 'cool' : 'party' }); }, 1200);
    var emoji = perfect ? '🏆' : pct >= .8 ? '🎉' : pct >= .6 ? '💪' : pct >= .4 ? '📈' : '🌱';
    var msg = perfect ? 'Fehlerfrei! Das ist Meisterklasse.' : pct >= .8 ? 'Richtig stark – fast alles sitzt!' : pct >= .6 ? 'Gute Basis! Die Wiederholungen bringen dich auf 100 %.' : pct >= .4 ? 'Du kommst voran. Hör dir den Podcast nochmal an!' : 'Jeder Anfang zählt – die falschen Fragen kommen gezielt wieder.';
    sfx('win'); confetti(perfect ? 240 : pct >= .6 ? 120 : 40);
    var gr = grade(pct), gcol = pct >= .85 ? '#7ff0b2' : pct >= .65 ? '#ffd166' : pct >= .5 ? '#ffb347' : '#ff8a95';
    app.innerHTML = '<div class="result"><div class="big">' + emoji + '</div><h1>' + Q.ok + ' von ' + total + ' richtig</h1>' +
      (Q.tid === 'alle' ? '<div class="gradebox"><div><small>Deine Note</small><b style="color:' + gcol + '">' + gr + '</b></div><div><small>richtig</small><b>' + Math.round(pct * 100) + ' %</b></div><div><small>Zeit</small><b>' + fmt(Q.sec || 0) + '</b></div></div><div style="font-size:12px;color:var(--faint);margin-top:-4px">Notenschlüssel wie an Unis üblich: ab 50 % bestanden (4,0), ab 95 % 1,0</div>' : '<div style="font-weight:800;color:#c9c3ff">' + Math.round(pct * 100) + ' % richtig · ' + fmt(Q.sec || 0) + ' Min.</div>') + '<p style="color:var(--dim)">' + msg + '</p>' +
      '<div class="motcard">' + chippy(pct >= .8 ? 'party' : pct >= .5 ? 'strong' : 'think', 54) + '<div>' + (openN ? 'Noch <b>' + openN + '</b> offene oder falsche Fragen ' + (Q.tid === 'alle' ? 'im Kapitel' : 'in diesem Thema') + ' – jede Runde werden es weniger!' : 'Keine offenen Fragen mehr – jetzt nur noch auffrischen! 🏆') + '</div></div>' +
      '<div class="stat-grid"><div><b style="color:#ffd166">+' + (Q.xp + bonus) + '</b><small>XP</small></div><div><b>🔥' + Q.maxCombo + '</b><small>beste Combo</small></div><div><b>' + Math.round(after * 100) + '%</b><small>Fortschritt ' + (after > Q.masteryBefore ? '▲' + Math.round((after - Q.masteryBefore) * 100) : '') + '</small></div></div>' +
      '<div style="display:grid;gap:10px"><a class="btn main block" href="#/k/' + Q.n + '/quiz/' + Q.tid + '?r=' + Date.now() + '">Nochmal ' + total + ' Fragen ↻</a><a class="btn block" href="#/k/' + Q.n + '">Zurück zum Kapitel</a></div>' +
      (Q.wrong.length ? '<div class="sec-title"><h2>Zum Wiederholen</h2><small>' + Q.wrong.length + '</small></div><div class="review">' + Q.wrong.map(function (it) {
        return '<div class="r"><b>' + md(it.q).replace(/<\/?p>/g, ' ') + '</b><div class="ans">✔ ' + md(it.a[0]).replace(/<\/?p>/g, '') + '</div><div style="margin-top:6px;color:var(--dim)">' + md(it.e).replace(/<\/?p>/g, ' ') + '</div><a class="btn sm" style="margin-top:8px" target="_blank" href="#/k/' + it.n + '/text/' + it.t + '/' + (it.s || 0) + (it.m ? '?m=' + encodeURIComponent(it.m) : '') + '">ℹ︎ Nachlesen</a></div>';
      }).join('') + '</div>' : '') + '</div>';
    checkBadges();
  }

  /* ================= Tipps (alle Quizfragen) ================= */
  /* Quelle: handgeschriebener Tipp (O.tips) oder Hinweis auf den passenden Podcast-Abschnitt (Antwort maskiert) */
  function tipInfo(it) {
    var t = (O.chapters[it.n].topics || []).filter(function (x) { return x.id === it.t; })[0], seg = t && t.segs && t.segs[it.s || 0], ptr = '';
    if (seg) {
      var fs = firstSentence(spoken(seg)), ans = String(it.a && it.a[0] || '').replace(/[*`„“"]/g, '').trim();
      if (ans.length > 3) fs = fs.split(ans).join('…');
      ptr = 'Schau im Podcast „' + t.title + '“, Abschnitt ' + ((it.s || 0) + 1) + ': „' + fs + '“';
    }
    return { custom: it.tip || '', ptr: ptr };
  }
  /* streicht eine falsche Antwort durch und zeigt den Hinweis; liefert false, wenn schon benutzt */
  function useTip(it, scope, after) {
    var info = tipInfo(it), html = '', box = $('.tipbox', scope);
    if (it.num == null) {
      var wrong = $$('.opt', scope).filter(function (b) { return +b.dataset.a !== 0 && !b.classList.contains('elim') && !b.disabled; });
      if (wrong.length > 1) { var w = wrong[Math.floor(Math.random() * wrong.length)]; w.classList.add('elim'); w.disabled = true; html += '<div class="tipline">✂️ Eine falsche Antwort ist durchgestrichen.</div>'; }
    } else {
      if (it.fx && it.fx.length) html += '<div class="tipline">🧮 Die passenden Formeln findest du unten rechts.</div>';
      if (it.hint || it.unit) html += '<div class="tipline">🎯 Gesucht: ' + esc((it.hint || 'eine Zahl') + (it.unit ? ' in ' + it.unit : '')) + '</div>';
    }
    if (info.custom) html += '<div class="tipline">' + md(info.custom).replace(/^<p>|<\/p>$/g, '') + '</div>';
    else if (info.ptr) html += '<div class="tipline">🎧 ' + esc(info.ptr) + '</div>';
    if (!html) html = '<div class="tipline">Lies die Frage nochmal ganz genau – jedes Wort zählt.</div>';
    if (box) { box.innerHTML = '<b>💡 Tipp</b><small>halbe XP für diese Frage</small>' + html; box.hidden = false; }
    sfx('tap'); if (after) after();
  }

  /* ================= Goldgräber-Expedition ================= */
  /* Jede richtige Antwort gräbt eine Schicht tiefer. 3 Grubenlampen = 3 Fehler. Unten wartet der Schatz (+300 XP). */
  var GOLD_LAYERS = [
    ['Oberfläche', '#7dd3fc', '#bae6fd', 'sky'], ['Mutterboden', '#7c4a26', '#5b3519', 'soil'], ['Lehm', '#b8662f', '#8f4b22', 'clay'], ['Kies', '#8b7d6b', '#6b5e4f', 'gravel'],
    ['Sandstein', '#d6a66a', '#b9874d', 'sand'], ['Kohleflöz', '#3a3633', '#1f1c1a', 'coal'], ['Granit', '#8d8a8f', '#5e5b62', 'granite'], ['Unterirdischer See', '#2c5a7a', '#173a52', 'water'],
    ['Kristallhöhle', '#4b2d73', '#2b1847', 'crystal'], ['Basalt', '#3c4250', '#252a35', 'basalt'], ['Glutgestein', '#7a2b12', '#4a1408', 'magma'], ['Goldader', '#6b5212', '#3d2e08', 'gold'],
    ['Schatzkammer', '#5a4310', '#2e2206', 'treasure']];
  function goldDecor(i, kind) {
    var r = rng(hash('gold' + i)), s = '', k;
    var dots = function (n, col, rmin, rmax) { var o = ''; for (k = 0; k < n; k++) o += '<ellipse cx="' + (r() * 400).toFixed(1) + '" cy="' + (r() * 128).toFixed(1) + '" rx="' + (rmin + r() * (rmax - rmin)).toFixed(1) + '" ry="' + (rmin * .7 + r() * (rmax - rmin) * .7).toFixed(1) + '" fill="' + col + '" opacity="' + (.35 + r() * .5).toFixed(2) + '"/>'; return o; };
    if (kind === 'sky') {
      s = '<defs><radialGradient id="gsun"><stop offset="0" stop-color="#fff7c2"/><stop offset=".55" stop-color="#ffd166"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>' +
        '<circle cx="330" cy="34" r="34" fill="url(#gsun)"/><circle cx="330" cy="34" r="15" fill="#fff3b0"/>' +
        '<g fill="#fff" opacity=".9"><ellipse cx="80" cy="30" rx="30" ry="10"/><ellipse cx="100" cy="24" rx="20" ry="12"/><ellipse cx="200" cy="48" rx="26" ry="8"/><ellipse cx="216" cy="43" rx="16" ry="9"/></g>' +
        '<path d="M0 98 Q60 70 120 92 T240 88 T400 84 V128 H0Z" fill="#4ade80"/><path d="M0 108 Q80 92 170 104 T400 100 V128 H0Z" fill="#22c55e"/>' +
        '<g fill="#15803d">' + Array.apply(null, Array(26)).map(function (_, j) { var x = j * 16 + r() * 6; return '<path d="M' + x.toFixed(1) + ' 110 l3 -9 l3 9z"/>'; }).join('') + '</g>' +
        '<g transform="translate(168 64)"><rect x="0" y="6" width="8" height="58" fill="#7c4a1e"/><rect x="56" y="6" width="8" height="58" fill="#7c4a1e"/><rect x="-6" y="0" width="76" height="10" rx="2" fill="#92582a"/><rect x="8" y="14" width="48" height="50" fill="#1c1209"/><text x="32" y="-4" text-anchor="middle" font-size="11" font-weight="900" fill="#7c4a1e">MINE</text></g>' +
        '<g transform="translate(60 92)"><rect x="0" y="0" width="30" height="16" rx="3" fill="#6b7280"/><circle cx="7" cy="18" r="4" fill="#374151"/><circle cx="23" cy="18" r="4" fill="#374151"/><ellipse cx="15" cy="1" rx="11" ry="4" fill="#fbbf24"/></g>';
      return s;
    }
    if (kind === 'soil') s = dots(16, '#3f2410', 2, 6) + '<g stroke="#e9c79b" stroke-width="2" fill="none" opacity=".55"><path d="M40 0 q6 20 -4 40 q-8 16 4 30"/><path d="M300 0 q-8 24 6 44"/><path d="M210 0 q4 14 -6 26"/></g><path d="M120 80 q10 -8 20 0 q10 8 20 0" stroke="#f9a8d4" stroke-width="5" fill="none" stroke-linecap="round"/>';
    else if (kind === 'clay') s = dots(14, '#7a3d14', 3, 9) + '<g stroke="#d6814a" stroke-width="3" fill="none" opacity=".5"><path d="M0 40 q100 -16 200 0 t200 0"/><path d="M0 90 q100 14 200 0 t200 0"/></g>';
    else if (kind === 'gravel') s = dots(46, '#c5b9a8', 3, 8) + dots(30, '#4b4135', 2, 6);
    else if (kind === 'sand') s = '<g fill="none" stroke-width="5" opacity=".45"><path d="M0 24 q100 10 200 0 t200 0" stroke="#f3d29b"/><path d="M0 58 q100 -10 200 0 t200 0" stroke="#a87a42"/><path d="M0 96 q100 12 200 0 t200 0" stroke="#f3d29b"/></g>' + dots(20, '#f7e2b8', 1, 3) + '<path d="M300 70 q14 -12 28 0 q-14 12 -28 0" fill="#e9d5b0" opacity=".8"/><circle cx="311" cy="69" r="2" fill="#7c5a2e"/>';
    else if (kind === 'coal') s = dots(24, '#0b0a09', 6, 16) + dots(14, '#5c5650', 2, 4) + '<g fill="#9ca3af" opacity=".7"><circle cx="90" cy="44" r="1.6"/><circle cx="260" cy="88" r="1.6"/><circle cx="340" cy="30" r="1.4"/></g>';
    else if (kind === 'granite') s = dots(60, '#e5e7eb', 1, 3) + dots(40, '#1f2937', 1, 3) + dots(20, '#f9a8d4', 1, 2);
    else if (kind === 'water') s = '<path d="M0 70 q50 -12 100 0 t100 0 t100 0 t100 0 V128 H0Z" fill="#38bdf8" opacity=".35"/><path d="M0 80 q50 -10 100 0 t100 0 t100 0 t100 0" stroke="#bae6fd" stroke-width="2" fill="none" opacity=".7"/>' +
        '<g fill="#bae6fd" opacity=".8"><path d="M60 0 v14 a4 4 0 1 0 1 0z"/><path d="M230 0 v22 a4 4 0 1 0 1 0z"/><path d="M350 0 v10 a4 4 0 1 0 1 0z"/></g>' + '<g transform="translate(300 96)" fill="#fbbf24"><path d="M0 0 q10 -8 20 0 q-10 8 -20 0z"/><path d="M20 0 l8 -6 v12z"/><circle cx="5" cy="-1" r="1.5" fill="#1f2937"/></g>';
    else if (kind === 'crystal') {
      s = dots(10, '#1e1030', 4, 10);
      for (k = 0; k < 9; k++) { var x = 20 + r() * 360, y = 128 - (r() > .5 ? 0 : 128), h = 18 + r() * 34, w = 7 + r() * 8, col = ['#c084fc', '#a78bfa', '#67e8f9', '#f0abfc'][k % 4], up = y > 64 ? -1 : 1;
        s += '<polygon points="' + (x - w) + ',' + y + ' ' + x + ',' + (y + up * h) + ' ' + (x + w) + ',' + y + '" fill="' + col + '" opacity=".9"/><polygon points="' + x + ',' + (y + up * h) + ' ' + (x + w) + ',' + y + ' ' + x + ',' + y + '" fill="#fff" opacity=".28"/>'; }
    } else if (kind === 'basalt') { s = ''; for (k = 0; k < 12; k++) s += '<path d="M' + (k * 34) + ' 0 l14 8 v120 l-14 -6z" fill="#11151d" opacity=".55"/>'; s += dots(10, '#64748b', 1, 3); }
    else if (kind === 'magma') s = '<g fill="none" stroke-linecap="round"><path d="M0 40 l60 10 l40 -14 l70 22 l60 -12 l80 18 l90 -10" stroke="#fb923c" stroke-width="5" opacity=".8"/><path d="M0 40 l60 10 l40 -14 l70 22 l60 -12 l80 18 l90 -10" stroke="#fde047" stroke-width="1.6"/><path d="M30 110 l50 -20 l60 14 l50 -18" stroke="#f97316" stroke-width="4" opacity=".7"/></g>' + dots(16, '#fb923c', 1, 3);
    else if (kind === 'gold') { s = '<g fill="none" stroke-linecap="round"><path d="M0 30 q60 30 120 6 t140 20 t140 -10" stroke="#fbbf24" stroke-width="7" opacity=".85"/><path d="M0 30 q60 30 120 6 t140 20 t140 -10" stroke="#fff3b0" stroke-width="2"/><path d="M40 108 q50 -26 110 -6 t120 -10" stroke="#f59e0b" stroke-width="5" opacity=".8"/></g>' + dots(22, '#fcd34d', 2, 5); }
    else if (kind === 'treasure') s = '<g fill="#fcd34d" opacity=".75">' + Array.apply(null, Array(30)).map(function () { return '<circle cx="' + (r() * 400).toFixed(1) + '" cy="' + (100 + r() * 28).toFixed(1) + '" r="' + (3 + r() * 4).toFixed(1) + '"/>'; }).join('') + '</g>' +
        '<g id="gchest" transform="translate(240 58)"><rect x="0" y="22" width="70" height="42" rx="6" fill="#92400e" stroke="#451a03" stroke-width="3"/><rect x="0" y="34" width="70" height="7" fill="#fbbf24"/><rect x="30" y="30" width="10" height="16" rx="2" fill="#fde047" stroke="#a16207" stroke-width="2"/>' +
        '<g class="glid"><path d="M0 24 q35 -26 70 0 z" fill="#b45309" stroke="#451a03" stroke-width="3"/><rect x="0" y="18" width="70" height="7" fill="#fbbf24"/></g></g>';
    return s;
  }
  function goldMiner() {
    return '<svg viewBox="0 0 90 100" class="gminer-svg">' +
      '<ellipse cx="45" cy="97" rx="24" ry="4" fill="rgba(0,0,0,.35)"/>' +
      '<g class="gpick"><rect x="60" y="20" width="5" height="46" rx="2" fill="#8b5a2b" transform="rotate(28 62 60)"/><path d="M50 22 q22 -14 44 4 q-22 -6 -44 2z" fill="#cbd5e1" stroke="#475569" stroke-width="2" transform="rotate(28 62 60)"/></g>' +
      '<rect x="31" y="66" width="10" height="24" rx="3" fill="#1e3a8a"/><rect x="49" y="66" width="10" height="24" rx="3" fill="#1e3a8a"/><rect x="28" y="86" width="15" height="8" rx="3" fill="#3f2a14"/><rect x="47" y="86" width="15" height="8" rx="3" fill="#3f2a14"/>' +
      '<rect x="26" y="44" width="38" height="30" rx="9" fill="#2563eb"/><rect x="32" y="48" width="26" height="16" rx="4" fill="#3b82f6"/><circle cx="37" cy="52" r="2" fill="#fbbf24"/><circle cx="53" cy="52" r="2" fill="#fbbf24"/>' +
      '<rect x="18" y="48" width="10" height="20" rx="5" fill="#2563eb"/><circle cx="23" cy="69" r="5" fill="#f5c9a6"/>' +
      '<circle cx="45" cy="34" r="15" fill="#f5c9a6"/><path d="M31 38 q14 18 28 0 q-2 10 -14 12 q-12 -2 -14 -12z" fill="#92400e"/><circle cx="40" cy="32" r="2" fill="#1f2937"/><circle cx="50" cy="32" r="2" fill="#1f2937"/><ellipse cx="45" cy="37" rx="3" ry="2" fill="#e8a27f"/>' +
      '<path d="M28 27 q17 -22 34 0 z" fill="#facc15" stroke="#a16207" stroke-width="2"/><rect x="25" y="25" width="40" height="5" rx="2.5" fill="#eab308"/><circle cx="45" cy="18" r="5" fill="#fef9c3" stroke="#a16207" stroke-width="1.5" class="glamp"/>' +
      '</svg>';
  }
  /* ================= Karriereleiter: 5 Job-Spiele (pro Kapitel eigener Fortschritt) ================= */
  /* Jede richtige Antwort = ein Arbeitsschritt. 3 Leben. Level geschafft → Beförderung. In Level 5 (CEO) bleibt man. */
  var GAME_CH = { 22: 1, 26: 1 };
  function gameOn(n) { return !!O.chapters[n]; }   /* seit 2026-12-22 in allen Kapiteln (GAME_CH nur noch historisch) */
  var JOBS = [
    { id: 'mine', lvl: 1, job: 'Bergarbeiter', place: 'Goldmine', icon: '⛏️', steps: 8, xp: 100, life: '🏮', okTxt: 'Richtig – weitergraben!', badTxt: 'Steinschlag! Eine Grubenlampe ist aus.', intro: 'Grab dich mit richtigen Antworten bis zur Goldader.' },
    { id: 'lager', lvl: 2, job: 'Gabelstapler-Fahrer', place: 'Logistiklager', icon: '📦', steps: 9, xp: 150, life: '🛞', okTxt: 'Richtig – Kiste eingelagert!', badTxt: 'Kiste runtergefallen! Ein Reifen ist platt.', intro: 'Stapel alle Kisten ins Hochregal.' },
    { id: 'buero', lvl: 3, job: 'Sachbearbeiter', place: 'Großraumbüro', icon: '🗂️', steps: 10, xp: 200, life: '☕', okTxt: 'Richtig – Akte erledigt!', badTxt: 'Kaffee verschüttet! Eine Tasse weniger.', intro: 'Arbeite den Aktenberg bis zum Feierabend ab.' },
    { id: 'boss', lvl: 4, job: 'Abteilungsleiter', place: 'Vorstandsetage', icon: '📈', steps: 11, xp: 250, life: '🤝', okTxt: 'Richtig – die Zahlen steigen!', badTxt: 'Der Vorstand runzelt die Stirn …', intro: 'Überzeug den Vorstand mit steigenden Zahlen.' },
    { id: 'ceo', lvl: 5, job: 'CEO', place: 'Mondmission', icon: '🚀', steps: 12, xp: 400, life: '💰', okTxt: 'Richtig – Bauteil montiert!', badTxt: 'Bauteil abgestürzt! Ein Investor springt ab.', intro: 'Bau deine Firmenrakete und flieg zum Mond.' }];
  function career(n) { var c = (S.career || {})[n] || {}; return { lvl: Math.min(5, Math.max(1, c.lvl || 1)), w5: c.w5 || 0 }; }
  var C = null;
  function goldPool(n) {
    var items = []; O.chapters[n].topics.forEach(function (t) { items = items.concat(pool(n, t.id)); });
    return pick(items, Math.min(items.length, 45)).map(function (it) { return Object.assign({}, it, { order: shuffle(it.a.map(function (_, i) { return i; })) }); });
  }
  function careerCard(n) {
    if (!gameOn(n)) return '';
    var cr = career(n), J = JOBS[cr.lvl - 1];
    return '<a class="big-quiz gold-btn" href="#/k/' + n + '/job"><div class="ic">' + J.icon + '</div><div style="flex:1"><b style="font-size:17px">Karriereleiter · Level ' + J.lvl + '</b>' +
      '<div style="color:#fde68a;font-size:13px;font-weight:700">' + esc(J.job) + ' · ' + esc(J.place) + (cr.w5 ? ' · 🏆×' + cr.w5 : '') + '</div>' +
      '<div class="ladder">' + JOBS.map(function (x) { return '<i class="' + (x.lvl < J.lvl ? 'done' : x.lvl === J.lvl ? 'now' : '') + '" title="' + esc(x.job) + '">' + x.icon + '</i>'; }).join('<s></s>') + '</div></div><span style="font-size:22px">›</span></a>';
  }
  /* Szenen-Bühne: feste Größe 400 × 260, wird in die Szene eingepasst */
  function stageFit() {
    var sc = $('#gscene'), st = $('#stage'); if (!sc || !st) return;
    var s = Math.min(sc.clientWidth / 400, sc.clientHeight / 260);
    st.style.transform = 'translateX(-50%) scale(' + s + ')';
  }
  window.addEventListener('resize', function () { stageFit(); if (C && C.J.id === 'mine') mineCam(true); });
  function fxBurst(cls, n, x, y, col, spread) {
    var fx = $('#gfx'); if (!fx) return;
    for (var k = 0; k < n; k++) {
      var p = document.createElement('i'); p.className = cls;
      p.style.left = (x + (Math.random() - .5) * 30) + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--dx', ((Math.random() - .5) * (spread || 220)).toFixed(0) + 'px'); p.style.setProperty('--dy', (-50 - Math.random() * 120).toFixed(0) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg'); if (col) p.style.background = col;
      p.style.animationDelay = (Math.random() * .15).toFixed(2) + 's';
      fx.appendChild(p); setTimeout(function (x_) { x_.remove(); }.bind(null, p), 1500);
    }
  }
  function fxAt(el, dy) { var s = $('#gscene').getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2 + (dy || 0)]; }

  /* ---------- Level 1: Goldmine ---------- */
  var MINE_IDX = [0, 1, 2, 3, 5, 6, 8, 11, 12], MINE_LH = 128;
  function mineCam(now) {
    var sc = $('#gscene'), w = $('#gworld'), m = $('#gminer'); if (!sc || !w) return;
    var mh = 84, top = C.prog * MINE_LH + MINE_LH - mh - 6;
    m.style.top = top + 'px';
    var y = Math.max(0, top + mh / 2 - sc.clientHeight * .52);
    w.style.transition = now ? 'none' : ''; w.style.transform = 'translateY(' + (-y) + 'px)';
    $('#gdark').style.opacity = Math.min(.82, C.prog * .1);
  }
  var SCENES = {
    mine: {
      html: function () {
        return '<div class="gworld" id="gworld">' + MINE_IDX.map(function (gi, i) {
          var L = GOLD_LAYERS[gi];
          return '<div class="glayer gl-' + L[3] + (i === 0 ? ' dug' : '') + '" data-i="' + i + '" style="height:' + MINE_LH + 'px;--c1:' + L[1] + ';--c2:' + L[2] + '"><svg class="gdeco" viewBox="0 0 400 128" preserveAspectRatio="xMidYMid slice">' + goldDecor(gi, L[3]) + '</svg>' +
            (i ? '<div class="gtun"><i class="beam l"></i><i class="beam r"></i><i class="beam t"></i></div><svg class="gcrack" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 0 L44 24 L56 40 L40 62 L52 78 L46 100 M44 24 L28 30 M56 40 L74 44 M40 62 L22 70 M52 78 L70 86" stroke="rgba(0,0,0,.65)" stroke-width="2.2" fill="none"/></svg>' : '') +
            '<span class="gname"><b>' + L[0] + '</b>' + (i ? (i * 10) + ' m' : 'Start') + '</span></div>';
        }).join('') + '<div class="gminer" id="gminer">' + goldMiner() + '</div></div><div class="gdark" id="gdark"></div>';
      },
      init: function () { mineCam(true); },
      step: function (k, done) {
        var m = $('#gminer'), next = $('.glayer[data-i="' + k + '"]'), L = GOLD_LAYERS[MINE_IDX[k]];
        m.classList.remove('dig'); void m.offsetWidth; m.classList.add('dig'); next.classList.add('crack'); sfx('dig');
        var hits = 0, iv = setInterval(function () { hits++; var p = fxAt(m, 36); fxBurst('gpart', 8, p[0], p[1], L[1]); if (hits < 3) sfx('dig'); if (hits >= 3) clearInterval(iv); }, 300);
        setTimeout(function () {
          next.classList.remove('crack'); next.classList.add('dug'); m.classList.remove('dig'); mineCam(); jobHud();
          if (k < JOBS[0].steps && Math.random() < .3) setTimeout(function () { C.xp += 5; addXp(5); jobHud(); var p = fxAt(m, 30); fxBurst('gnug', 10, p[0], p[1]); sfx('coin'); toast('✨ Goldnugget gefunden! +5 XP'); }, 700);
          setTimeout(done, 900);
        }, 1000);
      },
      fail: function () {
        var fx = $('#gfx'), sc = $('#gscene'), m = $('#gminer'), r = document.createElement('i'), p = fxAt(m, -40);
        r.className = 'grock'; r.style.left = (p[0] - 14) + 'px'; r.style.setProperty('--ty', (p[1] + 10) + 'px'); fx.appendChild(r); setTimeout(function () { r.remove(); }, 1300);
        setTimeout(function () { shake(); m.classList.add('hurt'); setTimeout(function () { m.classList.remove('hurt'); }, 600); var q = fxAt(m, 0); fxBurst('gpart', 10, q[0], q[1], '#6b7280'); sfx('thud'); }, 480);
      },
      win: function (done) { var ch = $('#gchest'); if (ch) ch.classList.add('open'); var p = fxAt($('#gminer'), 0); fxBurst('gnug', 26, p[0] + 60, p[1]); sfx('coin'); setTimeout(done, 1500); }
    },

    /* ---------- Level 2: Logistiklager ---------- */
    lager: {
      html: function (J) {
        var rack = '', k;
        for (k = 0; k < 3; k++) rack += '<i class="lbeam" style="top:' + (210 - k * 60) + 'px"></i>';
        for (k = 0; k < 4; k++) rack += '<i class="lpost" style="left:' + (208 + k * 60) + 'px"></i>';
        var pal = ''; for (k = 0; k < J.steps; k++) pal += '<i class="lbox pal" data-k="' + k + '" style="left:' + (98 + (k % 2) * 28) + 'px;bottom:' + (44 + Math.floor(k / 2) * 22) + 'px;width:26px;height:22px"></i>';
        return '<div class="stage lager" id="stage"><div class="lwall"></div><div class="lgate"><i></i></div><div class="lwin"></div><div class="llamp" style="left:120px"></div><div class="llamp" style="left:300px"></div>' +
          '<div class="lfloor"></div><div class="lline"></div>' + rack + '<div class="lpallet"></div>' + pal +
          '<div class="lsign" id="lsign">LAGER VOLL ✓</div>' +
          '<div class="fl" id="fl" style="left:4px"><div class="fork" id="fork"><i class="lbox carry" id="carry"></i></div>' +
          '<svg viewBox="0 0 96 80" class="flsvg"><rect x="2" y="6" width="6" height="64" rx="2" fill="#6b7280"/><rect x="12" y="6" width="6" height="64" rx="2" fill="#6b7280"/>' +
          '<path d="M30 30 h34 l10 18 v16 h-48 z" fill="#facc15" stroke="#a16207" stroke-width="2"/><path d="M38 6 h26 l4 24 h-34 z" fill="none" stroke="#1f2937" stroke-width="3"/><rect x="36" y="2" width="32" height="5" rx="2" fill="#1f2937"/>' +
          '<rect x="70" y="40" width="22" height="24" rx="4" fill="#374151"/><circle cx="36" cy="68" r="10" fill="#111827"/><circle cx="36" cy="68" r="4" fill="#9ca3af"/><circle cx="72" cy="68" r="10" fill="#111827"/><circle cx="72" cy="68" r="4" fill="#9ca3af"/>' +
          '<circle cx="50" cy="20" r="6" fill="#f5c9a6"/><rect x="44" y="26" width="12" height="10" rx="3" fill="#ea580c"/><path d="M43 17 q7 -9 14 0z" fill="#facc15"/><circle cx="66" cy="4" r="3" fill="#fb923c" class="lbeacon"/></svg></div></div>';
      },
      init: function () { stageFit(); },
      step: function (k, done) {
        var fl = $('#fl'), fork = $('#fork'), carry = $('#carry'), idx = k - 1, col = idx % 3, row = Math.floor(idx / 3);
        var src = $('.lbox.pal[data-k="' + (JOBS[1].steps - k) + '"]');
        fl.style.left = '20px'; sfx('whoosh');
        setTimeout(function () { if (src) src.style.opacity = 0; carry.classList.add('on'); sfx('pop'); }, 620);
        setTimeout(function () { fl.style.left = (132 + col * 60) + 'px'; fork.style.bottom = (15 + row * 60) + 'px'; sfx('whoosh'); }, 820);
        setTimeout(function () {
          carry.classList.remove('on');
          var b = document.createElement('i'); b.className = 'lbox placed'; b.style.left = (214 + col * 60) + 'px'; b.style.top = (210 - row * 60 - 40) + 'px'; $('#stage').appendChild(b); sfx('stamp');
          fork.style.bottom = '14px'; fl.style.left = '4px'; jobHud();
        }, 1900);
        setTimeout(done, 2100);
      },
      fail: function () {
        var fl = $('#fl'), carry = $('#carry');
        carry.classList.add('on'); fl.classList.add('wobble'); sfx('thud');
        setTimeout(function () { carry.classList.remove('on'); var b = document.createElement('i'); b.className = 'lbox fall'; b.style.left = (parseFloat(fl.style.left) + 82) + 'px'; b.style.top = '170px'; $('#stage').appendChild(b); shake(); setTimeout(function () { var p = fxAt(b, 10); fxBurst('gpart', 12, p[0], p[1], '#c08a4a'); b.remove(); }, 650); }, 300);
        setTimeout(function () { fl.classList.remove('wobble'); }, 900);
      },
      win: function (done) { $('#lsign').classList.add('on'); $$('.lbox.placed').forEach(function (b, i) { setTimeout(function () { b.classList.add('glow'); }, i * 80); }); sfx('win'); setTimeout(done, 1500); }
    },

    /* ---------- Level 3: Büro ---------- */
    buero: {
      html: function (J) {
        var inb = '', k, cols = ['#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa'];
        for (k = 0; k < J.steps; k++) inb += '<i class="bfile" data-k="' + k + '" style="left:52px;bottom:' + (86 + k * 7) + 'px;background:' + cols[k % 5] + '"></i>';
        return '<div class="stage buero" id="stage"><div class="bwall"></div><div class="bwin"><i class="bsky" id="bsky"></i><i class="bsun" id="bsun"></i><i class="bcity"></i><i class="bframe"></i></div>' +
          '<div class="bclock"><i class="bh" id="bh"></i><i class="bm" id="bm"></i></div><div class="bplant"></div><div class="bposter">TEAM<br>SPIRIT</div>' +
          '<div class="bdesk"></div><div class="bmon"><i id="bscreen">📊</i></div><div class="btray l"></div><div class="btray r"></div>' + inb +
          '<div class="bstamp" id="bstamp"><i></i></div><div class="bmug" id="bmug"></div><div class="bspill" id="bspill"></div><div class="bsign" id="bsign">FEIERABEND 🎉</div></div>';
      },
      init: function () { stageFit(); buroTime(0); },
      step: function (k, done) {
        var f = $('.bfile[data-k="' + (JOBS[2].steps - k) + '"]'), st = $('#bstamp');
        if (!f) { done(); return; }
        f.classList.add('top'); f.style.left = '128px'; f.style.bottom = '100px'; sfx('whoosh');
        setTimeout(function () { st.classList.remove('hit'); void st.offsetWidth; st.classList.add('hit'); sfx('stamp'); setTimeout(function () { f.classList.add('done'); }, 160); }, 520);
        setTimeout(function () { f.style.left = '296px'; f.style.bottom = (86 + (k - 1) * 7) + 'px'; sfx('pop'); buroTime(k / JOBS[2].steps); jobHud(); }, 1150);
        setTimeout(done, 1500);
      },
      fail: function () { var m = $('#bmug'), sp = $('#bspill'); m.classList.remove('tip'); void m.offsetWidth; m.classList.add('tip'); sp.classList.add('on'); sp.style.setProperty('--s', 1 + (3 - C.lives) * .35); sfx('thud'); shake(); },
      win: function (done) { $('#bsign').classList.add('on'); $('#bscreen').textContent = '✅'; sfx('win'); setTimeout(done, 1400); }
    },

    /* ---------- Level 4: Vorstand ---------- */
    boss: {
      html: function (J) {
        var bars = '', k, heads = '', cols = ['#fca5a5', '#fcd34d', '#a7f3d0', '#c4b5fd', '#93c5fd'];
        for (k = 0; k < J.steps; k++) bars += '<i class="vbar" data-k="' + k + '" style="left:' + (106 + k * 17) + 'px"></i>';
        for (k = 0; k < 5; k++) heads += '<div class="vman" data-k="' + k + '" style="left:' + (70 + k * 58) + 'px"><i class="vbody" style="background:' + ['#1e3a8a', '#374151', '#7f1d1d', '#065f46', '#4c1d95'][k] + '"></i><i class="vhead" style="background:' + cols[k] + '"></i><b class="vbub"></b></div>';
        return '<div class="stage boss" id="stage"><div class="vwall"></div><div class="vwin"></div><div class="vscreen"><span class="vtitle">Quartalszahlen</span><i class="vaxis"></i>' + bars + '<span class="vnum" id="vnum">+0 %</span><span class="vrocket" id="vrocket">🚀</span></div>' +
          '<div class="vlamp"></div>' + heads + '<div class="vtable"></div><div class="vme"><i class="vbody" style="background:#111827"></i><i class="vhead" style="background:#f5c9a6"></i><i class="vtie"></i></div></div>';
      },
      init: function () { stageFit(); },
      step: function (k, done) {
        var b = $('.vbar[data-k="' + (k - 1) + '"]'), h = 18 + k * (96 / JOBS[3].steps);
        b.style.height = h + 'px'; b.classList.add('on'); sfx('up');
        $('#vnum').textContent = '+' + (k * 9) + ' %';
        var m = $$('.vman')[Math.floor(Math.random() * 5)]; bubble(m, ['👍', '👏', '😮', '💯', '🔥'][k % 5]);
        jobHud(); setTimeout(done, 1100);
      },
      fail: function () { var m = $$('.vman')[Math.floor(Math.random() * 5)]; bubble(m, ['🤨', '😴', '😬'][Math.floor(Math.random() * 3)]); $('.vscreen').classList.remove('red'); void $('.vscreen').offsetWidth; $('.vscreen').classList.add('red'); sfx('thud'); shake(); },
      win: function (done) { $('#vrocket').classList.add('go'); $$('.vman').forEach(function (m, i) { setTimeout(function () { m.classList.add('stand'); bubble(m, '👏'); }, i * 120); }); sfx('win'); setTimeout(done, 1700); }
    },

    /* ---------- Level 5: CEO – Mondmission ---------- */
    ceo: {
      parts: ['engine', 'tank1', 'boostL', 'boostR', 'finL', 'finR', 'band', 'tank2', 'window', 'nose', 'ant', 'flag'],
      html: function () {
        var stars = '', k, r = rng(77); for (k = 0; k < 60; k++) stars += '<i style="left:' + (r() * 400).toFixed(0) + 'px;top:' + (r() * 900 - 700).toFixed(0) + 'px;animation-delay:' + (r() * 3).toFixed(1) + 's"></i>';
        return '<div class="stage ceo" id="stage"><div class="cworld" id="cworld"><div class="csky"></div><div class="cspace"></div><div class="cstars">' + stars + '</div><div class="cmoon" id="cmoon"><i></i><i></i><i></i></div>' +
          '<div class="ccloud" style="left:30px;top:40px"></div><div class="ccloud" style="left:270px;top:70px;transform:scale(.7)"></div>' +
          '<div class="ccity"><i style="left:0;height:40px"></i><i style="left:26px;height:62px"></i><i style="left:58px;height:30px"></i><i style="left:300px;height:56px"></i><i class="tower" style="left:330px;height:96px"></i><i style="left:368px;height:44px"></i></div>' +
          '<div class="cground"></div><div class="cpad"></div><div class="ctower"></div><div class="ccrane"><i class="arm"></i></div></div>' +
          '<div class="rocket" id="rocket">' + this.parts.map(function (p) { return '<i class="rp ' + p + '" data-p="' + p + '"></i>'; }).join('') + '<i class="flame" id="flame"></i></div>' +
          '<div class="csmoke" id="csmoke"></div><div class="ccount" id="ccount"></div></div>';
      },
      init: function () { stageFit(); },
      step: function (k, done) {
        var p = $('.rp[data-p="' + this.parts[k - 1] + '"]'); p.classList.add('drop'); sfx('whoosh');
        setTimeout(function () { p.classList.add('on'); sfx('stamp'); var q = fxAt(p, 6); fxBurst('gspark', 8, q[0], q[1], '#fde68a', 120); jobHud(); }, 520);
        setTimeout(done, 900);
      },
      fail: function () {
        var next = this.parts[C.prog] || 'tank1', p = document.createElement('i'); p.className = 'rp ' + next + ' miss'; $('#rocket').appendChild(p);
        sfx('thud'); setTimeout(function () { shake(); var q = fxAt(p, 0); fxBurst('gpart', 12, q[0], q[1], '#9ca3af'); }, 700); setTimeout(function () { p.remove(); }, 1500);
      },
      win: function (done) {
        var cnt = $('#ccount'), st = $('#stage'), n = 3;
        var tick = function () {
          cnt.textContent = n > 0 ? n : 'LIFT-OFF!'; cnt.classList.remove('on'); void cnt.offsetWidth; cnt.classList.add('on'); sfx(n > 0 ? 'tick' : 'launch');
          if (n > 0) { n--; setTimeout(tick, 800); return; }
          st.classList.add('launch'); $('#flame').classList.add('on'); $('#gscene').classList.add('launched');
          var sm = setInterval(function () { var p = fxAt($('#flame'), 10); fxBurst('gsmoke', 5, p[0], p[1], null, 160); }, 110);
          setTimeout(function () { clearInterval(sm); st.classList.add('space'); }, 2600);
          setTimeout(function () { st.classList.add('land'); sfx('win'); }, 4300);
          setTimeout(done, 5600);
        };
        setTimeout(tick, 300);
      }
    }
  };
  function bubble(m, e) { var b = $('.vbub', m); b.textContent = e; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  function shake() { var sc = $('#gscene'); if (!sc) return; sc.classList.remove('shake'); void sc.offsetWidth; sc.classList.add('shake'); if (navigator.vibrate) navigator.vibrate(70); }
  function buroTime(t) {
    var h = $('#bh'), m = $('#bm'), sky = $('#bsky'), sun = $('#bsun'); if (!h) return;
    var hours = 9 + t * 8; h.style.transform = 'rotate(' + (hours % 12 * 30) + 'deg)'; m.style.transform = 'rotate(' + (t * 8 * 360) + 'deg)';
    sky.style.opacity = t; sun.style.transform = 'translateY(' + (t * 46) + 'px)'; sun.style.background = t > .7 ? '#fb923c' : '#fde047';
  }

  function viewJob(n) {
    if (!O.chapters[n]) return;
    if (!gameOn(n)) { location.hash = '#/k/' + n; return; }
    var cr = career(n), J = JOBS[cr.lvl - 1];
    C = { n: n, J: J, items: goldPool(n), i: 0, prog: 0, lives: 3, xp: 0, busy: false, tip: false };
    document.body.classList.add('immersive', 'jobmode');
    app.innerHTML = '<div class="gold job-' + J.id + '"><div class="ghud"><a class="x" href="#/k/' + n + '" aria-label="Beenden">✕</a>' +
      '<div class="gjob"><small>Level ' + J.lvl + ' / 5 · ' + esc(J.place) + '</small><b>' + J.icon + ' ' + esc(J.job) + '</b></div><div class="glives" id="glives"></div><div class="gxp" id="gxp">0 XP</div></div>' +
      '<div class="gscene" id="gscene">' + SCENES[J.id].html(J) + '<div class="gfx" id="gfx"></div><div class="gmeter"><i id="gmeter"></i></div></div><div class="gq" id="gq"></div></div>';
    SCENES[J.id].init(J); jobHud(); jobQ(true); sfx('open');
  }
  function jobHud() {
    if (!C || !$('#glives')) return;
    $('#glives').innerHTML = [0, 1, 2].map(function (k) { return '<span class="' + (k < C.lives ? '' : 'off') + '">' + C.J.life + '</span>'; }).join('');
    $('#gxp').textContent = C.xp + ' XP'; $('#gmeter').style.height = (C.prog / C.J.steps * 100) + '%';
  }
  function jobQ(first) {
    if (C.i >= C.items.length) { C.items = goldPool(C.n); C.i = 0; }
    var it = C.items[C.i], J = C.J, t = O.chapters[C.n].topics.filter(function (x) { return x.id === it.t; })[0];
    C.tip = false; C.qStart = Date.now();
    var q = $('#gq');
    if (first) toast(J.icon + ' <b>Level ' + J.lvl + ': ' + esc(J.job) + '</b><br>' + esc(J.intro) + ' ' + J.steps + ' richtige Antworten, 3 Fehler erlaubt.', 4200);
    q.innerHTML =
      '<div class="qcard gcard"><div class="qmeta"><span>' + J.icon + ' Schritt ' + (C.prog + 1) + ' / ' + J.steps + ' · ' + esc(t.title) + '</span><button class="tipbtn" id="gtip">💡 Tipp</button></div>' +
      '<div class="qtext">' + md(it.q) + '</div><div class="tipbox" hidden></div>' +
      (it.num != null ? '<div class="numq"><div class="numhint">⌨️ Antwort eintippen · <b>' + esc(it.hint || 'Zahl') + '</b></div><div class="numrow"><input id="gnum" type="text" inputmode="decimal" autocomplete="off" placeholder="Zahl eingeben"><span class="unit">' + esc(it.unit || '') + '</span></div><button class="btn main block" id="gnumok">Prüfen</button></div>'
        : '<div class="opts">' + it.order.map(function (ai, k) { return '<button class="opt" data-a="' + ai + '"><span class="k">' + 'ABCD'[k] + '</span><span>' + md(it.a[ai]).replace(/^<p>|<\/p>$/g, '') + '</span></button>'; }).join('') + '</div>') +
      '<div class="gfb" id="gfb"></div></div>';
    q.scrollTop = 0;
    $$('.opt', q).forEach(function (b) { b.onclick = function () { jobAnswer(+b.dataset.a === 0, b, +b.dataset.a); }; });
    $('#gtip').onclick = function () { if (C.tip) return; C.tip = true; this.disabled = true; useTip(it, q); };
    $$('.fxwrap').forEach(function (x) { x.remove(); });
    if (it.fx && it.fx.length) { document.body.insertAdjacentHTML('beforeend', '<div class="fxwrap"><button class="fxbtn" id="fxbtn" type="button">🧮 Formeln</button></div>'); $('#fxbtn').onclick = function () { openFx(it.fx); }; }
    if (it.num != null) {
      var inp = $('#gnum'), go = function () {
        var v = parseNum(inp.value); if (isNaN(v)) { inp.classList.add('err'); toast('Bitte eine Zahl eingeben'); return; }
        inp.disabled = true; $('#gnumok').disabled = true; inp.blur();
        var right = Math.abs(v - it.num) <= (it.tol || 0) + 1e-9; inp.classList.add(right ? 'right' : 'wrong'); jobAnswer(right, $('#gnumok'), right ? 0 : -1, fmtNum(v));
      };
      $('#gnumok').onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
    }
  }
  function goldRecord(it, right) {
    var pctBefore = chapterProgress(it.n), r = S.q[it.id] || { b: 0, n: 0, c: 0, t: 0 };
    r.n++; r.t = Date.now(); touchCh(it.n);
    addTime(it.n, it.t, 'q', Math.min(180, (Date.now() - (C.qStart || Date.now())) / 1000));
    S.answered++;
    if (right) { r.b = Math.min(5, (S.q[it.id] ? r.b : 0) + 1); r.c++; S.correct++; } else r.b = 0;
    S.q[it.id] = r; addPct(chapterProgress(it.n) - pctBefore); save(); syncSoon(1500);
  }
  function jobAnswer(right, btn, ai, given) {
    if (C.busy) return; C.busy = true;
    var it = C.items[C.i], J = C.J; $$('.fxwrap').forEach(function (x) { x.remove(); }); closeSheets();
    $$('#gq .opt').forEach(function (b) { b.disabled = true; var a = +b.dataset.a; if (a === 0) b.classList.add('right'); else if (b === btn) b.classList.add('wrong'); else b.classList.add('dim'); });
    $('#gtip').disabled = true;
    goldRecord(it, right);
    var fb = $('#gfb'), reason = right || ai < 0 ? '' : (it.w ? it.w[ai - 1] : (it.wr && it.wr[it.a[ai]])) || '';
    if (right) {
      var gain = C.tip ? 3 : 6; C.xp += gain; addXp(gain, btn); sfx('ok', C.prog + 1);
      fb.innerHTML = '<div class="gfbin good"><b>✅ ' + J.okTxt + '</b> <span>+' + gain + ' XP</span></div>';
      C.prog++;
      SCENES[J.id].step(C.prog, function () {
        if (C.prog >= J.steps) { jobWin(); return; }
        C.i++; C.busy = false; jobQ();
      });
    } else {
      sfx('bad'); C.lives--; SCENES[J.id].fail(); jobHud(); fb.classList.add('over');
      fb.innerHTML = '<div class="gfbin bad"><b>💥 ' + J.badTxt + '</b>' + (given ? '<div>Deine Antwort: ' + esc(given + (it.unit ? ' ' + it.unit : '')) + '</div>' : '') + (reason ? '<div>' + md(reason).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') +
        '<div class="gok">✔ ' + md(it.a[0]).replace(/^<p>|<\/p>$/g, '') + '</div><div class="gex">' + md(it.e) + '</div>' +
        '<button class="btn main block" id="gnext">' + (C.lives > 0 ? 'Weiter' : 'Auswertung') + '</button></div>';
      $('#gnext').onclick = function () { if (C.lives <= 0) { jobLose(); return; } C.i++; C.busy = false; jobQ(); };
    }
  }
  function jobWin() {
    var J = C.J, n = C.n, S2 = S.career = S.career || {}, rec = S2[n] = S2[n] || { lvl: 1, w5: 0 };
    var promoted = J.lvl < 5;
    if (promoted) rec.lvl = Math.max(rec.lvl || 1, J.lvl + 1); else rec.w5 = (rec.w5 || 0) + 1;
    save(); syncSoon(800);
    C.xp += J.xp; addXp(J.xp); jobHud();
    SCENES[J.id].win(function () {
      confetti(promoted ? 200 : 300);
      if (promoted) { promoOverlay(J, JOBS[J.lvl], n); return; }
      sfx('fanfare');
      $('#gq').innerHTML = '<div class="gend win"><div class="gtrophy">🌕</div><h2>Mondlandung geschafft!</h2><p>Als CEO hast du deine Firma bis auf den Mond gebracht. Du bleibst an der Spitze – starte jederzeit eine neue Mission.</p>' +
        '<div class="stat-grid"><div><b style="color:#ffd166">+' + C.xp + '</b><small>XP</small></div><div><b>5 / 5</b><small>Karriere</small></div><div><b>' + rec.w5 + '×</b><small>Mond erreicht</small></div></div>' +
        '<div style="display:grid;gap:10px"><a class="btn main block" href="#/k/' + n + '/job?r=' + Date.now() + '">Neue Mission 🚀</a><a class="btn block" href="#/k/' + n + '">Zurück zum Kapitel</a></div></div>';
    });
  }
  function promoOverlay(oldJ, newJ, n) {
    sfx('fanfare');
    var d = document.createElement('div'); d.className = 'promo'; d.id = 'promo';
    d.innerHTML = '<div class="prays"></div><div class="pcard"><div class="pstamp">BEFÖRDERT!</div>' +
      '<div class="pjobs"><div class="pold"><span>' + oldJ.icon + '</span>' + esc(oldJ.job) + '</div><div class="parrow">➜</div><div class="pnew"><span>' + newJ.icon + '</span>' + esc(newJ.job) + '</div></div>' +
      '<div class="ladder big">' + JOBS.map(function (x) { return '<i class="' + (x.lvl < newJ.lvl ? 'done' : x.lvl === newJ.lvl ? 'now' : '') + '">' + x.icon + '</i>'; }).join('<s></s>') + '</div>' +
      '<p>Kapitel ' + n + ' · jetzt <b>Level ' + newJ.lvl + ' von 5</b><br>' + esc(newJ.place) + ': ' + esc(newJ.intro) + '</p><div class="pxp">+' + C.xp + ' XP</div>' +
      '<a class="btn main block" href="#/k/' + n + '/job?r=' + Date.now() + '">Neuer Job: ' + esc(newJ.job) + ' ' + newJ.icon + '</a><a class="btn block" href="#/k/' + n + '">Zurück zum Kapitel</a></div>';
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add('on'); }, 30);
  }
  function jobLose() {
    var J = C.J, n = C.n, sc = $('#gscene'); if (sc) sc.classList.add('cavein'); sfx('bad');
    $('#gq').innerHTML = '<div class="gend"><div class="gtrophy">' + (J.id === 'mine' ? '🪨' : '😓') + '</div><h2>Schicht vorbei – ' + C.prog + ' von ' + J.steps + ' geschafft</h2><p>Alle drei ' + J.life + ' sind weg. Versuch es nochmal – die Beförderung wartet!</p>' +
      '<div class="stat-grid"><div><b style="color:#ffd166">+' + C.xp + '</b><small>XP</small></div><div><b>' + C.prog + '/' + J.steps + '</b><small>Schritte</small></div><div><b>Level ' + J.lvl + '</b><small>' + esc(J.job) + '</small></div></div>' +
      '<div style="display:grid;gap:10px"><a class="btn main block" href="#/k/' + n + '/job?r=' + Date.now() + '">Nochmal versuchen ' + J.icon + '</a><a class="btn block" href="#/k/' + n + '">Zurück zum Kapitel</a></div></div>';
  }

  /* ================= Router ================= */
  /* ================= Klausur-Simulationen (5 Übungsklausuren à 90 Min. aus allen Kapiteln) ================= */
  var KL_N = 5, KL_MIN = 90, KL_CACHE = null, KT = 0;
  var KL_PARTS = [
    { id: 'mc', name: 'Multiple Choice', n: 12, p: 1, hint: 'Genau eine Antwort ist richtig.' },
    { id: 'tf', name: 'Richtig oder falsch?', n: 10, p: 0.5, hint: 'Entscheide für jede Aussage: richtig oder falsch.' },
    { id: 'num', name: 'Rechenaufgaben', n: 6, p: 2, hint: 'Rechne und tippe das Ergebnis als Zahl ein.' },
    { id: 'code', name: 'Code-Analyse', n: 4, p: 2, hint: 'Lies den Code aus dem Buch und wähle die richtige Antwort.' },
    { id: 'match', name: 'Begriffe zuordnen', n: 1, p: 3, hint: 'Ordne jedem Begriff die passende Beschreibung zu (je 0,5 Punkte).' },
    { id: 'text', name: 'Kurzantworten', n: 3, p: 2, hint: 'Antworte in eigenen Worten. Nach der Abgabe vergleichst du mit der Musterlösung und bewertest dich selbst.' }
  ];
  function kshuf(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function klMax() { return KL_PARTS.reduce(function (s, p) { return s + p.n * p.p; }, 0); }
  function klCands(part, n) {
    var ch = O.chapters[n], out = [];
    if (!ch) return out;
    if (part === 'mc' || part === 'num') ch.topics.forEach(function (t) { pool(n, t.id).forEach(function (it) { if (part === 'mc' ? (/-q\d/.test(it.id) && it.num == null) : it.num != null) out.push(it); }); });
    else if (part === 'tf') ch.topics.forEach(function (t) {
      if (!t.st) return;
      t.st.T.forEach(function (x, i) { out.push({ id: n + '-' + t.id + '-T' + i, n: n, t: t.id, s: x[1] || 0, q: x[0], truth: true, e: 'Die Aussage stimmt.' }); });
      t.st.F.forEach(function (x, i) { out.push({ id: n + '-' + t.id + '-F' + i, n: n, t: t.id, s: x[2] || 0, q: x[0], truth: false, e: 'Richtig wäre: ' + x[1] }); });
    });
    else if (part === 'code') ((CODEQ(n) || {}).fix || []).forEach(function (x) { out.push(Object.assign({}, x, { id: n + '-code-' + x.id, n: n, isCode: true })); });
    else (O.terms[n] || []).forEach(function (x, i) { out.push({ id: n + '-term-' + i, n: n, t: x.k, s: x.s || 0, term: x.t, d: x.d, model: x.e }); });
    return kshuf(out, rng(hash('kl-' + part + '-' + n)));
  }
  /* alle 5 Klausuren auf einmal und deterministisch bauen: jede Frage kommt höchstens in einer Klausur vor */
  function klBuild() {
    if (KL_CACHE) return KL_CACHE;
    var chs = O.meta.map(function (m) { return m.n; }).filter(function (n) { return O.chapters[n]; });
    var used = {}, cand = {}, exams = [];
    function next(part, n) { var key = part + n; cand[key] = cand[key] || klCands(part === 'text' ? 'match' : part, n); for (var i = 0; i < cand[key].length; i++) { var c = cand[key][i]; if (!used[c.id]) { used[c.id] = 1; return c; } } return null; }
    function order(part) {
      var list = chs.filter(function (n) { return n !== 2 || part === 'mc' || part === 'tf'; });   /* Kapitel 2 (Einführung) nur schwach gewichtet */
      list = list.filter(function (n) { return klCands(part === 'text' ? 'match' : part, n).length; });
      return kshuf(list, rng(hash('kl-order-' + part)));
    }
    var ORD = {}; KL_PARTS.forEach(function (p) { ORD[p.id] = order(p.id); });
    for (var k = 0; k < KL_N; k++) {
      var items = [], termCh = {};
      KL_PARTS.forEach(function (p) {
        var L = ORD[p.id], got = [], want = p.id === 'match' ? 6 : p.n, j = 0;
        while (got.length < want && j < L.length * 3) {
          var n = L[(k * want + j) % L.length]; j++;
          if (p.id === 'text' && termCh[n]) continue;
          var c = next(p.id, n); if (c) { got.push(c); if (p.id === 'match') termCh[n] = 1; }
        }
        got.sort(function (a, b) { return a.n - b.n; });
        if (p.id === 'match') items.push({ part: 'match', id: 'kl' + k + '-match', pairs: got, order: kshuf(got.map(function (_, i) { return i; }), rng(hash('kl-mo-' + k))), pts: p.p });
        else got.forEach(function (c) {
          var it = Object.assign({}, c, { part: p.id, pts: p.p });
          if (c.a && c.num == null) it.order = kshuf(c.a.map(function (_, i) { return i; }), rng(hash('kl-o-' + k + c.id)));
          if (p.id === 'text') it.q = 'Erkläre kurz in eigenen Worten: **' + c.term + '**';
          items.push(it);
        });
      });
      exams.push({ k: k + 1, items: items, chs: items.reduce(function (a, it) { (it.pairs || [it]).forEach(function (x) { if (a.indexOf(x.n) < 0) a.push(x.n); }); return a; }, []).sort(function (a, b) { return a - b; }) });
    }
    return (KL_CACHE = exams);
  }
  function klExam(k) { return klBuild()[k - 1]; }
  function klPartOf(it) { return KL_PARTS.filter(function (p) { return p.id === it.part; })[0]; }
  function klNumOk(it, v) { var tol = it.tol || (Math.round(it.num) === it.num ? 0 : 0.01); return !isNaN(v) && Math.abs(v - it.num) <= tol + 1e-9; }
  function klScore(it, a, self) {
    if (it.part === 'text') return Math.max(0, Math.min(it.pts, +self || 0));
    if (a == null || a === '') return 0;
    if (it.part === 'mc' || it.part === 'code') return a === 0 ? it.pts : 0;
    if (it.part === 'tf') return a === it.truth ? it.pts : 0;
    if (it.part === 'num') return klNumOk(it, parseNum(a)) ? it.pts : 0;
    if (it.part === 'match') return it.pairs.reduce(function (s, _, i) { return s + (a[i] === i ? .5 : 0); }, 0);
    return 0;
  }
  function klAnswered(it, a) { return it.part === 'match' ? a && Object.keys(a).length === it.pairs.length : it.part === 'text' ? !!(a && String(a).trim()) : a != null && a !== ''; }
  function klRec(k) { return ((S.klausur || {})[k]) || null; }
  function klDone() { var d = 0; for (var k = 1; k <= KL_N; k++) if (klRec(k)) d++; return d; }
  function klFmtP(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }
  function klRow() {
    var d = klDone(), run = S.krun;
    return '<a class="ch kl-row" href="#/klausur"><div class="num" style="background:linear-gradient(135deg,#ff5fa2,#7c5cff)">📝</div><div class="meta"><b>Klausur-Simulationen</b><small>' + (run ? '▶ Klausur ' + run.k + ' läuft · ' + fmt(KL_MIN * 60 - run.sec) + ' übrig' : KL_N + ' Übungsklausuren · je ' + KL_MIN + ' Min. · alle Kapitel') + '</small></div>' + ring(d / KL_N, 46, 5, '#ff5fa2') + '</a>';
  }
  function klTouch() { S.klAt = Date.now(); save(); }
  function viewKlausur(k, sub) {
    clearInterval(KT); klTouch();
    if (!k) return viewKlHome();
    k = +k; if (!(k >= 1 && k <= KL_N)) { location.hash = '#/klausur'; return; }
    if (sub === 'start') { S.krun = { k: k, sec: 0, ans: {}, i: 0, d: Date.now() }; save(); location.hash = '#/klausur/' + k + '/run'; return; }
    if (sub === 'run') { if (!S.krun || S.krun.k !== k) { location.hash = '#/klausur/' + k; return; } document.body.classList.add('immersive'); return klRun(); }
    if (sub === 'bewerten') { if (!S.krun || S.krun.k !== k) { location.hash = '#/klausur/' + k; return; } document.body.classList.add('immersive'); return klSelf(); }
    if (sub === 'ergebnis') return klResult(k);
    klStart(k);
  }
  function viewKlHome() {
    var html = '<a class="back" href="#/kapitel">‹ Kapitel</a><div class="hero kl-hero"><div class="row"><div style="font-size:13px;font-weight:900;color:#d8d5f5;letter-spacing:.1em">PRÜFUNGSVORBEREITUNG</div><h1>Klausur-Simulationen</h1><p>' + KL_N + ' Übungsklausuren wie an der Uni: je ' + KL_MIN + ' Minuten, ' + klFmtP(klMax()) + ' Punkte, gemischt aus allen Kapiteln.</p></div></div>';
    for (var k = 1; k <= KL_N; k++) {
      var r = klRec(k), ex = klExam(k), run = S.krun && S.krun.k === k ? S.krun : null;
      var st = run ? '▶ läuft · noch ' + fmt(KL_MIN * 60 - run.sec) : r ? 'Note ' + r.last.g + ' · ' + klFmtP(r.last.pts) + ' / ' + klFmtP(r.last.max) + ' P. · beste ' + Math.round(r.best * 100) + ' %' : 'noch nicht geschrieben';
      html += '<a class="big-quiz kl-card' + (r ? ' done' : '') + '" href="#/klausur/' + k + '"><div class="ic">' + (r ? (r.best >= .5 ? '✅' : '📄') : run ? '⏳' : '📝') + '</div><div style="flex:1"><b style="font-size:17px">Übungsklausur ' + k + '</b><div style="color:#d8d5f5;font-size:13px;font-weight:600">' + ex.items.length + ' Aufgaben · Kapitel ' + ex.chs.join(', ') + '</div><div class="kl-st">' + st + '</div></div><span style="font-size:22px">›</span></a>';
    }
    html += '<div class="card kl-info"><b>So funktioniert es</b><ul><li>Feedback gibt es erst nach der Abgabe – wie in der echten Klausur.</li><li>Die Uhr läuft nur, solange die Klausur offen ist. Mit ✕ pausierst du und machst später weiter.</li><li>Teile: ' + KL_PARTS.map(function (p) { return p.name; }).join(' · ') + '.</li><li>Notenschlüssel wie im Kapitel-Quiz: ab 50 % bestanden (4,0), ab 95 % 1,0.</li><li>Kapitel 2 (Einführung) kommt nur vereinzelt vor.</li><li>Falsche Antworten landen bei den Wiederholungen der Kapitel.</li></ul></div>';
    app.innerHTML = html;
  }
  function klStart(k) {
    var ex = klExam(k), r = klRec(k), run = S.krun && S.krun.k === k ? S.krun : null, other = S.krun && S.krun.k !== k ? S.krun : null;
    var rows = KL_PARTS.map(function (p, i) { var cnt = p.id === 'match' ? 6 : p.n; return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.name) + '</td><td>' + cnt + '</td><td>' + klFmtP(p.n * p.p) + '</td></tr>'; }).join('');
    var html = '<a class="back" href="#/klausur">‹ Klausur-Simulationen</a><div class="hero kl-hero"><div class="row"><div style="font-size:13px;font-weight:900;color:#d8d5f5;letter-spacing:.1em">ÜBUNGSKLAUSUR ' + k + '</div><h1>Betriebssysteme</h1><p>Bearbeitungszeit ' + KL_MIN + ' Minuten · ' + klFmtP(klMax()) + ' Punkte · Hilfsmittel: keine</p></div></div>' +
      '<div class="card"><table class="kl-tab"><tr><th>#</th><th>Aufgabe</th><th>Anzahl</th><th>Punkte</th></tr>' + rows + '<tr class="sum"><td></td><td>Gesamt</td><td>' + (ex.items.length - 1 + 6) + '</td><td>' + klFmtP(klMax()) + '</td></tr></table>' +
      '<div class="kl-chs">' + ex.chs.map(function (n) { var m = O.meta.filter(function (x) { return x.n === n; })[0]; return '<span style="--c:' + m.color + '">' + n + '</span>'; }).join('') + '</div><small style="color:var(--dim)">Diese Kapitel kommen in Klausur ' + k + ' vor.</small></div>' +
      (other ? '<div class="card kl-warn">⚠️ Klausur ' + other.k + ' ist noch offen. Wenn du hier startest, wird sie verworfen.</div>' : '') +
      '<div style="display:grid;gap:10px;margin-top:14px">' + (run ? '<a class="btn main block" href="#/klausur/' + k + '/run">▶ Fortsetzen · noch ' + fmt(KL_MIN * 60 - run.sec) + '</a><button class="btn block" id="klnew">Neu beginnen</button>' : '<button class="btn main block" id="klnew">Klausur starten</button>') +
      (r ? '<a class="btn block" href="#/klausur/' + k + '/ergebnis">Letztes Ergebnis ansehen · Note ' + r.last.g + '</a>' : '') + '</div>';
    app.innerHTML = html;
    $('#klnew').onclick = function () { if ((run || other) && !confirm('Die angefangene Klausur wird verworfen. Neu beginnen?')) return; sfx('tap'); location.hash = '#/klausur/' + k + '/start'; };
  }
  function klRun() {
    var R = S.krun, ex = klExam(R.k), its = ex.items; R.i = Math.max(0, Math.min(its.length - 1, R.i || 0));
    var it = its[R.i], p = klPartOf(it), pi = KL_PARTS.indexOf(p), a = R.ans[R.i];
    var nav = its.map(function (x, i) { var pp = klPartOf(x); return (i === 0 || its[i - 1].part !== x.part ? '<b class="kl-pl">' + (KL_PARTS.indexOf(pp) + 1) + '</b>' : '') + '<button type="button" data-i="' + i + '" class="' + (klAnswered(x, R.ans[i]) ? 'on' : '') + (i === R.i ? ' cur' : '') + (R.flag && R.flag[i] ? ' flag' : '') + '">' + (i + 1) + '</button>'; }).join('');
    var body = '';
    if (it.part === 'mc' || it.part === 'code') body = '<div class="opts">' + it.order.map(function (ai, j) { return '<button class="opt' + (a === ai ? ' sel' : '') + '" data-a="' + ai + '"><span class="k">' + 'ABCD'[j] + '</span><span>' + md(it.a[ai]).replace(/^<p>|<\/p>$/g, '') + '</span></button>'; }).join('') + '</div>';
    else if (it.part === 'tf') body = '<div class="kl-tf"><button class="opt' + (a === true ? ' sel' : '') + '" data-tf="1"><span class="k">R</span><span>richtig</span></button><button class="opt' + (a === false ? ' sel' : '') + '" data-tf="0"><span class="k">F</span><span>falsch</span></button></div>';
    else if (it.part === 'num') body = '<div class="numq"><div class="numhint">⌨️ Ergebnis eintippen · <b>' + esc(it.hint || 'Zahl') + '</b></div><div class="numrow"><input id="klnum" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Zahl eingeben" value="' + esc(a || '') + '"><span class="unit">' + esc(it.unit || '') + '</span></div></div>';
    else if (it.part === 'match') body = '<div class="kl-match">' + it.pairs.map(function (pr, i) { var cur = (a || {})[i]; return '<label><b>' + esc(pr.term) + '</b><select data-i="' + i + '"><option value="">– Beschreibung wählen –</option>' + it.order.map(function (j) { return '<option value="' + j + '"' + (cur === j ? ' selected' : '') + '>' + esc(it.pairs[j].d) + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>';
    else body = '<textarea id="kltext" class="kl-text" rows="7" placeholder="Deine Antwort in eigenen Worten …">' + esc(a || '') + '</textarea>';
    var q = it.part === 'match' ? 'Ordne jedem Begriff die passende Beschreibung zu.' : it.part === 'tf' ? '„' + it.q + '“' : it.q;
    app.innerHTML = '<div class="qtop"><a class="x" href="#/klausur/' + R.k + '" aria-label="Pausieren" title="Pausieren">✕</a><div class="kl-timer" id="kltime">⏱ ' + fmt(KL_MIN * 60 - R.sec) + '</div><button class="btn sm kl-sub" id="klsub">Abgeben</button></div>' +
      '<div class="kl-nav" id="klnav">' + nav + '</div>' +
      (it.part === 'code' ? codeBox(it) : '') +
      '<div class="qcard kl-q' + (it.part === 'code' ? ' codeq' : '') + '"><div class="qmeta"><span>Aufgabe ' + (pi + 1) + ' · ' + esc(p.name) + '</span><span>' + klFmtP(it.pts) + ' P.</span></div>' +
      '<div class="kl-hint">' + esc(p.hint) + '</div><div class="qtext">' + md(q) + '</div>' + body + '</div>' +
      '<div class="kl-foot"><button class="btn" id="klprev"' + (R.i ? '' : ' disabled') + '>‹ Zurück</button><button class="btn kl-flag' + (R.flag && R.flag[R.i] ? ' on' : '') + '" id="klflag" title="Zum Nachsehen markieren">🚩</button><button class="btn main" id="klnext">' + (R.i + 1 < its.length ? 'Weiter ›' : 'Abgeben') + '</button></div>';
    var put = function (v) { R.ans[R.i] = v; save(); var b = $('#klnav button[data-i="' + R.i + '"]'); if (b) b.classList.toggle('on', klAnswered(it, v)); };
    $$('.opt[data-a]').forEach(function (b) { b.onclick = function () { $$('.opt').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); sfx('tap'); put(+b.dataset.a); }; });
    $$('.opt[data-tf]').forEach(function (b) { b.onclick = function () { $$('.opt').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); sfx('tap'); put(b.dataset.tf === '1'); }; });
    var ni = $('#klnum'); if (ni) ni.oninput = function () { put(ni.value.trim()); };
    var ta = $('#kltext'); if (ta) ta.oninput = function () { put(ta.value); };
    $$('.kl-match select').forEach(function (s) { s.onchange = function () { var o = Object.assign({}, R.ans[R.i] || {}); if (s.value === '') delete o[s.dataset.i]; else o[s.dataset.i] = +s.value; put(o); }; });
    if (it.part === 'code') bindCodeBox(it, app);
    var go = function (i) { R.i = i; save(); klRun(); window.scrollTo(0, 0); };
    $$('#klnav button').forEach(function (b) { b.onclick = function () { sfx('tap'); go(+b.dataset.i); }; });
    $('#klprev').onclick = function () { if (R.i) go(R.i - 1); };
    $('#klnext').onclick = function () { if (R.i + 1 < its.length) go(R.i + 1); else klAsk(); };
    $('#klflag').onclick = function () { R.flag = R.flag || {}; R.flag[R.i] = !R.flag[R.i]; save(); this.classList.toggle('on', !!R.flag[R.i]); var b = $('#klnav button[data-i="' + R.i + '"]'); if (b) b.classList.toggle('flag', !!R.flag[R.i]); };
    $('#klsub').onclick = klAsk;
    var cur = $('#klnav .cur'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    clearInterval(KT);
    KT = setInterval(function () {
      if (!S.krun || location.hash.indexOf('/run') < 0) { clearInterval(KT); return; }
      if (document.hidden) return;
      S.krun.sec++; var el = $('#kltime'), left = KL_MIN * 60 - S.krun.sec;
      if (el) { el.textContent = '⏱ ' + fmt(left); el.classList.toggle('low', left <= 600); }
      if (S.krun.sec % 15 === 0) save();
      if (left <= 0) { clearInterval(KT); toast('⏰ Die Zeit ist um – die Klausur wird abgegeben.', 3500); klSubmit(); }
    }, 1000);
  }
  function klAsk() {
    var R = S.krun, its = klExam(R.k).items, open = its.filter(function (x, i) { return !klAnswered(x, R.ans[i]); }).length;
    if (!confirm(open ? 'Noch ' + open + ' Aufgaben ohne Antwort. Trotzdem abgeben?' : 'Klausur jetzt abgeben?')) return;
    klSubmit();
  }
  function klSubmit() {
    clearInterval(KT); save();
    var its = klExam(S.krun.k).items;
    if (its.some(function (x) { return x.part === 'text'; })) location.hash = '#/klausur/' + S.krun.k + '/bewerten'; else klFinish();
  }
  function klSelf() {
    var R = S.krun, its = klExam(R.k).items; R.self = R.self || {};
    var html = '<div class="qtop"><div style="flex:1;font-weight:900;font-size:18px">✍️ Kurzantworten bewerten</div></div><p style="color:var(--dim)">Vergleiche deine Antwort mit der Musterlösung und vergib ehrlich 0, 1 oder 2 Punkte.</p>';
    its.forEach(function (it, i) {
      if (it.part !== 'text') return;
      html += '<div class="card kl-self"><div class="qtext" style="font-size:17px">' + md(it.q) + '</div><div class="kl-lab">Deine Antwort</div><div class="kl-mine">' + (R.ans[i] ? esc(R.ans[i]).replace(/\n/g, '<br>') : '<i>keine Antwort</i>') + '</div><div class="kl-lab">Musterlösung</div><div class="kl-model">' + md(it.model) + '</div>' +
        '<div class="kl-pts" data-i="' + i + '">' + [0, 1, 2].map(function (v) { return '<button class="btn sm' + (R.self[i] === v ? ' on' : '') + '" data-v="' + v + '">' + v + ' P.</button>'; }).join('') + '</div></div>';
    });
    html += '<button class="btn main block" id="klfin" style="margin-top:14px">Auswertung anzeigen</button>';
    app.innerHTML = html;
    $$('.kl-pts').forEach(function (g) { $$('button', g).forEach(function (b) { b.onclick = function () { R.self[g.dataset.i] = +b.dataset.v; save(); $$('button', g).forEach(function (x) { x.classList.toggle('on', x === b); }); sfx('tap'); }; }); });
    $('#klfin').onclick = function () {
      var miss = its.some(function (x, i) { return x.part === 'text' && R.self[i] == null; });
      if (miss && !confirm('Nicht alle Kurzantworten sind bewertet – fehlende zählen 0 Punkte. Weiter?')) return;
      klFinish();
    };
  }
  function klFinish() {
    var R = S.krun, k = R.k, its = klExam(k).items, pts = 0, max = klMax(), parts = {};
    its.forEach(function (it, i) {
      var sc = klScore(it, R.ans[i], (R.self || {})[i]); pts += sc;
      parts[it.part] = (parts[it.part] || 0) + sc;
      if ((it.part === 'mc' || it.part === 'num' || it.part === 'code') && klAnswered(it, R.ans[i])) {
        var right = sc >= it.pts, r = S.q[it.id] || { b: 0, n: 0, c: 0, t: 0 };
        r.n++; r.t = Date.now(); if (right) { r.b = Math.min(5, r.b + 1); r.c++; } else r.b = 0; S.q[it.id] = r;
      }
    });
    var pct = pts / max, last = { d: Date.now(), pts: pts, max: max, pct: pct, g: grade(pct), sec: R.sec, parts: parts, ans: R.ans, self: R.self || {} };
    S.klausur = S.klausur || {};
    var old = S.klausur[k] || { best: 0, runs: 0 };
    S.klausur[k] = { best: Math.max(old.best || 0, pct), runs: (old.runs || 0) + 1, last: last };
    S.tests++; delete S.krun; save(); syncSoon(800);
    addXp(Math.round(40 + pct * 160));
    location.hash = '#/klausur/' + k + '/ergebnis';
  }
  function klAnsTxt(it, a) {
    if (it.part === 'mc' || it.part === 'code') return a == null ? '<i>keine Antwort</i>' : md(it.a[a]).replace(/^<p>|<\/p>$/g, '');
    if (it.part === 'tf') return a == null ? '<i>keine Antwort</i>' : a ? 'richtig' : 'falsch';
    if (it.part === 'num') return a ? esc(a) + (it.unit ? ' ' + esc(it.unit) : '') : '<i>keine Antwort</i>';
    return a ? esc(a) : '<i>keine Antwort</i>';
  }
  function klResult(k) {
    var r = klRec(k); if (!r) { location.hash = '#/klausur/' + k; return; }
    var L = r.last, its = klExam(k).items, g = parseFloat(L.g.replace(',', '.')), gcol = gcolor(g);
    var prt = KL_PARTS.map(function (p, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.name) + '</td><td>' + klFmtP((L.parts || {})[p.id] || 0) + ' / ' + klFmtP(p.n * p.p) + '</td></tr>'; }).join('');
    var html = '<a class="back" href="#/klausur">‹ Klausur-Simulationen</a><div class="result" style="padding-top:0"><div class="big">' + (g <= 2 ? '🎉' : g <= 4 ? '💪' : '🌱') + '</div><h1>Übungsklausur ' + k + '</h1>' +
      '<div class="gradebox"><div><small>Note</small><b style="color:' + gcol + '">' + L.g + '</b></div><div><small>Punkte</small><b>' + klFmtP(L.pts) + ' / ' + klFmtP(L.max) + '</b></div><div><small>Zeit</small><b>' + fmt(L.sec) + '</b></div></div>' +
      '<p style="color:var(--dim)">' + (g <= 4 ? 'Bestanden! ' : 'Noch nicht bestanden – ') + Math.round(L.pct * 100) + ' % der Punkte. ' + (r.runs > 1 ? 'Bestes Ergebnis bisher: ' + Math.round(r.best * 100) + ' %.' : '') + '</p>' +
      '<div class="card"><table class="kl-tab"><tr><th>#</th><th>Aufgabe</th><th>Punkte</th></tr>' + prt + '</table></div>' +
      '<div style="display:grid;gap:10px;margin:14px 0"><a class="btn main block" href="#/klausur/' + k + '">Nochmal schreiben ↻</a><a class="btn block" href="#/klausur">Alle Klausuren</a></div>' +
      '<div class="sec-title"><h2>Durchsicht</h2><label class="kl-only"><input type="checkbox" id="klonly"> nur Fehler</label></div><div class="review" id="klrev">';
    its.forEach(function (it, i) {
      var a = (L.ans || {})[i], sc = klScore(it, a, (L.self || {})[i]), full = sc >= it.pts - 1e-9, part = klPartOf(it);
      var link = it.n && it.t ? '<a class="btn sm" style="margin-top:8px" target="_blank" href="#/k/' + it.n + '/text/' + it.t + '/' + (it.s || 0) + (it.m ? '?m=' + encodeURIComponent(it.m) : '') + '">ℹ︎ Nachlesen · Kapitel ' + it.n + '</a>' : '';
      var inner = '';
      if (it.part === 'match') inner = it.pairs.map(function (pr, j) { var mine = a && a[j] != null ? it.pairs[a[j]].d : '–', ok = a && a[j] === j; return '<div class="kl-mrow ' + (ok ? 'ok' : 'bad') + '"><b>' + esc(pr.term) + '</b> → ' + (ok ? '✔ ' + esc(pr.d) : '✘ ' + esc(mine) + '<br><span class="ans">✔ ' + esc(pr.d) + '</span>') + ' <a href="#/k/' + pr.n + '/begriffe" target="_blank" class="kl-ch">Kap. ' + pr.n + '</a></div>'; }).join('');
      else if (it.part === 'text') inner = '<div class="kl-lab">Deine Antwort</div><div class="kl-mine">' + klAnsTxt(it, a) + '</div><div class="kl-lab">Musterlösung</div><div class="kl-model">' + md(it.model) + '</div>' + link;
      else {
        var right = it.part === 'tf' ? (it.truth ? 'richtig' : 'falsch') : it.part === 'num' ? fmtNum(it.num) + (it.unit ? ' ' + esc(it.unit) : '') : md(it.a[0]).replace(/^<p>|<\/p>$/g, '');
        inner = (full ? '' : '<div class="kl-your">Deine Antwort: ' + klAnsTxt(it, a) + '</div>') + '<div class="ans">✔ ' + right + '</div><div style="margin-top:6px;color:var(--dim)">' + md(it.e || '').replace(/<\/?p>/g, ' ') + '</div>' + link;
      }
      html += '<div class="r kl-r' + (full ? ' ok' : ' bad') + '"><div class="kl-rh"><span>' + (i + 1) + ' · ' + esc(part.name) + (it.n ? ' · Kap. ' + it.n : '') + '</span><b>' + klFmtP(sc) + ' / ' + klFmtP(it.pts) + '</b></div><b>' + md(it.part === 'match' ? 'Begriffe zuordnen' : it.part === 'tf' ? '„' + it.q + '“' : it.q).replace(/<\/?p>/g, ' ') + '</b>' + (it.part === 'code' ? '<pre class="kl-code">' + esc(it.code.join('\n')) + '</pre>' : '') + inner + '</div>';
    });
    html += '</div></div>';
    app.innerHTML = html;
    if (g <= 4) { sfx('win'); confetti(g <= 2 ? 160 : 60); }
    $('#klonly').onchange = function () { $('#klrev').classList.toggle('only', this.checked); };
  }
  function route() {
    clearInterval(KT); stopPlayer(); stopTerms(); closeSheets(); closePdf(); var po_ = $('#promo'); if (po_) po_.remove(); C = null; $$('.fxwrap').forEach(function (x) { x.remove(); }); window.scrollTo(0, 0);
    var h = location.hash.replace(/^#/, '') || '/', qs = '', qi = h.indexOf('?');
    if (qi >= 0) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
    var params = {}; qs.split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); params[p[0]] = decodeURIComponent(p[1] || ''); });
    var p = h.split('/').filter(Boolean);
    document.body.classList.remove('immersive', 'jobmode');
    if (p[0] === 'k' && (p[2] === 'lernen' || p[2] === 'quiz') && p[3]) { touchCh(+p[1]); save(); }
    $$('.tabbar a').forEach(function (a) { a.classList.toggle('on', (p[0] || 'home') === a.dataset.tab || (!p[0] && a.dataset.tab === 'home')); });
    if (!p.length) viewHome();
    else if (p[0] === 'kapitel') viewChapters();
    else if (p[0] === 'erfolge') viewProfile('erfolge');
    else if (p[0] === 'profil') viewProfile(p[1]);
    else if (p[0] === 'k' && p.length === 2) viewChapter(+p[1]);
    else if (p[0] === 'k' && p[2] === 'begriffe') { viewChapter(+p[1], 'begriffe'); var tg = document.getElementById('term-' + (p[3] || 0)); if (tg) setTimeout(function () { tg.scrollIntoView({ block: 'start', behavior: 'smooth' }); tg.classList.add('flash'); }, 120); }
    else if (p[0] === 'k' && p[2] === 'lernen') viewLearn(+p[1], p[3]);
    else if (p[0] === 'k' && p[2] === 'text') viewText(+p[1], p[3], +(p[4] || 0), params.m || '');
    else if (p[0] === 'k' && p[2] === 'quiz') viewQuiz(+p[1], p[3]);
    else if (p[0] === 'k' && (p[2] === 'job' || p[2] === 'gold')) viewJob(+p[1]);
    else if (p[0] === 'k' && p[2] === 'merken') viewMerk(+p[1]);
    else if (p[0] === 'klausur') viewKlausur(p[1], p[2]);
    else if (p[0] === 'sync') { syncJoinLink(p[1]); }
    else viewHome();
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('touchstart', function () { audioCtx(); }, { once: true, passive: true });
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" style="stop-color:var(--a1)"/><stop offset="1" style="stop-color:var(--a2)"/></linearGradient><linearGradient id="chipg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--c1)"/><stop offset="1" style="stop-color:var(--c2)"/></linearGradient></defs></svg>');
  window.OSTEP_APP = { pool: pool };
  swInit();
  route();
  (function () {
    var sp = document.getElementById('splash'); if (!sp) return;
    function hide() { var shown = Math.max(0, 1500 - (performance.now() - (window.SPLASH_T0 || 0))); setTimeout(function () { window.SPLASH_DONE = true; setTimeout(function () { sp.classList.add('out'); setTimeout(function () { sp.remove(); }, 800); }, 450); }, shown); }
    if (!syOn()) { hide(); return; }
    /* Geräte-Sync: neuesten Lernstand schon während des Ladebildschirms holen (max. 5 s, offline geht es sofort weiter) */
    window.SPLASH_MSG = '🔄 Lernstand wird abgeglichen …';
    Promise.race([syncNow(), new Promise(function (r) { setTimeout(r, 5000); })]).then(function () { window.SPLASH_MSG = SY.err ? '📴 Offline – lokaler Lernstand' : '✅ Lernstand ist aktuell'; var el = document.getElementById('sptxt'); if (el) el.textContent = window.SPLASH_MSG; hide(); });
  })();
  /* ================= Geräte-Sync (verschlüsselt, Cloudflare Worker) ================= */
  function sySave() { try { localStorage.setItem('ostep-sync', JSON.stringify(SY)); } catch (e) {} }
  function syBase() { try { return JSON.parse(localStorage.getItem('ostep-sync-base')); } catch (e) { return null; } }
  function sySetBase(o) { try { if (o) localStorage.setItem('ostep-sync-base', JSON.stringify(o)); else localStorage.removeItem('ostep-sync-base'); } catch (e) {} }
  function syNewCode() { var a = new Uint8Array(12), c = ''; crypto.getRandomValues(a); for (var i = 0; i < 12; i++) { c += SY_ABC[a[i] % 32]; if (i === 3 || i === 7) c += '-'; } return c; }
  function syNorm(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/I/g, '1'); return /^[A-Z0-9]{12}$/.test(c) ? c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8) : null; }
  function syHex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function sySha(t) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); }
  function syKeys() {
    if (SY_K && SY_K.code === SY.code) return SY_K.p;
    var code = SY.code;
    SY_K = { code: code, p: Promise.all([sySha('ostep-id|' + code), sySha('ostep-key|' + code)]).then(function (r) { return crypto.subtle.importKey('raw', r[1], 'AES-GCM', false, ['encrypt', 'decrypt']).then(function (k) { return { id: syHex(r[0]), key: k }; }); }) };
    return SY_K.p;
  }
  function syB64(u) { var t = ''; for (var i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(t); }
  function syUnB64(t) { var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function syZip(u8, how) { if (!window.CompressionStream) return Promise.resolve(null); var cs = how ? new CompressionStream('gzip') : new DecompressionStream('gzip'); return new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function syEnc(k, obj) {
    var raw = new TextEncoder().encode(JSON.stringify(obj));
    return syZip(raw, true).catch(function () { return null; }).then(function (z) {
      var iv = crypto.getRandomValues(new Uint8Array(12)), body = z || raw;
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, body).then(function (ct) { return (z ? 'z' : 'p') + '.' + syB64(iv) + '.' + syB64(new Uint8Array(ct)); });
    });
  }
  function syDec(k, t) {
    var p = t.split('.');
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: syUnB64(p[1]) }, k, syUnB64(p[2])).then(function (pt) { pt = new Uint8Array(pt); return p[0] === 'z' ? syZip(pt, false) : pt; }).then(function (u) { return JSON.parse(new TextDecoder().decode(u)); });
  }
  /* --- Zusammenführen (3-Wege: Basis = zuletzt abgeglichener Stand) --- */
  function syJ(x) { return JSON.stringify(x === undefined ? null : x); }
  function syN(x) { return typeof x === 'number' && isFinite(x) ? x : 0; }
  function syAdd(b, l, r) { return Math.max(syN(r) + syN(l) - syN(b), 0); }
  function syKeysOf() { var k = {}; Array.prototype.forEach.call(arguments, function (o) { if (o) Object.keys(o).forEach(function (x) { k[x] = 1; }); }); return Object.keys(k); }
  function syMerge(b, l, r) {
    var hasB = !!b; b = b || {}; l = l || {}; r = r || {};
    var out = {};
    syKeysOf(b, l, r).forEach(function (k) {
      var bv = b[k], lv = l[k], rv = r[k];
      if (SY_LOCAL[k]) { if (lv !== undefined) out[k] = lv; return; }
      if (SY_ADD[k]) { out[k] = syAdd(bv, lv, rv); return; }
      if (k === 'days' || k === 'dayTime' || k === 'dayPct') { out[k] = {}; syKeysOf(bv, lv, rv).forEach(function (d) { out[k][d] = syAdd((bv || {})[d], (lv || {})[d], (rv || {})[d]); }); return; }
      if (k === 'time') { out[k] = {}; syKeysOf(bv, lv, rv).forEach(function (t) { var B = (bv || {})[t] || {}, Lx = (lv || {})[t] || {}, R = (rv || {})[t] || {}; out[k][t] = { l: syAdd(B.l, Lx.l, R.l), q: syAdd(B.q, Lx.q, R.q) }; }); return; }
      if (k === 'bestCombo') { out[k] = Math.max(syN(lv), syN(rv)); return; }
      if (k === 'career') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { var a = (lv || {})[t] || {}, c = (rv || {})[t] || {}; out[k][t] = { lvl: Math.max(syN(a.lvl), syN(c.lvl), 1), w5: Math.max(syN(a.w5), syN(c.w5)) }; }); return; }
      if (k === 'gold') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { var a = (lv || {})[t] || {}, c = (rv || {})[t] || {}; out[k][t] = { best: Math.max(syN(a.best), syN(c.best)), wins: Math.max(syN(a.wins), syN(c.wins)) }; }); return; }
      if (k === 'exams') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { var a = (lv || {})[t], c = (rv || {})[t]; out[k][t] = !a ? c : !c ? a : (syN(a.u) >= syN(c.u) ? a : c); }); return; }
      if (k === 'klAt') { out[k] = Math.max(syN(lv), syN(rv)); return; }
      if (k === 'klausur') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { var a = (lv || {})[t], c = (rv || {})[t]; if (!a || !c) { out[k][t] = a || c; return; } var nl = syN((a.last || {}).d) >= syN((c.last || {}).d) ? a.last : c.last; out[k][t] = { best: Math.max(syN(a.best), syN(c.best)), runs: Math.max(syN(a.runs), syN(c.runs)), last: nl }; }); return; }
      if (k === 'chAt') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { out[k][t] = Math.max(syN((lv || {})[t]), syN((rv || {})[t])); }); return; }
      if (k === 'listen') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { out[k][t] = Math.max(syN((lv || {})[t]), syN((rv || {})[t])); }); return; }
      if (k === 'badges') { out[k] = {}; syKeysOf(lv, rv).forEach(function (t) { var a = (lv || {})[t], c = (rv || {})[t]; out[k][t] = a && c ? Math.min(a, c) : (a || c); }); return; }
      if (k === 'q') {
        out[k] = {};
        syKeysOf(bv, lv, rv).forEach(function (id) {
          var B = (bv || {})[id], Lq = (lv || {})[id], R = (rv || {})[id], v;
          if (!Lq) v = R; else if (!R) v = Lq;
          else if (syJ(Lq) === syJ(B)) v = R; else if (syJ(R) === syJ(B)) v = Lq;
          else { v = Object.assign({}, syN(Lq.t) >= syN(R.t) ? Lq : R); v.n = syAdd(B && B.n, Lq.n, R.n); v.c = Math.min(v.n, syAdd(B && B.c, Lq.c, R.c)); }
          if (v) out[k][id] = v;
        });
        return;
      }
      if (k === 'tlog') {
        var tm = {};
        (rv || []).concat(lv || []).forEach(function (e) { var key = e[0] + '|' + e[4], o = tm[key]; tm[key] = !o ? e.slice() : [e[0], Math.max(o[1], e[1]), Math.max(o[2], e[2]), Math.max(o[3], e[3]), e[4]]; });
        out[k] = Object.keys(tm).map(function (x) { return tm[x]; }).sort(function (a, c) { return a[0] - c[0]; }).filter(function (e) { return e[0] >= Date.now() - 15 * 864e5; }); return;
      }
      if (k === 'hist') {
        var seen = {}, all = [];
        (lv || []).concat(rv || []).forEach(function (h) { var key = h.d + '|' + h.n + '|' + h.tid; if (!seen[key]) { seen[key] = 1; all.push(h); } });
        all.sort(function (a, c) { return a.d - c.d; }); out[k] = all.slice(-400); return;
      }
      var v = hasB ? (syJ(lv) !== syJ(bv) ? lv : (rv !== undefined ? rv : lv)) : (rv !== undefined ? rv : lv);
      if (v !== undefined) out[k] = v;
    });
    return out;
  }
  function syApply(m) {
    var keepLocal = {}; Object.keys(SY_LOCAL).forEach(function (k) { if (S[k] !== undefined) keepLocal[k] = S[k]; });
    Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, m, keepLocal);
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    applyTheme(S.theme || '');
    if (/^(#\/?|#\/kapitel|#\/profil(\/(noten|stats|erfolge|sync|tests))?|#\/k\/\d+)?$/.test(location.hash)) route();
  }
  function syOn() { return !!(SY.code && SYNC_API && window.crypto && crypto.subtle); }
  function syClone(o) { return JSON.parse(JSON.stringify(o)); }
  function syncNow() {
    if (!syOn()) return Promise.resolve();
    if (SY_BUSY) { SY_AGAIN = true; return Promise.resolve(); }
    SY_BUSY = true; clearTimeout(SY_TIMER); SY_TIMER = 0; SY_DUE = 0; syStat('läuft …');
    var K, snap = syClone(S), baseBox = syBase(), base = baseBox && baseBox.code === SY.code ? baseBox : null;
    return syKeys().then(function (k) { K = k; return fetch(SYNC_API + '/v1/' + K.id, { cache: 'no-store' }); })
      .then(function (res) { if (res.status === 404) return null; if (!res.ok) throw new Error('Server ' + res.status); return res.json(); })
      .then(function (rem) { return rem && rem.data ? syDec(K.key, rem.data) : null; })
      .then(function (remBox) {
        if (remBox && base && syN(remBox.v) < syN(base.v)) throw new Error('stale');
        var merged = remBox ? syMerge(base && base.s, snap, remBox.s) : snap;
        var cur = syClone(S); if (syJ(cur) !== syJ(snap)) merged = syMerge(snap, cur, merged);
        if (syJ(merged) !== syJ(cur)) syApply(merged);
        var box = { v: Math.max(syN(remBox && remBox.v), syN(base && base.v)) + 1, s: syClone(S), code: SY.code };
        if (remBox && syJ(remBox.s) === syJ(box.s)) { sySetBase({ v: remBox.v, s: remBox.s, code: SY.code }); return; }
        return syEnc(K.key, { v: box.v, s: box.s }).then(function (data) {
          return fetch(SYNC_API + '/v1/' + K.id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: data }), keepalive: data.length < 60000 });
        }).then(function (res) { if (!res.ok) throw new Error('Server ' + res.status); sySetBase(box); syWrites(1); });
      })
      .then(function () { SY.last = Date.now(); SY.err = null; sySave(); syStat(); }, function (e) { var m = String(e && e.message || e); if (m !== 'stale') { SY.err = m; sySave(); } syStat(); if (m === 'stale') setTimeout(syncSoon, 20000); })
      .then(function () { SY_BUSY = false; if (SY_AGAIN) { SY_AGAIN = false; syncSoon(); } });
  }
  var SY_DUE = 0;
  function syncSoon(ms) {
    if (!syOn()) return; ms = ms || 120000;
    var cnt = syWrites(); if (cnt > 600) ms = Math.max(ms, 300000);
    var due = Date.now() + ms; if (SY_TIMER && SY_DUE && SY_DUE <= due) return;
    clearTimeout(SY_TIMER); SY_DUE = due; SY_TIMER = setTimeout(function () { SY_TIMER = 0; SY_DUE = 0; syncNow(); }, ms);
  }
  function syWrites(add) { var d = today(); if (SY.wd !== d) { SY.wd = d; SY.wn = 0; } if (add) { SY.wn = (SY.wn || 0) + 1; sySave(); } return SY.wn || 0; }
  window.OSTEP_SYNC_SOON = function () { syncSoon(120000); pushStateSoon(); };
  setTimeout(function () { pushStateSoon(3000); if (S.pushOn) syncPush(); }, 2500);
  /* solange die App offen ist: regelmäßig nachsehen, ob ein anderes Gerät etwas hochgeladen hat (nur lesen) */
  setInterval(function () { if (syOn() && document.visibilityState === 'visible' && !SY_BUSY && !/\/quiz\//.test(location.hash)) syncNow(); }, 45000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') { clearTimeout(PST); pushState(); } if (!syOn()) return; if (document.visibilityState === 'visible') syncSoon(800); else syncNow(); });
  function syAgo(t) { if (!t) return 'noch nie'; var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : 'vor ' + Math.round(m / 1440) + ' Tagen'; }
  function syncSub() { return syOn() ? 'aktiv · abgeglichen ' + syAgo(SY.last) : 'Lernstand auf iPhone, iPad & Mac gleich halten'; }
  function syStat(t) { var el = document.getElementById('systat'); if (el) el.innerHTML = t ? '🔄 Abgleich ' + t : (SY.err ? '⚠️ Letzter Versuch fehlgeschlagen (' + esc(SY.err) + ') – wird automatisch wiederholt.' : '✅ Abgeglichen ' + syAgo(SY.last)); }
  function syLink() { return location.origin + location.pathname + '#/sync/' + SY.code.replace(/-/g, ''); }
  function syncHtml() {
    var head = '<div class="sec-title"><h2>🔄 Geräte-Sync</h2></div>';
    if (!syOn()) return head + '<div class="card" style="display:grid;gap:12px;grid-template-columns:minmax(0,1fr)"><div style="display:flex;gap:12px;align-items:center;min-width:0">' + chippy('wow', 64) + '<div style="font-size:14.5px;line-height:1.45">Lerne auf iPhone, iPad und Mac mit <b>demselben Lernstand</b>. Fortschritt, Noten, Serie und Einstellungen werden automatisch abgeglichen – <b>verschlüsselt</b>, nur mit deinem Code lesbar.</div></div>' +
      '<button class="btn main" id="synew">✨ Sync auf diesem Gerät starten</button>' +
      '<div style="font-weight:800;margin-top:4px">Schon auf einem anderen Gerät gestartet?</div><div class="numrow" style="padding:2px 12px"><input id="sycode" style="min-width:0;flex:1" type="text" maxlength="16" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX"><button class="btn sm main" id="syjoin">Verbinden</button></div>' +
      '<div style="font-size:12.5px;color:var(--dim)">Tipp: Safari und die App auf dem Home-Bildschirm zählen als zwei Geräte – verbinde beide.</div></div>';
    return head + '<div class="card" style="display:grid;gap:12px;grid-template-columns:minmax(0,1fr)"><div id="systat" style="font-weight:800"></div>' +
      '<div><div style="font-size:12.5px;color:var(--dim);margin-bottom:4px">Dein Sync-Code (wie ein Passwort behandeln)</div><div id="sycodebox" style="font:900 22px ui-monospace,Menlo,monospace;letter-spacing:.08em;cursor:pointer">•••• – •••• – ••••</div><div style="font-size:12px;color:var(--dim)">Antippen zum Anzeigen</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm main" id="syshare">📲 An anderes Gerät senden</button><button class="btn sm" id="sycopy">📋 Code kopieren</button><button class="btn sm" id="synow">↻ Jetzt abgleichen</button></div>' +
      '<div style="font-size:13px;line-height:1.5;color:var(--dim)">So geht’s: Auf dem anderen Gerät die Lernseite öffnen → Profil → Geräte-Sync → Code eingeben. Oder den Link per AirDrop schicken und dort öffnen.</div>' +
      '<button class="btn sm" id="syoff" style="justify-self:start">Sync auf diesem Gerät beenden</button></div>';
  }
  function syStart(code, isNew) {
    SY = { code: code, last: 0 }; sySave(); sySetBase(null); SY_K = null;
    toast(isNew ? '🔄 Sync gestartet' : '🔗 Verbunden – Lernstand wird abgeglichen …'); sfx('win');
    return syncNow().then(function () { if (S.pushOn) syncPush(); pushStateSoon(1000, true); if (/#\/profil\/sync/.test(location.hash)) viewProfile('sync'); else location.hash = '#/profil/sync'; if (!SY.err && !isNew) toast('✅ Lernstand abgeglichen'); });
  }
  function bindSync() {
    if (!syOn()) {
      $('#synew').onclick = function () { syStart(syNewCode(), true); };
      $('#syjoin').onclick = function () { var c = syNorm($('#sycode').value); if (!c) { toast('Der Code hat 12 Zeichen, z. B. ABCD-EF23-GH45'); return; } syStart(c, false); };
      $('#sycode').onkeydown = function (e) { if (e.key === 'Enter') $('#syjoin').click(); };
      return;
    }
    syStat();
    var shown = false; $('#sycodebox').onclick = function () { shown = !shown; this.textContent = shown ? SY.code : '•••• – •••• – ••••'; };
    $('#sycopy').onclick = function () { try { navigator.clipboard.writeText(SY.code).then(function () { toast('📋 Code kopiert'); }); } catch (e) { toast(SY.code, 6000); } };
    $('#syshare').onclick = function () { var u = syLink(); if (navigator.share) navigator.share({ title: 'OS lernen – Sync', text: 'Mit diesem Link verbindest du dein Gerät mit deinem Lernstand:', url: u }).catch(function () {}); else { try { navigator.clipboard.writeText(u); toast('🔗 Link kopiert'); } catch (e) { toast(u, 8000); } } };
    $('#synow').onclick = function () { syncNow(); };
    $('#syoff').onclick = function () { if (!confirm('Sync auf diesem Gerät beenden? Dein Lernstand bleibt hier und auf den anderen Geräten erhalten.')) return; SY = {}; sySave(); sySetBase(null); viewProfile('sync'); toast('Sync beendet'); };
  }
  function syncJoinLink(raw) {
    var c = syNorm(raw); if (!c) { location.hash = '#/profil/sync'; return; }
    if (SY.code === c) { location.hash = '#/profil/sync'; return; }
    if (confirm('Dieses Gerät mit deinem Lernstand verbinden? Der Fortschritt beider Geräte wird zusammengeführt.')) syStart(c, false); else location.hash = '#/profil';
  }
  /* ---------- Neue Version automatisch laden (umgeht den HTML-Cache von Safari / Home-Bildschirm) ---------- */
  (function () {
    function sig(html) { return (html.match(/src="[^"]+\?v=\d+"/g) || []).join('|'); }
    var mine = sig(document.documentElement.outerHTML.replace(/src="([^"]+)"/g, function (m, a) { return 'src="' + a.replace(location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, ''), '') + '"'; }));
    function check(force) {
      if (!force && /\/quiz\//.test(location.hash)) return;
      try { fetch(location.pathname + '?u=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
        var s = sig(h); if (!s || s === mine) return;
        var tag = String(s.length) + s.slice(-40);
        try { if (sessionStorage.getItem('ostep-upd') === tag) return; sessionStorage.setItem('ostep-upd', tag); } catch (e) {}
        location.replace(location.pathname + '?u=' + Date.now() + location.hash);
      }).catch(function () {}); } catch (e) {}
    }
    setTimeout(function () { check(true); }, 800);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(false); });
  })();
})();
