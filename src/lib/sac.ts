/* Ce qui voyage en fichier : la voix du studio, ou tout le tapis avec ses sons. */
import * as D from './db'
import * as A from './audio'
import { unpack } from './code'
import { prenoms } from './porte'
import { blank, day, get, set, useS, type St } from './store'

type Box = 'voix' | 'msg' | 'moi'
type Son = { b: Box; k: string; t: string; d: string; at?: number }
const vers64 = (b: ArrayBuffer) => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s) }
async function* sons(bs: Box[]): AsyncGenerator<Son> { for (const b of bs) for (const k of await D.keys(b)) { const s = await D.get<D.Snd | undefined>(b, k); if (s) yield { b, k, t: s.t, at: s.at, d: vers64(s.b) } } }
const range = async (x: Son) => { await D.put(x.b, x.k, { t: x.t, b: Uint8Array.from(atob(x.d), c => c.charCodeAt(0)).buffer, at: x.at ?? Date.now() } satisfies D.Snd); A.forget('her:' + x.k) }

/* Le studio renvoie sa voix et ses messages. */
export async function outVoices() { const items: Son[] = []; for await (const x of sons(['voix', 'msg'])) items.push(x); return new File([JSON.stringify({ groj: 1, items, msg: get().msg })], 'voix.txt', { type: 'text/plain' }) }
export async function inVoices(t: string) {
  const j = JSON.parse(t) as { groj: number; items: Son[]; msg?: { u: number }[] }; if (j.groj !== 1) throw new Error('format')
  for (const x of j.items) await range(x)
  if (j.msg?.length) set({ msg: [...get().msg.filter(m => !j.msg!.some(n => n.u === m.u)), ...j.msg.map(m => ({ u: m.u }))] })
  await A.loadHer(); return j.items.length
}

/* Tout emporter : la progression en première ligne, puis un son par ligne. */
export async function outAll() { const l = [JSON.stringify({ groj: 2, etat: get() })]; for await (const x of sons(['voix', 'msg', 'moi'])) l.push('\n' + JSON.stringify(x)); return new File(l, `tapis-${day()}.txt`, { type: 'text/plain' }) }
/* Reprend un fichier complet, un lien, ou un ancien code. */
export async function inAll(t: string) {
  const l = t.trim(), keep = { imp: get().imp, inst: get().inst }
  if (l.startsWith('{"groj":2')) {
    const [a, ...r] = l.split('\n'), { etat } = JSON.parse(a) as { etat: St }; if (etat?.v !== 3) throw new Error('format')
    for (const x of r) if (x) await range(JSON.parse(x) as Son)
    useS.setState({ ...blank, ...etat, ...keep }, true); await A.loadHer()
  } else useS.setState({ ...await unpack(l), ...keep }, true)
  prenoms()
}

/* Ouvre la feuille de partage. Si le téléphone a trouvé la préparation trop longue, il faut un second geste : on renvoie faux. */
export async function donne(f: File, title: string): Promise<boolean> {
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title }) } catch (e) { if ((e as DOMException).name === 'NotAllowedError') return false } return true }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true
}
