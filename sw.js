/* TED 精读 service worker — cache-first app shell, works offline.
   v1.11.1: incremental updates — only files whose hash changed are downloaded; unchanged files are copied
   from the previous cache. FILES is stamped by tools/stamp_sw.py on every release. */
const CACHE = "tedjd-1.13.0-383dd84b4d";
const FILES = {"./":"826d5ad757","index.html":"826d5ad757","app.css":"53482c6377","app.js":"498d4d6431","data.js":"fa33742cd3","manifest.webmanifest":"ed700a88ad","icons/icon.svg":"5ca4afa94d","icons/favicon-32.png":"6f3ceb5c43","icons/icon-192.png":"55a56829b3","icons/icon-512.png":"63e5f0dbee","icons/maskable-192.png":"55a56829b3","icons/maskable-512.png":"63e5f0dbee","icons/apple-touch-icon.png":"15a28ad7ed","fonts/literata-400.woff2":"d6c010c63c","fonts/literata-600.woff2":"c38072250a","vendor/jspdf.umd.min.js":"e53ce4fac9","vendor/html2canvas.min.js":"b987dc0cc6","vendor/xlsx.full.min.js":"7f749f81a4","vendor/compromise.min.js":"185b534d2e","vendor/pdf.min.js":"4463aee354","vendor/pdf.worker.min.js":"c3d04ea274","dict.json":"10d4c6d5bc","align-worker.js":"e57157b762"};
const CORE = new Set(["./", "index.html", "app.js", "app.css", "data.js"]);   // install fails without these
const LEGACY_FETCH = new Set(["./", "index.html", "app.js", "app.css", "manifest.webmanifest"]);   // old caches had no hash map
async function tell(msg) { try { (await self.clients.matchAll({ includeUncontrolled: true, type: "window" })).forEach(c => c.postMessage(msg)); } catch (e) {} }
async function install() {
  const cache = await caches.open(CACHE), list = Object.keys(FILES);
  let oldMap = null, oldCache = null;
  for (const k of (await caches.keys()).filter(k => k.startsWith("tedjd-") && k !== CACHE).reverse()) {
    const c = await caches.open(k), r = await c.match("__v");
    if (r) { try { oldMap = await r.json(); oldCache = c; break; } catch (e) {} }
    if (!oldCache) oldCache = c;
  }
  const need = [];
  for (const u of list) {
    const same = oldCache && (oldMap ? oldMap[u] === FILES[u] : !LEGACY_FETCH.has(u));
    const hit = same ? await oldCache.match(u) : null;
    if (hit) await cache.put(u, hit); else need.push(u);
  }
  let done = list.length - need.length, i = 0;
  const failed = [], ver = CACHE.split("-")[1];
  tell({ type: "sw-progress", done, total: list.length, ver });
  const worker = async () => {
    while (i < need.length) {
      const u = need[i++]; let ok = false;
      for (let t = 0; t < 3 && !ok; t++) {
        try { const r = await fetch(new Request(u, { cache: "reload" })); if (!r.ok) throw new Error(r.status); await cache.put(u, r); ok = true; }
        catch (e) { if (t < 2) await new Promise(res => setTimeout(res, 1000 * (t + 1))); }
      }
      if (!ok) failed.push(u);
      done++; tell({ type: "sw-progress", done, total: list.length, ver });
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const bad = failed.filter(u => CORE.has(u));
  if (bad.length) { await caches.delete(CACHE); tell({ type: "sw-failed", files: bad, ver }); throw new Error("precache failed: " + bad.join(", ")); }
  const map = Object.assign({}, FILES); failed.forEach(u => delete map[u]);   // optional files retry at runtime / next update
  await cache.put("__v", new Response(JSON.stringify(map), { headers: { "content-type": "application/json" } }));
  tell({ type: "sw-ready", ver });
}
self.addEventListener("install", e => { e.waitUntil(install()); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tedjd-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(caches.match("index.html", { cacheName: CACHE }).then(r => r || fetch(req)));
    return;
  }
  if (/\/(models\/|vendor\/ort\/|vendor\/transformers\.min\.js)/.test(url.pathname)) {
    e.respondWith(caches.open("tedml-1").then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  if (/\/sw\.js$/.test(url.pathname)) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    if (hit) return hit;
    return fetch(req).then(res => {
      if (res.ok && (url.pathname.includes("/icons/") || url.pathname.includes("/splash/") || url.pathname.includes("/screenshots/") || Object.keys(FILES).some(f => url.pathname.endsWith("/" + f)))) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    });
  }));
});
