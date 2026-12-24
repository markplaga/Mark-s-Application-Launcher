// Lets the installed launcher open without a connection.
// Code comes from the network first, so updates show up at once. Previews come from the cache
// first: raise VERSION if you replace a preview file under the same name.
// Every app on this web address shares one cache store, so only touch caches with our prefix.
const PREFIX = 'launcher-', VERSION = PREFIX + 'v1';
const SHELL = ['./', 'style.css', 'apps.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION); await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
  const ids = [...(await (await c.match('apps.js')).text()).matchAll(/id: '(\w+)'/g)].map(m => m[1]);
  await Promise.allSettled(ids.flatMap(id => [`media/${id}-p.jpg`, `media/${id}-l.jpg`]).map(u => c.add(u)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));

const keep = async (key, res) => { if (res.ok) await (await caches.open(VERSION)).put(key, res.clone()); return res; };
const saved = async key => (await caches.open(VERSION)).match(key, { ignoreSearch: true });
async function fresh(req, key) {
  try { return await keep(key, await fetch(req, { cache: 'no-cache' })); } catch (err) { const hit = await saved(key); if (hit) return hit; throw err; }
}
const first = async (req, key) => (await saved(key)) || keep(key, await fetch(key));
// iPhones ask for video in byte ranges and refuse a plain full answer.
async function video(req) {
  const res = await first(req, req.url), m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m || res.status !== 200) return res;
  const all = await res.arrayBuffer(), n = all.byteLength;
  const from = m[1] ? +m[1] : Math.max(0, n - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(all.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${from}-${to}/${n}`, 'Content-Length': String(to - from + 1) } });
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { if (r.mode === 'cors') e.respondWith(first(r, r.url)); return; }
  if (!u.href.startsWith(self.registration.scope)) return;
  if (u.pathname.endsWith('.mp4')) e.respondWith(video(r));
  else if (/\/(media|icons)\//.test(u.pathname)) e.respondWith(first(r, r.url));
  else if (r.mode === 'navigate') e.respondWith(fresh(r.url, self.registration.scope));
  else e.respondWith(fresh(r.url, r.url));
});
