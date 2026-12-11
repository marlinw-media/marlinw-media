/* Service Worker – Offline-Modus (App + Lerninhalte + vorgeladene Kapitel-Audios) und Push-Benachrichtigungen.
   Caches: SHELL = Seite, Skripte, Styles, Daten (versioniert über ?v=) · MEDIA = Podcast-Audios und PDFs der geöffneten Kapitel */
var SHELL = 'ostep-shell-v1', MEDIA = 'ostep-media-v1';
var BASE = self.registration.scope;               /* …/tjuvh/ */
var INDEX = BASE + 'index.html';

/* alle versionierten Dateien, die index.html einbindet */
function refs(html) {
  var out = [], re = /(?:src|href)="([^"#]+)"/g, m;
  while ((m = re.exec(html))) { var u = m[1]; if (/^(https?:|data:|mailto:)/.test(u)) continue; if (/\.(js|css|png|svg|webmanifest|json)(\?|$)/.test(u)) out.push(new URL(u, BASE).href); }
  return out;
}
/* App-Grundgerüst speichern: index.html + alles, was sie einbindet; alte Versionen derselben Dateien entfernen */
function cacheShell(html) {
  return caches.open(SHELL).then(function (c) {
    var want = refs(html), keep = {}; want.forEach(function (u) { keep[u] = 1; }); keep[INDEX] = 1;
    return c.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { var u = k.url; if (!keep[u] && /\?v=/.test(u)) return c.delete(k); }));
    }).then(function () {
      return Promise.all(want.map(function (u) { return c.match(u).then(function (hit) { if (hit) return; return fetch(u).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {}); }); }));
    });
  });
}
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(fetch(INDEX, { cache: 'no-store' }).then(function (r) {
    if (!r.ok) return;
    return r.clone().text().then(function (h) { return caches.open(SHELL).then(function (c) { return c.put(INDEX, r); }).then(function () { return cacheShell(h); }); });
  }).catch(function () {}));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /^ostep-/.test(k) && k !== SHELL && k !== MEDIA; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});

/* Audio aus dem Cache auch mit Range-Anfragen (Spulen; Safari fragt Audio immer stückweise an) */
function ranged(req, res) {
  var range = req.headers.get('range'); if (!range) return res;
  return res.arrayBuffer().then(function (buf) {
    var len = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range) || [], start, end;
    if (m[1] === '' && m[2]) { start = Math.max(0, len - +m[2]); end = len - 1; }
    else { start = +(m[1] || 0); end = m[2] ? Math.min(+m[2], len - 1) : len - 1; }
    if (start >= len || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + len } });
    return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mp4', 'Content-Range': 'bytes ' + start + '-' + end + '/' + len,
      'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  });
}
function timeout(p, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error('timeout')); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); }); }); }

self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== location.origin || req.url.indexOf(BASE) !== 0) return;
  var path = url.pathname, rel = req.url.slice(BASE.length).split('#')[0];

  /* Seite selbst (auch die Update-Prüfung mit ?u=…): erst Netz (max. 4 s), sonst gespeicherte Version */
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(path)) {
    e.respondWith(timeout(fetch(req.mode === 'navigate' ? req : new Request(req.url, { cache: 'no-store' })), 4000).then(function (r) {
      if (r && r.ok) { var copy = r.clone(); e.waitUntil(copy.text().then(function (h) { return caches.open(SHELL).then(function (c) { return c.put(INDEX, new Response(h, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })); }).then(function () { return cacheShell(h); }); })); }
      return r;
    }).catch(function () { return caches.match(INDEX).then(function (hit) { return hit || new Response('<h1>Offline</h1><p>Die App wurde noch nicht gespeichert – einmal mit Internet öffnen.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }); }));
    return;
  }
  /* Podcast-Audios: aus dem Medien-Cache (vorgeladen beim Öffnen des Kapitels), sonst Netz */
  if (/^audio\//.test(rel)) {
    e.respondWith(caches.open(MEDIA).then(function (c) { return c.match(req.url).then(function (hit) { return hit ? ranged(req, hit) : fetch(req); }); }));
    return;
  }
  /* PDFs und Vorschaubilder der Kapitel */
  if (/^pdf\//.test(rel)) {
    e.respondWith(caches.open(MEDIA).then(function (c) {
      return c.match(req.url).then(function (hit) { return hit || fetch(req).catch(function () { return c.match(req.url, { ignoreSearch: true }).then(function (old) { return old || Response.error(); }); }); });
    }));
    return;
  }
  /* Skripte, Styles, Daten, Icons: versioniert → erst Cache, sonst Netz (und speichern) */
  e.respondWith(caches.open(SHELL).then(function (c) {
    return c.match(req.url).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) { if (r.ok && r.type === 'basic') c.put(req.url, r.clone()); return r; });
    });
  }));
});

/* ---------------- Push ---------------- */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'OS lernen', {
    body: d.body || 'Zeit für eine kurze Lernrunde 🧠',
    icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'ostep', data: { url: d.url || './index.html' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) { cs[i].navigate(url); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
