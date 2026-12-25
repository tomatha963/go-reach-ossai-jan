import { create } from 'zustand'
import { createEmptyCard, fsrs, type Card, type Grade } from 'ts-fsrs'
import { UNITS, WORD, WORDS, SENTS, TITLES, type Unit } from '../data/course'

/* Carte mémoire compacte : échéance, stabilité, difficulté, passages, oublis, état, dernière fois. */
export type Cd = { due: number; s: number; d: number; r: number; l: number; st: number; t: number }
export type Script = 'latin' | 'both' | 'fa'
export type St = {
  v: 3; on: boolean; me: string; p: string; mfa: string; pfa: string; script: Script; voice: 'mix' | 'm' | 'f'; her: boolean
  sfx: boolean; theme: 'auto' | 'clair' | 'sombre'; mute: boolean
  cards: Record<string, Cd>; nodes: Record<string, number>; days: Record<string, number>
  soir: { k: string; d: string; ok?: 1 }[]; love: string[]; let: Record<string, number>
  msg: { u: number; open?: 1 }[]; imp: string; inst?: 1
}
/* Les prénoms arrivent du paquet chiffré, une fois le code donné (voir porte.ts). */
export const blank: St = {
  v: 3, on: false, me: '', p: '', mfa: '', pfa: '', script: 'latin', voice: 'mix', her: true, sfx: true, theme: 'auto', mute: false,
  cards: {}, nodes: {}, days: {}, soir: [], love: [], let: {}, msg: [], imp: '',
}
const KEY = 'groj3'
const read = (): St => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return { ...blank, ...(j?.v === 3 ? j : {}) } } catch { return { ...blank } } }
export const useS = create<St>(() => read())
export const get = useS.getState
export const set = (p: Partial<St>) => useS.setState(p)
let to = 0
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(get())) } catch { /* plein ou privé */ } import('./db').then(d => d.put('etat', 'v3', JSON.stringify(get()))).catch(() => {}) }
useS.subscribe(() => { clearTimeout(to); to = window.setTimeout(save, 150) })
addEventListener('pagehide', save)
/* Si le navigateur a vidé localStorage, on repart de la copie IndexedDB. */
export async function rescue() {
  if (get().on) return
  try { const d = await import('./db'); const j = JSON.parse(await d.get<string>('etat', 'v3') || 'null'); if (j?.v === 3 && j.on && !get().on) set({ ...blank, ...j }) } catch { /* rien à récupérer */ }
}

/* ---------- textes ---------- */
const nb = (s: string) => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
export const T = (s: string) => { const g = get(); return nb(s.replace(/\b(de|que|De|Que) \{P\}/g, (_, d: string) => (/^[aeiouyàâéèêîôû]/i.test(g.p) ? d.slice(0, -1) + "'" : d + ' ') + g.p).replace(/\{P\}/g, g.p).replace(/\{ME\}/g, g.me)) }
export const Tf = (s: string) => { const g = get(); return s.replace(/\{P\}/g, g.pfa || g.p).replace(/\{ME\}/g, g.mfa || g.me) }

export type Item = { k: string; w?: string; fa: string; tr: string; fr: string; pic?: string; num?: string; note?: string; lit?: string; defi?: string; u: number }
export const ITEM: Record<string, Item> = {}
for (const x of WORDS) ITEM['w_' + x.id] = { k: 'w_' + x.id, w: x.id, fa: x.fa, tr: x.tr, fr: x.fr, pic: x.pic, num: x.num, note: x.note, lit: x.lit, defi: x.defi, u: x.unit }
for (const u of UNITS) for (const x of u.sents) ITEM[x.k] = { ...x, u: u.id }
export { UNITS, WORD, WORDS, SENTS }
export type { Unit }

/* ---------- jours : la journée bascule à 4 h du matin ---------- */
export const day = (t = Date.now()) => { const d = new Date(t - 4 * 36e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const week = () => { const o: { d: string; on: boolean; now: boolean }[] = [], n = new Date(Date.now() - 4 * 36e5), k = (n.getDay() + 6) % 7, td = day(); for (let i = 0; i < 7; i++) { const d = day(Date.now() + (i - k) * 864e5); o.push({ d, on: !!get().days[d], now: d === td }) } return o }

/* ---------- mémoire (FSRS) ---------- */
const F = fsrs({ request_retention: 0.9, enable_short_term: false, enable_fuzz: true, maximum_interval: 365 })
const up = (c?: Cd): Card => {
  const e = createEmptyCard(); if (!c) return e
  return { ...e, due: new Date(c.due), stability: c.s, difficulty: c.d, reps: c.r, lapses: c.l, state: c.st, last_review: c.t ? new Date(c.t) : undefined }
}
export const recall = (c?: Cd, now = Date.now()) => (c && c.t ? Math.min(1, F.get_retrievability(up(c), new Date(now), false) as number) : 0)
/* Fraîcheur visible sur le tapis : 1 = couleur vive, 0 = laine délavée. */
export const fresh = (c?: Cd) => Math.max(0, Math.min(1, (recall(c) - 0.55) / 0.35))
export const due = (now = Date.now()) => { const { cards } = get(), lim = now + 6 * 36e5; return Object.keys(cards).filter(w => WORD[w] && cards[w].due <= lim).sort((a, b) => recall(cards[a]) - recall(cards[b])) }
export function review(res: Record<string, Grade>) {
  const cards = { ...get().cards }, now = new Date()
  for (const w in res) { const n = F.next(up(cards[w]), now, res[w]).card; cards[w] = { due: +n.due, s: +n.stability.toFixed(4), d: +n.difficulty.toFixed(4), r: n.reps, l: n.lapses, st: n.state, t: +now } }
  set({ cards })
}

/* ---------- parcours ---------- */
export const nodeId = (u: number, c: number) => (c === 3 ? `u${u}c` : `u${u}l${c}`)
export const seen = (u: Unit, c: number) => { const { cards } = get(); return u.lessons[c].filter(w => cards[w]).length }
export function cellOf(u: Unit, c: number) {
  const { nodes, cards } = get(), done = nodes[nodeId(u.id, c)]
  if (c === 3) return { p: done ? 1 : 0, f: 1 }
  const ws = u.lessons[c], k = ws.filter(w => cards[w])
  return { p: done ? 1 : k.length / ws.length, f: k.length ? k.reduce((a, w) => a + fresh(cards[w]), 0) / k.length : 1 }
}
export const bandOf = (u: Unit) => ({ motif: u.motif, ground: u.ground, alt: u.alt, line: u.line, cells: [0, 1, 2, 3].map(c => cellOf(u, c)) })
export type Next = { u: Unit; c: number }
export function next(): Next | null {
  const { nodes } = get()
  for (const u of UNITS) for (let c = 0; c < 4; c++) if (!nodes[nodeId(u.id, c)]) return { u, c }
  return null
}
/* Une case est accessible si la bande précédente a ses trois leçons (la conversation reste conseillée, jamais bloquante). */
export function isOpen(ui: number, c: number) {
  const { nodes } = get(), u = UNITS[ui]
  if (nodes[nodeId(u.id, c)]) return true
  if (ui > 0 && ![0, 1, 2].every(i => nodes[nodeId(UNITS[ui - 1].id, i)])) return false
  return c === 0 || (c === 3 ? [0, 1, 2].every(i => nodes[nodeId(u.id, i)]) : !!nodes[nodeId(u.id, c - 1)])
}
export const known = () => Object.keys(get().cards).filter(w => WORD[w])
export const title = (n = known().length) => [...TITLES].reverse().find(t => n >= t.at)!
export const mark = (knots: number) => { const d = day(), days = { ...get().days }; days[d] = (days[d] || 0) + knots; set({ days }) }
export const knots = () => Object.values(get().days).reduce((a, b) => a + b, 0)
export const node = (id: string) => { if (!get().nodes[id]) set({ nodes: { ...get().nodes, [id]: Date.now() } }) }
export const heard = () => { const g = get(), s = new Set(g.soir.filter(x => x.ok).map(x => x.k)); return s.size }
