import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { create } from 'zustand'
import { ITEM, T, Tf, get, useS, type Item } from './lib/store'
import type { Plan } from './lib/session'
import * as A from './lib/audio'

/* ---------- navigation ---------- */
export type Over = { k: 'run'; plan: Plan } | { k: 'conv'; id: string } | { k: 'hands' | 'studio' | 'abc' | 'set' | 'inst' | 'listen' }
type Ui = { tab: 'tapis' | 'parler' | 'mots' | 'elle'; over: Over | null; toast: string; upd: (() => void) | null }
export const useUi = create<Ui>(() => ({ tab: 'tapis', over: null, toast: '', upd: null }))
let tt = 0
export const toast = (s: string) => { useUi.setState({ toast: s }); clearTimeout(tt); tt = window.setTimeout(() => useUi.setState({ toast: '' }), 3200) }
export const openO = (over: Over) => { A.stop(); useUi.setState({ over }); history.pushState({ o: 1 }, '') }
export const closeO = () => { if (history.state?.o) history.back(); else useUi.setState({ over: null }) }
addEventListener('popstate', () => { A.stop(); useUi.setState({ over: null }) })

/* ---------- icônes ---------- */
const P: Record<string, ReactNode> = {
  play: <path d="M8 5.2v13.6c0 .9 1 1.4 1.7.9l9.4-6.8c.6-.4.6-1.4 0-1.8L9.7 4.3C9 3.8 8 4.3 8 5.2Z" fill="currentColor" stroke="none" />,
  son: <><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5H4Z" fill="currentColor" /><path d="M15.3 9a4.2 4.2 0 0 1 0 6M17.9 6.4a7.9 7.9 0 0 1 0 11.2" /></>,
  lent: <><path d="M4 15.5c0-4.2 3-7 7-7s7 2.8 7 7H4Z" fill="currentColor" /><path d="M18 13.5c1.8 0 3-1 3-2.6 0-1.2-.9-1.9-1.8-1.9s-1.8.9-1.6 2.6M6.5 15.5v2.2M15.5 15.5v2.2" /></>,
  mic: <><rect x="8.6" y="3" width="6.8" height="11.4" rx="3.4" fill="currentColor" /><path d="M5.4 11.6a6.6 6.6 0 0 0 13.2 0M12 18.2V21M9 21h6" /></>,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2.4" fill="currentColor" stroke="none" />,
  pause: <path d="M8.2 5.5v13M15.8 5.5v13" strokeWidth="4" />,
  x: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />, ok: <path d="m5 12.6 4.6 4.6L19.4 7" strokeWidth="2.8" />, back: <path d="M14.5 5 8 12l6.5 7" />, go: <path d="m9.5 5 6.5 7-6.5 7" />,
  set: <><circle cx="12" cy="12" r="3.1" /><path d="M12 3.4v2.3M12 18.3v2.3M3.4 12h2.3M18.3 12h2.3M5.9 5.9l1.6 1.6M16.5 16.5l1.6 1.6M18.1 5.9l-1.6 1.6M7.5 16.5l-1.6 1.6" /></>,
  loupe: <><circle cx="10.8" cy="10.8" r="5.8" /><path d="m15.4 15.4 4.4 4.4" /></>, coeur: <path d="M12 20C6.4 16 3.6 12.7 3.6 9.2 3.6 6.5 5.6 4.7 7.9 4.700c1.7 0 3.2.9 4.1 2.5.9-1.6 2.4-2.5 4.1-2.5 2.3 0 4.3 1.8 4.3 4.5 0 3.5-2.8 6.8-8.4 10.800Z" />,
  part: <path d="M12 14.500V3.800M8.2 7.3 12 3.500l3.8 3.800M7.5 10.500H6A1.5 1.5 0 0 0 4.5 12v7A1.5 1.5 0 0 0 6 20.500h12a1.5 1.5 0 0 0 1.5-1.500v-7a1.5 1.5 0 0 0-1.5-1.500h-1.5" />, plus: <path d="M12 5v14M5 12h14" />, cad: <><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.4" fill="currentColor" /><path d="M8.3 10.500V8a3.7 3.7 0 0 1 7.4 0v2.5" /></>,
  re: <path d="M5 12a7 7 0 1 0 2.2-5.100M5 4.500v3.800h3.8" />, tapis: <><path d="M6 5.500h12v13H6zM12 8.300l3.2 3.700L12 15.7 8.8 12z" /><path d="M7.5 3v2.500M10.5 3v2.500M13.5 3v2.500M16.5 3v2.500M7.5 18.500V21M10.5 18.500V21M13.5 18.500V21M16.5 18.500V21" /></>,
  bulle: <path d="M4.5 6.500A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.500v7A2.5 2.5 0 0 1 17 16h-5l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.500zM8.5 8.500h7M8.5 11.700h4.5" />, mots: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>, casque: <><path d="M4.5 14.500V12a7.5 7.5 0 0 1 15 0v2.5" /><rect x="3.7" y="13.3" width="4" height="6.7" rx="1.8" fill="currentColor" /><rect x="16.3" y="13.3" width="4" height="6.7" rx="1.8" fill="currentColor" /></>, hp: <path d="m5 11 7-6.5 7 6.500M7 9.500V19h10V9.5" />, efface: <><path d="M9 5.500h9.5A1.5 1.5 0 0 1 20 7v10a1.5 1.5 0 0 1-1.5 1.500H9L3.5 12z" /><path d="m11 9.500 5 5M16 9.500l-5 5" /></>, lune: <path d="M19.5 14.200A8 8 0 0 1 9.8 4.500a8 8 0 1 0 9.7 9.700Z" />,
}
export const I = ({ n, s = 24, w = 2 }: { n: string; s?: number; w?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{P[n]}</svg>

/* ---------- points de feston, dessinés en 9 morceaux ---------- */
export function stitches() {
  const mk = (c: string, sh: string) => {
    const L = 132, one = (x1: number, y1: number, x2: number, y2: number) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${sh}" stroke-width="4.6" transform="translate(.6 1.8)"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="3.7"/>`
    let s = ''
    for (const t of [11, 33]) { const p = 44 + t; s += one(p, 3, p, 14) + one(p, L - 3, p, L - 14) + one(3, p, 14, p) + one(L - 3, p, L - 14, p) }
    for (const [cx, cy, a0] of [[44, 44, 180], [L - 44, 44, 270], [L - 44, L - 44, 0], [44, L - 44, 90]]) for (const d of [14, 45, 76]) { const a = (a0 + d) * Math.PI / 180, r = 41, q = 30; s += one(+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1), +(cx + q * Math.cos(a)).toFixed(1), +(cy + q * Math.sin(a)).toFixed(1)) }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 132 132" fill="none" stroke-linecap="round">${s}</svg>`)}")`
  }
  const r = document.documentElement.style, k = 'rgba(50,20,10,.32)'
  r.setProperty('--st-red', mk('#a8283a', k)); r.setProperty('--st-saf', mk('#eebb5c', k)); r.setProperty('--st-ivo', mk('#f6e8cf', k)); r.setProperty('--st-noy', mk('#5d3a28', k))
}

/* ---------- briques ---------- */
type BP = ButtonHTMLAttributes<HTMLButtonElement> & { v?: string }
export const B = ({ v = '', className = '', onClick, ...p }: BP) => <button className={`b ${v} ${className}`} onClick={e => { A.sfx('tap'); onClick?.(e) }} {...p} />
const BLANK = [4, 7, 1, 6, 9, 10, 2, 8, 12, 4]
export function Patch({ pic, num, s, t, off, style }: { pic?: string; num?: string; s?: number; t?: boolean; off?: boolean; style?: CSSProperties }) {
  const src = pic === 'c-elle' ? 'ux-2' : pic === 'x-1' ? 'ux-1' : pic, n = num ? '۰۱۲۳۴۵۶۷۸۹'.indexOf(num[0]) : 0
  const f = src ?? `ub-${BLANK[(num?.length ?? 0) > 1 ? 9 : n - 1] ?? 5}`, lat = num ? [...num].map(c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).join('') : ''
  return <span className={`pt ${off ? 'off' : ''}`} style={{ width: s, ...style }}><img src={`./p/${t ? 't/' : ''}${f}.webp`} alt="" loading={t ? 'lazy' : 'eager'} decoding="async" />{num && <span className="nb hj" style={{ fontSize: (s ?? 120) * 0.62 }}>{lat}</span>}</span>
}
export const PatchOf = ({ k, s, t }: { k: string; s?: number; t?: boolean }) => { const x = ITEM[k]; return <Patch pic={x?.pic ?? (x?.num ? undefined : picOfSent(k))} num={x?.num} s={s} t={t} /> }
/* Une phrase emprunte l'image de son mot le plus parlant. */
export const picOfSent = (k: string) => { const x = ITEM[k]; if (!x) return 'ux-10'; if (x.pic) return x.pic; let best: Item | null = null; for (const q in ITEM) { const w = ITEM[q]; if (w.w && w.pic && w.fr.length > 2 && x.tr.includes(w.tr.replace(/[?!…]/g, '').trim()) && (!best || w.tr.length > best.tr.length)) best = w } return best?.pic ?? 'ux-10' }
/* Le dari, selon l'écriture choisie. */
export function Dari({ x, small, hide }: { x: { fa: string; tr: string }; small?: boolean; hide?: boolean }) {
  const sc = useS(s => s.script), tr = T(x.tr), fa = Tf(x.fa), long = tr.length > 17
  const L = <div className={`tr ${long ? 'long' : ''}`} style={small ? { fontSize: 21 } : undefined}>{tr}</div>
  if (sc === 'latin') return <div className="col ctr" style={{ alignItems: 'center' }}>{L}{!small && <div className="fa fa2" lang="fa-AF">{fa}</div>}</div>
  return <div className="col ctr" style={{ alignItems: 'center' }}><div className="tr fa" lang="fa-AF" style={small ? { fontSize: 25 } : undefined}>{fa}</div>{!(hide && sc === 'fa') && <div className={sc === 'both' ? 'fr' : 'sub'} style={{ marginTop: 2 }}>{tr}</div>}</div>
}
export function Say({ k, who, s = 64, pale, auto }: { k: string; who?: A.Who; s?: number; pale?: boolean; auto?: boolean }) {
  const [on, go] = useState(false), f = async (r = 1) => { go(true); await A.play(k, who, r); go(false) }
  useEffect(() => { if (auto) { const t = setTimeout(() => f(), 260); return () => clearTimeout(t) } }, [k])   // eslint-disable-line
  return <button className={`rd ${pale ? 'pale' : ''}`} style={{ width: s, height: s }} aria-label="Écouter" onClick={() => f()}><I n="son" s={s * 0.46} w={on ? 2.8 : 2} /></button>
}
export const Slow = ({ k, who }: { k: string; who?: A.Who }) => <button className="rd pale s" aria-label="Écouter lentement" onClick={() => A.play(k, who, 0.68)}><I n="lent" s={26} /></button>
export function Sheet({ close, children, label }: { close: () => void; children: ReactNode; label: string }) {
  const y = useRef(0), el = useRef<HTMLDivElement>(null)
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', f); return () => { removeEventListener('keydown', f); A.stop() } }, [])  // eslint-disable-line
  return <><div className="dim0" onClick={close} /><div className="sheet" ref={el} role="dialog" aria-label={label}><div style={{ padding: '2px 0 6px', touchAction: 'none' }} onPointerDown={e => { y.current = e.clientY; (e.target as Element).setPointerCapture(e.pointerId) }} onPointerMove={e => { if (y.current && el.current) el.current.style.transform = `translateY(${Math.max(0, e.clientY - y.current)}px)` }} onPointerUp={e => { const d = e.clientY - y.current; y.current = 0; if (d > 90) close(); else if (el.current) el.current.style.transform = '' }}><div className="grip" /></div><div className="in">{children}</div></div></>
}
export const Tgl = ({ on, set, label, sub }: { on: boolean; set: (v: boolean) => void; label: string; sub?: string }) => <button className="li" style={{ minHeight: 60 }} role="switch" aria-checked={on} onClick={() => { set(!on); A.sfx('tap') }}><span className="grow"><span className="b6">{label}</span>{sub && <span className="sub sm" style={{ display: 'block' }}>{sub}</span>}</span><span className={`sw ${on ? 'on' : ''}`} /></button>
export const Seg = <V extends string>({ v, set, o }: { v: V; set: (v: V) => void; o: [V, string][] }) => <div className="seg" role="radiogroup">{o.map(([k, l]) => <button key={k} role="radio" aria-checked={k === v} className={k === v ? 'on' : ''} onClick={() => { set(k); A.sfx('tap') }}>{l}</button>)}</div>
export const Head = ({ t, right }: { t: string; right?: ReactNode }) => <div className="bar" style={{ paddingBottom: 10 }}><button className="ib" aria-label="Retour" onClick={closeO}><I n="back" /></button><h2 className="hj grow">{t}</h2>{right}</div>

/* ---------- micro ---------- */
export function useMic() {
  const [st, setSt] = useState<'idle' | 'wait' | 'live' | 'work'>('idle'), ref = useRef<HTMLButtonElement>(null), ab = useRef<AbortController | null>(null), alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false; ab.current?.abort('annule') } }, [])
  const go = async (o: { max?: number; hush?: number } = {}): Promise<A.Rec | null | 'refus'> => {
    if (st === 'live') { ab.current?.abort('fini'); return null }
    if (st !== 'idle') return null
    if (!A.micOk()) return 'refus'
    const c = ab.current = new AbortController(); setSt('wait')
    try { const r = await A.record({ ...o, signal: c.signal, live: () => alive.current && setSt('live'), level: v => ref.current?.style.setProperty('--v', v.toFixed(2)) }); if (alive.current) setSt('idle'); return r } catch { if (alive.current) setSt('idle'); return 'refus' }
  }
  return { st, ref, go, cancel: () => ab.current?.abort('annule') }
}
export const Mic = ({ m, onClick, s }: { m: ReturnType<typeof useMic>; onClick: () => void; s?: number }) => <button ref={m.ref} className={`rd mic ${m.st === 'live' ? 'live' : ''}`} style={s ? { width: s, height: s } : undefined} aria-label={m.st === 'live' ? 'Arrêter' : 'Parler'} onClick={onClick}>{m.st === 'live' && <span className="halo" />}<I n={m.st === 'live' ? 'stop' : 'mic'} s={s ? s * 0.42 : 48} /></button>
export const Wave = ({ b, l, c, onPlay }: { b: AudioBuffer | null; l: string; c: string; onPlay: () => void }) => <button className="wv felt none" style={{ ['--w' as string]: c }} onClick={onPlay}><span className="rd s" style={{ ['--c' as string]: c === 'var(--w2)' ? '#25346e' : '#a11d2c', width: 44, height: 44 }}><I n="play" s={21} /></span><span className="b6 sm" style={{ width: 62 }}>{l}</span><span className="bars">{b && A.wave(b).map((v, i) => <i key={i} style={{ height: `${8 + v * 92}%` }} />)}</span></button>
export const me = () => get().me
