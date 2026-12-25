import { UNITS, WORD, ITEM, due, get, next, recall, day, nodeId, type Unit } from './store'

export type Step =
  | { t: 'new'; k: string; w: string }
  | { t: 'hear'; k: string; w?: string; opts: string[] }
  | { t: 'say'; k: string; w?: string; rev?: 1 }
  | { t: 'tiles'; k: string }
  | { t: 'pairs'; ws: string[] }
  | { t: 'type'; k: string; w: string }
  | { t: 'soir'; k: string }
export type Plan = { steps: Step[]; u: Unit; c: number; fresh: string[]; rev: string[]; short?: boolean; only?: boolean }

const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
const W = (w: string) => 'w_' + w
/* Leurres : des mots illustrés, vus de préférence, jamais de sens voisin (même traduction). */
export function opts(w: string, n = 4) {
  const { cards } = get(), x = WORD[w], same = UNITS[x.unit - 1].words.filter(o => o.id !== w), pool = [...mix(same.filter(o => cards[o.id])), ...mix(same.filter(o => !cards[o.id] && Math.abs(o.lesson - x.lesson) < 2)), ...mix(Object.keys(cards).filter(o => WORD[o] && WORD[o].unit !== x.unit).map(o => WORD[o]))]
  const out = [w], fr = new Set([x.fr.slice(0, 7)])
  for (const o of pool) { if (out.length >= n) break; if (fr.has(o.fr.slice(0, 7)) || out.includes(o.id)) continue; fr.add(o.fr.slice(0, 7)); out.push(o.id) }
  return mix(out).map(W)
}
const sentOpts = (k: string) => { const u = UNITS[ITEM[k].u - 1], o = mix(u.sents.filter(s => s.k !== k).map(s => s.k)).slice(0, 2); return mix([k, ...o]) }
/* Une phrase n'est proposée que si la leçon qui la porte est entamée. */
const sentsFor = (u: Unit, c: number) => { const n = u.sents.length; return u.sents.filter((_, i) => (n <= 3 ? i === c : Math.min(2, Math.floor((i * 3) / n)) === c)).map(s => s.k) }

export const eveningOf = (ws: string[]) => {
  const g = get(), said = new Set(g.soir.slice(-12).map(x => x.k)), all = [...ws, ...Object.keys(g.cards).sort((a, b) => (g.cards[b]?.t ?? 0) - (g.cards[a]?.t ?? 0))].filter(w => WORD[w]?.defi)
  return W(all.find(w => !said.has(W(w))) ?? all[0] ?? 'salaam')
}
const revStep = (w: string, i: number): Step => {
  const r = i % 4, x = WORD[w]
  if (r === 1) return { t: 'hear', k: W(w), w, opts: opts(w) }
  if (r === 3 && x.tr.length > 3 && x.tr.length < 22 && !x.tr.includes('…')) return { t: 'type', k: W(w), w }
  return { t: 'say', k: W(w), w, rev: 1 }
}
export function plan(o: { short?: boolean; at?: { u: Unit; c: number }; only?: boolean } = {}): Plan {
  const { cards, nodes } = get(), n = o.at ?? next() ?? { u: UNITS[0], c: 0 }, L = Math.min(n.c, 2)
  const gaps: string[] = []; for (const u of UNITS) { if (u.id >= n.u.id) break; for (const l of u.lessons) for (const w of l) if (!cards[w]) gaps.push(w) }
  for (let c = 0; c < L; c++) for (const w of n.u.lessons[c]) if (!cards[w]) gaps.push(w)
  const lesson = n.u.lessons[L].filter(w => !cards[w]), cap = o.short ? 2 : 4, fresh = o.only ? [] : [...gaps.slice(0, o.short ? 1 : 2), ...lesson].slice(0, cap)
  const rev = due().filter(w => !fresh.includes(w)).slice(0, o.only ? 14 : o.short ? 4 : 7), s: Step[] = []
  rev.forEach((w, i) => s.push(revStep(w, i)))
  if (o.only && rev.length < 5) for (const w of mix(Object.keys(cards).filter(w => WORD[w] && !rev.includes(w))).sort((a, b) => recall(cards[a]) - recall(cards[b])).slice(0, 8 - rev.length)) s.push(revStep(w, s.length))
  const say = (w: string): Step => ({ t: 'say', k: W(w), w }), hear = (w: string): Step => ({ t: 'hear', k: W(w), w, opts: opts(w) }), nw = (w: string): Step => ({ t: 'new', k: W(w), w })
  const [a, b, c, d] = fresh
  if (a) s.push(nw(a)); if (b) s.push(nw(b)); if (a) s.push(hear(a), say(a)); if (b) s.push(hear(b))
  if (c) s.push(nw(c)); if (b) s.push(say(b)); if (d) s.push(nw(d)); if (c) s.push(hear(c)); if (d) s.push(hear(d)); if (c) s.push(say(c))
  if (fresh.length >= 4) s.push({ t: 'pairs', ws: fresh }); if (d) s.push(say(d))
  const whole = !o.only && n.u.lessons[L].every(w => cards[w] || fresh.includes(w))
  if (whole) for (const k of sentsFor(n.u, L).slice(0, 2)) { if (!ITEM[k]) continue; if (ITEM[k].tr.split(' ').length > 2) s.push({ t: 'tiles', k }); else s.push({ t: 'hear', k, opts: sentOpts(k) }); s.push({ t: 'say', k }) }
  const today = get().soir.some(x => x.d === day()); if (!today && (fresh.length || rev.length || o.only)) s.push({ t: 'soir', k: eveningOf(fresh) })
  void nodes; return { steps: s, u: n.u, c: L, fresh, rev, short: o.short, only: o.only }
}
export const lessonId = (p: Plan) => nodeId(p.u.id, p.c)

/* ---------- saisie tolérante ---------- */
const nrm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '').replace(/ou|oo/g, 'u').replace(/tch/g, 'ch').replace(/dj/g, 'j').replace(/x/g, 'kh').replace(/v/g, 'w').replace(/ee/g, 'i').replace(/(.)\1+/g, '$1').replace(/o/g, 'u').replace(/i|y/g, 'e')
const lev = (a: string, b: string) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q } return p[b.length] }
export const typed = (a: string, w: string, fa: string) => { const x = a.replace(/[\s\u200c؟،!.?]/g, ''); if (/[\u0600-\u06ff]/.test(x)) return x === fa.replace(/[\s\u200c؟،!.?…]/g, ''); const p = nrm(a), q = nrm(w); return lev(p, q) <= (q.length < 5 ? 0 : q.length < 10 ? 1 : 2) || (q.length < 5 && q.length > 2 && lev(p, q) <= 1 && p[0] === q[0]) }

/* ---------- « à la française » : aide de lecture pour un francophone ---------- */
export function phon(tr: string) {
  const V: Record<string, string> = { aa: 'â', a: 'a', e: 'é', i: 'i', o: 'o', u: 'ou', ai: 'aï', aai: 'âï', ay: 'aï', aw: 'ao', au: 'ao', oy: 'oï' }, C: Record<string, string> = { kh: 'kh', gh: 'gh', sh: 'ch', ch: 'tch', zh: 'j', j: 'dj' }
  return tr.split(/(\s+|-|…|\?|!|,)/).map(w => {
    if (!/[a-z]/i.test(w)) return w === '-' ? '-' : w
    const t = w.toLowerCase().match(/aai|aa|ai|au|a|e|i|o|u|kh|gh|sh|ch|zh|[a-z']/g) ?? [], isV = (x: string) => x in V, sy: string[][] = [[]]
    t.forEach((x, i) => { const v = isV(x), nx = t[i + 1]; if (!v && nx && isV(nx) && sy[sy.length - 1].some(isV)) sy.push([]); else if (v && sy[sy.length - 1].some(isV)) sy.push([]); sy[sy.length - 1].push(x) })
    return sy.map((q, i) => q.map((x, j) => { if (isV(x)) return x === 'e' && j < q.length - 1 && q.length > 2 ? 'è' : V[x]; const last = j === q.length - 1, pv = j > 0 && isV(q[j - 1]); if ((x === 'n' || x === 'm') && pv) return last && i === sy.length - 1 ? x + x + 'e' : last ? x + x : x + x; if (x === 'g' && isV(q[j + 1] ?? '') && /^[eiy]/.test(q[j + 1] ?? '')) return 'gu'; if (x === 's' && j === 0 && i > 0) return 'ss'; return C[x] ?? x }).join('')).join('·')
  }).join('').replace(/\s+/g, ' ').trim()
}
