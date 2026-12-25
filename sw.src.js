/* Hors ligne : on sert ce qui est rangé, on range ce qui arrive. Seuls les fichiers modifiés sont retéléchargés. */
const FILES = __FILES__, CORE = __CORE__, NAME = 'groj', REV = './__revs'
const map = new Map(FILES)
const revs = async c => { const r = await c.match(REV); return r ? r.json() : {} }
async function take(c, list, n = 5) {
  const have = await revs(c), todo = []
  for (const u of list) if (have[u] !== map.get(u) || !(await c.match(u))) todo.push(u)
  let ok = true
  const one = async () => { while (todo.length) { const u = todo.shift(); try { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw 0; await c.put(u, r); have[u] = map.get(u) } catch { ok = false } } }
  await Promise.all(Array.from({ length: n }, one))
  await c.put(REV, new Response(JSON.stringify({ ...(await revs(c)), ...have }))); return ok
}
/* La page elle-même est rangée en dernier : une mise à jour coupée en route laisse l'ancienne version intacte. */
const PAGE = './index.html'
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(async c => { if (!(await take(c, CORE.filter(u => u !== PAGE), 6)) || !(await take(c, [PAGE]))) throw new Error('réseau') })))
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(NAME), keep = new Set([...map.keys()].map(u => new URL(u, self.location).href)); keep.add(new URL(REV, self.location).href); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r); const la = demande ? (await self.clients.matchAll({ type: 'window' })).map(x => x.id) : []; await self.clients.claim(); if (la.length) setTimeout(() => relance(la), 900) })()))
/* Après « Nouvelle version prête », une page qui ne s'est pas rechargée d'elle-même l'est d'ici. */
let demande = false
const relance = async la => { for (const x of await self.clients.matchAll({ type: 'window' })) if (la.includes(x.id)) await x.navigate(x.url).catch(() => {}) }
let busy = null
self.addEventListener('message', e => { if (e.data === 'ouvre') { demande = true; self.skipWaiting() } if (e.data === 'tout') e.waitUntil(busy ??= caches.open(NAME).then(c => take(c, [...map.keys()], 4)).finally(() => { busy = null })) })
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(new URL('./', self.location).pathname)) return
  if (u.pathname.endsWith('.ics') || u.pathname.endsWith('files.json')) return
  e.respondWith((async () => {
    const c = await caches.open(NAME), key = q.mode === 'navigate' ? new URL('./index.html', self.location).href : u.origin + u.pathname, hit = await c.match(key)
    if (hit) return hit
    const r = await fetch(q); if (r.ok && r.status === 200 && q.mode !== 'navigate') c.put(key, r.clone()).catch(() => {}); return r
  })())
})
