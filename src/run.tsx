import { useEffect, useMemo, useRef, useState } from 'react'
import type { Grade } from 'ts-fsrs'
import { ITEM, T, Tf, UNITS, WORD, bandOf, cellOf, day, get, known, mark, node, review, set, useS } from './lib/store'
import { lessonId, phon, plan as mkPlan, typed, type Plan, type Step } from './lib/session'
import * as A from './lib/audio'
import { putSnd } from './lib/db'
import { B, Dari, I, Mic, Patch, PatchOf, Say, Slow, Wave, closeO, picOfSent, toast, useMic, useUi } from './ui'
import { BORD, CELL, COLS, drawBand, type Band } from './rug'

type Done = (g: 0 | Grade, again?: boolean) => void
const pool = (u: number) => [...UNITS[u - 1].words.map(w => 'w_' + w.id), ...(u > 1 ? UNITS[u - 2].words : UNITS[1].words).map(w => 'w_' + w.id)]

export function Run({ plan }: { plan: Plan }) {
  const [q, setQ] = useState(plan.steps), [i, setI] = useState(0), [fin, setFin] = useState<FinP | null>(null), res = useRef<Record<string, Grade>>({}), fail = useRef(new Set<string>()), again = useRef<Record<string, number>>({}), saved = useRef(false)
  const st = q[i], mute = useS(s => s.mute)
  useEffect(() => { A.warm(plan.u.id) }, [])  // eslint-disable-line
  const save = () => {
    if (saved.current) return null; saved.current = true
    const r = res.current, n = Object.keys(r).length; if (!n) return null
    const from = cellOf(plan.u, plan.c), born = Object.keys(r).filter(w => !get().cards[w]).length
    review(r); mark(n + born)
    if (plan.u.lessons[plan.c].every(w => get().cards[w]) && !plan.only) node(lessonId(plan))
    return { from, n, born, words: Object.keys(r) }
  }
  const next: Done = (g, ag) => {
    A.stop(); const s = q[i], w = 'w' in s ? s.w : undefined
    if (w && g) { if (g === 1) fail.current.add(w); res.current[w] = (g > 2 && fail.current.has(w) ? 2 : g) as Grade }
    let L = q
    if (ag) { const id = s.t + ('k' in s ? s.k : ''); again.current[id] = (again.current[id] || 0) + 1; if (again.current[id] < 3) { L = [...q]; L.splice(Math.min(L.length, i + 4), 0, s); const e = L.findIndex(x => x.t === 'soir'); if (e >= 0 && e < L.length - 1) L.push(...L.splice(e, 1)); setQ(L) } }
    if (i + 1 >= L.length) { const r = save(); if (r) setFin({ plan, ...r }); else closeO() } else setI(i + 1)
  }
  const bye = useRef(save); bye.current = save; useEffect(() => () => { bye.current() }, [])   // un retour par balayage garde aussi la séance
  const quit = () => { const r = save(); closeO(); if (r) toast(r.born ? `C'est gardé : ${r.born} nouveau${r.born > 1 ? 'x' : ''} mot${r.born > 1 ? 's' : ''}` : `C'est gardé : ${r.n} mot${r.n > 1 ? 's' : ''} ravivé${r.n > 1 ? 's' : ''}`) }
  if (fin) return <Fin {...fin} />
  if (!st) return <div className="over wool"><div className="stage" style={{ justifyContent: 'center', gap: 16 }}><Patch pic="ux-10" s={150} /><p className="fr">Rien à raviver pour l'instant.</p></div><div className="foot"><B onClick={closeO}>Revenir au tapis</B></div></div>
  return <div className="over wool" style={{ ['--k' as string]: plan.u.felt === '#e9dcc2' ? '#c98a16' : plan.u.felt }}>
    <div className="bar"><button className="ib" aria-label="Arrêter la séance" onClick={quit}><I n="x" /></button>
      <div className="prog" role="progressbar" aria-valuenow={i} aria-valuemax={q.length}>{q.map((_, j) => <i key={j} className={j < i ? 'on' : j === i ? 'at' : ''} />)}</div>
      <button className="ib" aria-pressed={mute} aria-label={mute ? 'Réactiver le micro' : 'Je ne peux pas parler'} onClick={() => { set({ mute: !mute }); toast(mute ? 'Micro réactivé' : 'Sans micro : réponds dans ta tête') }}><span style={{ position: 'relative', display: 'grid', opacity: mute ? 0.45 : 1 }}><I n="mic" />{mute && <span style={{ position: 'absolute', left: 1, right: 1, top: 11, height: 2.5, background: 'var(--no)', rotate: '-42deg', borderRadius: 2 }} />}</span></button></div>
    <StepView key={i} st={st} next={next} u={plan.u.id} />
  </div>
}
function StepView(p: { st: Step; next: Done; u: number }) {
  switch (p.st.t) { case 'new': return <New {...p} st={p.st} />; case 'hear': return <Hear {...p} st={p.st} />; case 'say': return <SayIt {...p} st={p.st} />; case 'tiles': return <Tiles {...p} st={p.st} />; case 'pairs': return <Pairs {...p} st={p.st} />; case 'type': return <Type {...p} st={p.st} />; default: return <Soir {...p} st={p.st} /> }
}
type SP<K extends Step['t']> = { st: Extract<Step, { t: K }>; next: Done; u: number }

export function Notes({ k }: { k: string }) {
  const x = ITEM[k], sc = useS(s => s.script), bits = [x.lit && <><b>Mot à mot :</b> {T(x.lit)}. </>, x.note && T(x.note)].filter(Boolean)
  return <>{sc !== 'fa' && <div className="sub sm" style={{ textAlign: 'center' }}>Se lit <b className="b6" style={{ color: 'var(--ink)' }}>{phon(T(x.tr))}</b></div>}{bits.length > 0 && <div className="note">{x.lit && <><b>Mot à mot :</b> {T(x.lit)}. </>}{x.note && T(x.note)}</div>}</>
}
function New({ st, next }: SP<'new'>) {
  const x = ITEM[st.k], m = useMic(), [mine, setMine] = useState<AudioBuffer | null>(null), mute = useS(s => s.mute)
  const talk = async () => { const r = await m.go(); if (r === 'refus') { set({ mute: true }); toast('Micro indisponible, on continue sans') } else if (r) { setMine(r.buf); if (await A.playBuf(r.buf)) await A.play(st.k) } }
  return <><div className="stage" style={{ gap: 13 }}><div className="ask">Nouveau mot</div><PatchOf k={st.k} s={Math.min(176, innerHeight * 0.21)} /><Dari x={x} /><div className="fr">{T(x.fr)}</div><Notes k={st.k} />
    <div className="row" style={{ marginTop: 'auto', paddingTop: 10, gap: 18 }}><Slow k={st.k} /><Say k={st.k} auto s={76} />{!mute && <Mic m={m} onClick={talk} s={50} />}</div>
    <div className="xs sub ctr" style={{ minHeight: 18 }}>{m.st === 'live' ? 'Répète, je t\'écoute' : mine ? 'Toi, puis le modèle' : mute ? 'Écoute et répète tout bas' : 'Écoute, puis répète au micro'}</div></div>
    <div className="foot"><B onClick={() => next(0)}>Continuer</B></div></>
}
const Fb = ({ good, children, go }: { good?: boolean; children: React.ReactNode; go: () => void }) => <div className={`fb ${good ? 'good' : ''}`}><div>{children}</div><B v={good ? 'ok' : 'no'} onClick={go}>Continuer</B></div>
function Hear({ st, next }: SP<'hear'>) {
  const [pick, setPick] = useState<string | null>(null), x = ITEM[st.k], ok = pick === st.k, word = !!st.w, t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  const tap = (k: string) => { if (pick) return; setPick(k); A.stop(); if (k === st.k) { A.sfx('ok'); t.current = window.setTimeout(() => next(3), 1050) } else { A.sfx('no'); setTimeout(() => A.play(st.k), 450) } }
  const cl = (k: string) => (pick ? (k === st.k ? 'good' : k === pick ? 'bad' : 'dim') : '')
  return <><div className="stage" style={{ gap: 12 }}><div className="ask">Qu'est-ce que tu entends ?</div><div className="row" style={{ gap: 16, minHeight: 78 }}>{pick ? <Dari x={x} small /> : <><Say k={st.k} auto s={76} /><Slow k={st.k} /></>}</div>
    {word ? <div className="opts">{st.opts.map(k => <button key={k} className={`op ${cl(k)}`} onClick={() => tap(k)}><PatchOf k={k} /><span>{T(ITEM[k].fr)}</span></button>)}</div>
      : <div className="col g8" style={{ width: '100%', margin: 'auto', gap: 12 }}>{st.opts.map(k => <button key={k} className={`opt felt none ${cl(k)}`} onClick={() => tap(k)}>{T(ITEM[k].fr)}</button>)}</div>}</div>
    {pick && !ok && <Fb go={() => next(1, true)}><b className="b6">{T(x.tr)}</b> veut dire « {T(x.fr)} ».</Fb>}</>
}
const HINT: Record<A.Hint, [string, string]> = { 0: ['Je t\'ai mal entendu.', 'var(--ink2)'], 1: ['Pas encore net. Réécoute les deux.', 'var(--no)'], 2: ['On te comprend.', 'var(--ok)'], 3: ['Très proche du modèle.', 'var(--ok)'] }
function SayIt({ st, next, u }: SP<'say'>) {
  const x = ITEM[st.k], m = useMic(), mute = useS(s => s.mute), [rec, setRec] = useState<A.Rec | null>(null), [show, setShow] = useState(false), [peek, setPeek] = useState(false), [hint, setHint] = useState<A.Hint | null>(null), vid = useRef('m:' + st.k), [mod, setMod] = useState<AudioBuffer | null>(null)
  const model = async () => { vid.current = A.voiceOf(st.k); const b = vid.current.startsWith('her:') ? await A.herBuf(st.k) : await A.clip(vid.current); setMod(b); return b }
  const reveal = async () => { setShow(true); try { await A.playBuf(await model()) } catch { /* hors ligne */ } }
  const talk = async () => {
    const r = await m.go({ hush: ITEM[st.k].tr.split(' ').length > 3 ? 1150 : 850 })
    if (r === 'refus') { set({ mute: true }); toast('Micro indisponible, on continue sans'); return }
    if (!r) { if (m.st === 'idle') toast('Je n\'ai rien entendu. Réessaie plus près du micro.'); return }
    setRec(r); setShow(true); A.compare(r.buf, st.k, pool(Math.max(1, u))).then(setHint); putSnd('moi', st.k, r.blob).catch(() => {})
    try { const b = await model(); if (await A.playBuf(r.buf)) await A.playBuf(b) } catch { /* hors ligne */ }
  }
  const sug = hint === null ? 0 : hint === 3 ? 3 : hint === 2 ? (peek ? 2 : 3) : hint === 1 ? 2 : 0
  const rate = (g: Grade) => { A.sfx(g === 1 ? 'tap' : 'ok'); next(peek && g > 2 ? 2 : g, g === 1) }
  if (!show) return <><div className="stage" style={{ gap: 14 }}><div className="ask">{mute ? 'Dis-le dans ta tête' : 'Dis-le en dari'}</div><PatchOf k={st.k} s={Math.min(158, innerHeight * 0.19)} /><div className="tr" style={{ fontSize: 28 }}>{T(x.fr)}</div>{peek && <div className="note ctr"><b>{T(x.tr)}</b></div>}
    <div className="col" style={{ margin: 'auto 0', alignItems: 'center', gap: 20, paddingTop: 10 }}>{mute ? <B v="ind" onClick={reveal} style={{ minWidth: 230 }}>Vérifier</B> : <><Mic m={m} onClick={talk} /><div className="sub sm" style={{ minHeight: 21 }}>{m.st === 'live' ? 'Je t\'écoute…' : m.st === 'wait' ? 'Un instant…' : 'Touche et parle'}</div></>}</div></div>
    <div className="foot" style={{ flexDirection: 'row', justifyContent: 'center' }}><button className="lk" onClick={() => { if (peek) reveal(); else { setPeek(true); A.play(st.k) } }}>{peek ? 'Passer sans parler' : 'Un indice'}</button></div></>
  return <><div className="stage" style={{ gap: 14 }}><PatchOf k={st.k} s={112} /><Dari x={x} /><div className="fr sub" style={{ fontSize: 17 }}>{T(x.fr)}</div>
    <div className="col" style={{ width: '100%', gap: 9, marginTop: 'auto' }}>{rec && <Wave b={rec.buf} l="Toi" c="var(--w1)" onPlay={() => A.playBuf(rec.buf)} />}<Wave b={mod} l="Modèle" c="var(--w2)" onPlay={() => mod && A.playBuf(mod)} /></div>
    <div className="ctr" style={{ minHeight: 44 }}>{hint !== null ? <><div className="b6" style={{ color: HINT[hint][1] }}>{HINT[hint][0]}</div><div className="xs sub" style={{ textWrap: 'balance' }}>Estimation faite sur ton téléphone. C'est ton oreille qui décide.</div></> : <div className="sub">{rec ? 'Compare les deux.' : 'Tu l\'avais ?'}</div>}</div></div>
    <div className="foot"><div className="rate"><B v="two" onClick={() => rate(1)}>À refaire</B><B v="two" className={sug === 2 ? 'sug' : ''} onClick={() => rate(2)}>Presque</B><B v="ok" className={sug === 3 ? 'sug' : ''} onClick={() => rate(3)}>C'est ça</B></div></div></>
}
const clean = (s: string) => s.replace(/[?!,؟،.]/g, '').toLowerCase().trim()
function Tiles({ st, next, u }: SP<'tiles'>) {
  const x = ITEM[st.k], fa = useS(s => s.script) === 'fa', src = (y: { tr: string; fa: string }) => (fa ? Tf(y.fa) : T(y.tr)).split(/\s+/).map(clean).filter(Boolean), good = useMemo(() => src(x), [])  // eslint-disable-line
  const bag = useMemo(() => { const extra = UNITS[u - 1].sents.flatMap(s => src(s)).filter(w => !good.includes(w)), e = [...new Set(extra)].sort(() => Math.random() - 0.5).slice(0, good.length > 4 ? 1 : 2); const b = [...good, ...e].map((w, id) => ({ w, id })); return b.sort(() => Math.random() - 0.5) }, [])  // eslint-disable-line
  const [on, setOn] = useState<number[]>([]), [r, setR] = useState<null | boolean>(null), t = useRef(0), w = (id: number) => bag.find(b => b.id === id)!.w
  useEffect(() => () => clearTimeout(t.current), [])
  const add = (id: number) => { if (r !== null || on.includes(id)) return; A.sfx('tap'); const n = [...on, id]; setOn(n); if (n.length === good.length) { const ok = n.map(w).join(' ') === good.join(' '); setR(ok); A.sfx(ok ? 'ok' : 'no'); setTimeout(() => A.play(st.k), 420); if (ok) t.current = window.setTimeout(() => next(0), 420 + A.ms('m:' + st.k) + 700) } }
  return <><div className="stage" style={{ gap: 18 }}><div className="ask">Remets la phrase dans l'ordre</div><PatchOf k={st.k} s={108} /><div className="fr" style={{ fontSize: 22 }}>{T(x.fr)}</div>
    <div className="slots" dir={fa ? 'rtl' : undefined} style={{ marginTop: 'auto' }}>{on.map(id => <button key={id} className="tile" style={r === true ? { background: 'color-mix(in srgb,var(--ok),var(--felt) 60%)' } : r === false ? { background: 'color-mix(in srgb,var(--no),var(--felt) 65%)' } : undefined} onClick={() => r === null && setOn(on.filter(o => o !== id))}>{w(id)}</button>)}</div>
    <div className="row wrap" dir={fa ? 'rtl' : undefined} style={{ justifyContent: 'center', gap: 10, marginBottom: 'auto' }}>{bag.map(b => <button key={b.id} className={`tile ${on.includes(b.id) ? 'off' : ''}`} onClick={() => add(b.id)}>{b.w}</button>)}</div></div>
    {r === false && <Fb go={() => next(0, true)}>L'ordre était : <b className="b6">{T(x.tr)}</b>. En dari, le verbe ferme la phrase.</Fb>}</>
}
function Pairs({ st, next }: SP<'pairs'>) {
  const L = useMemo(() => [...st.ws].sort(() => Math.random() - 0.5), []), R = useMemo(() => [...st.ws].sort(() => Math.random() - 0.5), []), [a, setA] = useState<string | null>(null), [b, setB] = useState<string | null>(null), [hit, setHit] = useState<string[]>([]), [bad, setBad] = useState(false), sc = useS(s => s.script)  // eslint-disable-line
  const go = (x: string | null, y: string | null) => { if (!x || !y) return; if (x === y) { const n = [...hit, x]; setHit(n); setA(null); setB(null); A.sfx('pair'); if (n.length === st.ws.length) { A.sfx('ok'); setTimeout(() => next(0), 700) } } else { setBad(true); A.sfx('no'); setTimeout(() => { setBad(false); setA(null); setB(null) }, 480) } }
  const cl = (w: string, s: string | null) => `${hit.includes(w) ? 'hit' : ''} ${s === w ? (bad ? 'bad' : 'sel') : ''}`
  return <div className="stage" style={{ gap: 18 }}><div className="ask">Relie les paires</div><div className="pair" style={{ margin: 'auto 0' }}>{L.flatMap((l, i) => { const r = R[i]; return [<button key={'l' + l} className={cl(l, a)} onClick={() => { if (bad) return; setA(l); A.play('w_' + l); go(l, b) }}>{sc === 'fa' ? <span className="fa" style={{ fontSize: 22 }}>{Tf(WORD[l].fa)}</span> : T(WORD[l].tr)}</button>, <button key={'r' + r} className={cl(r, b)} style={{ fontWeight: 500 }} onClick={() => { if (bad) return; setB(r); go(a, r) }}>{T(WORD[r].fr)}</button>] })}</div></div>
}
function Type({ st, next }: SP<'type'>) {
  const x = ITEM[st.k], [v, setV] = useState(''), [r, setR] = useState<null | boolean>(null), t = useRef(0)
  useEffect(() => () => clearTimeout(t.current), [])
  const check = () => { if (!v.trim() || r !== null) return; const ok = typed(v, T(x.tr), Tf(x.fa)); setR(ok); A.sfx(ok ? 'ok' : 'no'); setTimeout(() => A.play(st.k), 380); if (ok) t.current = window.setTimeout(() => next(3), 1700) }
  return <><div className="stage" style={{ gap: 15 }}><div className="ask">Écris-le comme tu l'entends</div><PatchOf k={st.k} s={118} /><div className="fr" style={{ fontSize: 23 }}>{T(x.fr)}</div><form style={{ width: '100%' }} onSubmit={e => { e.preventDefault(); check() }}><input className="tx" autoFocus value={v} readOnly={r !== null} onChange={e => setV(e.target.value)} placeholder="En lettres latines" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" aria-label="Ta réponse" /></form>{r === true && <Dari x={x} small />}<div className="sub sm ctr">L'orthographe exacte n'a pas d'importance.</div></div>
    {r === false ? <Fb go={() => next(1, true)}>C'était <b className="b6">{T(x.tr)}</b> <span className="fa">{Tf(x.fa)}</span></Fb> : r === null && <div className="foot"><B disabled={!v.trim()} onClick={check}>Vérifier</B><button className="lk" style={{ alignSelf: 'center' }} onClick={() => { setR(false); A.play(st.k) }}>Je ne sais plus</button></div>}</>
}
function Soir({ st, next }: SP<'soir'>) {
  const x = ITEM[st.k], p = useS(s => s.p)
  return <><div className="stage" style={{ gap: 15, padding: '8px 18px 12px' }}><div className="scn" style={{ aspectRatio: 1.5 }}><img src="./s/soir.webp" alt="" /><div className="in"><div className="hj" style={{ fontSize: 31 }}>La phrase du soir</div><div className="sm" style={{ opacity: 0.92 }}>Une vraie phrase, pour {p}, aujourd'hui.</div></div></div>
    <div className="col g8" style={{ margin: 'auto 0', alignItems: 'center', gap: 12 }}><Dari x={x} /><div className="fr">{T(x.fr)}</div><div className="row" style={{ gap: 16 }}><Slow k={st.k} /><Say k={st.k} auto /></div><div className="note ctr">À lui dire <b>{T(x.defi ?? 'ce soir')}</b>.</div></div></div>
    <div className="foot"><B onClick={() => { set({ soir: [...get().soir.filter(s => s.d !== day()), { k: st.k, d: day() }].slice(-200) }); next(0) }}>Je lui dirai</B></div></>
}

/* ---------- fin : le rang se tisse sous tes yeux ---------- */
const Z = 1.72
export function Weave({ band, cell, from, to, index }: { band: Band; cell: number; from: number; to: number; index: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, cw = cv.parentElement!.clientWidth, W = cw * Z, dpr = Math.min(3, devicePixelRatio || 2), still = matchMedia('(prefers-reduced-motion:reduce)').matches, T0 = performance.now() + 350, D = still ? 1 : 500 + 2300 * Math.max(0.25, to - from); let id = 0, row = -1
    const f = (now: number) => { const t = Math.max(0, Math.min(1, (now - T0) / D)), p = from + (to - from) * t, b = { ...band, cells: band.cells.map((c, i) => (i === cell ? { p, f: 1 } : c)) }; drawBand(cv, b, index, W, dpr, { woven: b.cells.some(c => c.p > 0), loom: '#2c1512', warp: '#e9dcc4' }); const r = Math.floor(p * 17); if (r !== row) { if (row >= 0) A.sfx('beat'); row = r } if (t < 1) id = requestAnimationFrame(f); else A.sfx('fin') }
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id)
  }, [])  // eslint-disable-line
  const mid = ((BORD + (cell + 0.5) * CELL) / COLS) * Z, off = Math.max(0, Math.min(Z - 1, mid - 0.5)) / Z * 100
  return <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', boxShadow: '0 12px 28px -8px rgba(0,0,0,.6)', width: '100%', background: '#2c1512', flex: 'none' }}><canvas ref={ref} style={{ display: 'block', transform: `translateX(-${off}%)` }} /><div className="hj" style={{ position: 'absolute', left: 0, right: 0, bottom: '1.6%', height: '15%', display: 'grid', placeItems: 'center', color: '#f4e5cb', fontSize: 31 }}>{T(UNITS[index].title)}</div></div>
}
type FinP = { plan: Plan; from: { p: number; f: number }; n: number; born: number; words: string[] }
const when = (t: number) => { const d = Math.round((new Date(day(t)).getTime() - new Date(day()).getTime()) / 864e5); return d <= 0 ? 'aujourd\'hui' : d === 1 ? 'demain' : d < 7 ? new Date(t).toLocaleDateString('fr-FR', { weekday: 'long' }) : `dans ${d} jours` }
function Fin({ plan, from, n, born, words }: FinP) {
  /* Une révision retisse la case du premier mot revu, une leçon la case en cours. */
  const w0 = WORD[words[0]], u = born ? plan.u : UNITS[w0.unit - 1], c = born ? plan.c : w0.lesson, to = cellOf(u, c), cards = get().cards, soon = Math.min(...words.map(w => cards[w]?.due ?? 9e15)), whole = to.p >= 1 && from.p < 1, unitDone = whole && [0, 1, 2].every(i => get().nodes[`u${u.id}l${i}`]) && !get().nodes[`u${u.id}c`], tot = known().length
  return <div className="over wool"><div className="stage" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 26px)', gap: 18 }}>
    <Weave band={bandOf(u)} cell={c} from={born ? from.p : 0} to={to.p} index={u.id - 1} />
    <h1 className="hj ctr" style={{ fontSize: 36, textWrap: 'balance' }}>{unitDone ? 'Bande terminée !' : whole ? `Leçon ${c + 1} tissée` : born ? 'Le motif avance' : 'Couleurs ravivées'}</h1>
    <p className="ctr" style={{ fontSize: 17.5, textWrap: 'balance' }}>{born > 0 && <><b className="b6">{born} nouveau{born > 1 ? 'x' : ''} mot{born > 1 ? 's' : ''}</b>{n > born ? `, ${n - born} ravivé${n - born > 1 ? 's' : ''}` : ''}. </>}{born === 0 && <><b className="b6">{n} mot{n > 1 ? 's' : ''}</b> remis au net. </>}<span className="sub">Tu connais {tot} mot{tot > 1 ? 's' : ''}.</span></p>
    <div className="row wrap" style={{ justifyContent: 'center', gap: 10 }}>{words.slice(0, 10).map(w => <button key={w} aria-label={T(WORD[w].tr)} onClick={() => A.play('w_' + w)}><PatchOf k={'w_' + w} s={54} t /></button>)}</div>
    <p className="sub sm ctr" style={{ marginTop: 'auto', textWrap: 'balance' }}>Prochain passage {when(soon)}. C'est là que la mémoire se fixe.</p></div>
    <div className="foot">{unitDone ? <><B onClick={() => useUi.setState({ over: { k: 'conv', id: u.conv.id } })}>Jouer la scène</B><button className="lk" style={{ alignSelf: 'center' }} onClick={closeO}>Plus tard</button></> : <><B onClick={closeO}>Terminer</B>{!plan.only && <button className="lk" style={{ alignSelf: 'center' }} onClick={() => { const p = mkPlan({ short: true }); useUi.setState({ over: null }); setTimeout(() => useUi.setState({ over: { k: 'run', plan: p } }), 30) }}>Encore deux mots</button>}</>}</div></div>
}
export { picOfSent }
