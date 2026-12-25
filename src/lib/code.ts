import { blank, get, type St } from './store'
import { WORD } from '../data/course'
/* Code de sauvegarde : JSON compressé, tenant dans un lien. */
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
const un = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pipe = async (u: Uint8Array, t: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([u as BlobPart]).stream().pipeThrough(t as unknown as ReadableWritablePair)).arrayBuffer())
export const pack = async (s: Partial<St> = get()) => 'G3' + b64(await pipe(new TextEncoder().encode(JSON.stringify(s)), new CompressionStream('gzip')))
const OLD: Record<string, string> = { gorosna: 'goshna', zeba: 'maqbul', tu_zeba: 'tu_maqbul', delam_tang: 'poshtet_deq', gorosna_astom: 'goshna' }
/* Accepte le nouveau code (G3), l'ancien code de l'artefact (GROJ…) et un JSON brut. */
export async function unpack(raw: string): Promise<St> {
  const c = raw.trim().replace(/^.*#r=/, ''), dec = new TextDecoder()
  let j: Record<string, unknown>
  if (c.startsWith('G3')) j = JSON.parse(dec.decode(await pipe(un(c.slice(2)), new DecompressionStream('gzip'))))
  else if (c.startsWith('GROJZ')) j = JSON.parse(dec.decode(await pipe(un(c.slice(5)), new DecompressionStream('gzip'))))
  else if (c.startsWith('GROJ0')) j = JSON.parse(dec.decode(un(c.slice(5))))
  else j = JSON.parse(c)
  if (j.v === 3) return { ...blank, ...(j as Partial<St>), v: 3, on: true }
  return fromV2(j)
}
type V2 = { me?: string; partner?: string; script?: string; cards?: Record<string, { s: number; d: number; reps: number; lapses?: number; st?: number; last?: string }>; nodes?: Record<string, number>; xp?: number; lastDay?: string }
export function fromV2(j0: Record<string, unknown>): St {
  const j = (j0.state ?? j0) as V2, o: St = { ...blank, cards: {}, nodes: {}, days: {}, on: true }
  if (j.me) o.me = j.me; if (j.partner) o.p = j.partner; if (j.script === 'fa' || j.script === 'both') o.script = j.script
  for (const k in j.cards ?? {}) { const c = j.cards![k], id = OLD[k] ?? k; if (!WORD[id] || !c.reps) continue; const t = +new Date(c.last && c.last.length < 11 ? c.last + 'T20:00:00' : c.last ?? Date.now()) || Date.now(); o.cards[id] = { due: t + Math.max(1, Math.round(c.s)) * 864e5, s: c.s, d: c.d, r: c.reps, l: c.lapses ?? 0, st: c.st ?? 2, t } }
  for (const n in j.nodes ?? {}) if (/^u\d+l[0-2]$/.test(n)) o.nodes[n] = Date.now()
  if (j.lastDay) o.days[j.lastDay] = j.xp ?? 1
  return o
}
