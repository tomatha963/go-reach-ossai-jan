/* Petit coffre IndexedDB : sa voix à elle, enregistrements, messages, copie de secours. */
type Box = 'etat' | 'voix' | 'moi' | 'msg'
let p: Promise<IDBDatabase> | null = null
const open = () => p ??= new Promise((ok, no) => {
  const r = indexedDB.open('groj', 1)
  r.onupgradeneeded = () => { for (const s of ['etat', 'voix', 'moi', 'msg']) r.result.createObjectStore(s) }
  r.onsuccess = () => ok(r.result); r.onerror = () => { p = null; no(r.error) }
})
const run = async <T,>(b: Box, m: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await open(); return new Promise<T>((ok, no) => { const q = f(d.transaction(b, m).objectStore(b)); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) }) }
export const put = (b: Box, k: string, v: unknown) => run(b, 'readwrite', s => s.put(v, k))
export const get = <T,>(b: Box, k: string) => run<T>(b, 'readonly', s => s.get(k) as IDBRequest<T>)
export const del = (b: Box, k: string) => run(b, 'readwrite', s => s.delete(k))
export const wipe = async () => { const d = await open(); await new Promise<void>((ok, no) => { const t = d.transaction(['etat', 'voix', 'moi', 'msg'], 'readwrite'); for (const s of ['etat', 'voix', 'moi', 'msg']) t.objectStore(s).clear(); t.oncomplete = () => ok(); t.onerror = () => no(t.error) }) }
export const keys = async (b: Box) => (await run<IDBValidKey[]>(b, 'readonly', s => s.getAllKeys())).map(String)
/* Les Blob passent mal dans l'IndexedDB de certaines versions de Safari : on range l'ArrayBuffer et son type. */
export type Snd = { t: string; b: ArrayBuffer; at: number }
export const putSnd = async (b: Box, k: string, x: Blob) => put(b, k, { t: x.type, b: await x.arrayBuffer(), at: Date.now() } satisfies Snd)
export const getSnd = async (b: Box, k: string) => { const s = await get<Snd | undefined>(b, k); return s ? new Blob([s.b], { type: s.t }) : null }
