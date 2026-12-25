import { useEffect, useRef, useState } from 'react'
import { CAST, isLine, isTurn, type Conv as C, type Step } from './data/course'
import { T, Tf, UNITS, bandOf, get, mark, node, set, useS } from './lib/store'
import * as A from './lib/audio'
import { B, I, Mic, Patch, closeO, toast, useMic } from './ui'
import { Weave } from './run'
import { MsgOpen } from './tabs'

type Bub = { who: string; k: string; fa: string; tr: string; fr: string }
const Face = ({ w, s, off }: { w: string; s?: number; off?: boolean }) => <Patch pic={w === 'elle' ? 'ux-2' : CAST[w].pic} s={s} off={off} />
export function Conv({ id }: { id: string }) {
  const u = UNITS.find(x => x.conv.id === id)!, c: C = u.conv, [i, setI] = useState(-1), [log, setLog] = useState<Bub[]>([]), [miss, setMiss] = useState<number[]>([]), [ans, setAns] = useState<number | null>(null), [heard, setHeard] = useState<number | null>(null), [fr, setFr] = useState(true), [fin, setFin] = useState(false), slips = useRef(0), end = useRef<HTMLDivElement>(null), m = useMic(), mute = useS(s => s.mute), sc = useS(s => s.script), live = useRef(true)
  const st: Step | undefined = c.steps[i], other = c.cast.find(w => w !== 'me') ?? 'elle'
  useEffect(() => { A.warm(u.id); return () => { live.current = false } }, [])  // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [log, i, heard])
  const adv = () => { setMiss([]); setAns(null); setHeard(null); setI(n => n + 1) }
  useEffect(() => {
    if (i < 0) return; const s = c.steps[i]
    if (!s) { const first = !get().nodes[`u${u.id}c`]; node(`u${u.id}c`); mark(first ? 8 : 3); setFin(true); return }
    if (isLine(s)) { let ok = true; setLog(l => [...l, s]); A.play(s.k, s.who as A.Who).then(() => setTimeout(() => { if (ok && live.current) adv() }, 380)); return () => { ok = false } }
  }, [i])  // eslint-disable-line
  const reply = (n: number) => {
    const s = st!; if (!isTurn(s)) return
    if (n === s.ok) { A.sfx('pair'); setHeard(null); setLog(l => [...l, { who: 'me', ...s.opts[n] }]); setMiss([]); A.play(s.opts[n].k, 'me').then(() => live.current && adv()); setAns(n) }
    else { slips.current++; setMiss(x => [...x, n]); setHeard(null); A.sfx('no'); toast(`« ${T(s.opts[n].tr)} », c'est « ${T(s.opts[n].fr)} ». Essaie encore.`) }
  }
  const talk = async () => {
    const s = st!; if (!isTurn(s)) return; const r = await m.go({ hush: 1100, max: 8000 })
    if (r === 'refus') { set({ mute: true }); toast('Micro indisponible : touche ta réponse') } else if (r) { const n = await A.choose(r.buf, s.opts.map(o => o.k)); if (n < 0) toast('Je n\'ai rien entendu, réessaie'); else setHeard(n) }
  }
  const quiz = (n: number) => { const s = st!; if (isLine(s) || isTurn(s) || ans !== null) return; setAns(n); A.sfx(n === s.ok ? 'ok' : 'no'); if (n !== s.ok) slips.current++; setTimeout(() => live.current && adv(), n === s.ok ? 700 : 1700) }
  const text = (o: { fa: string; tr: string }) => (sc === 'latin' ? <div className="t">{T(o.tr)}</div> : <><div className="t fa" lang="fa-AF">{Tf(o.fa)}</div>{sc === 'both' && <div className="sm" style={{ opacity: 0.85 }}>{T(o.tr)}</div>}</>)
  if (fin) return <ConvFin id={id} slips={slips.current} />
  return <div className="over wool"><div className="scene" style={{ height: i < 0 ? '58%' : undefined }}><img src={`./s/${c.scene}.webp`} alt="" /><div className="bar"><button className="ib" aria-label="Quitter la scène" onClick={closeO}><I n="x" /></button><span className="grow" /><button className="ib" style={{ width: 'auto', padding: '0 14px', fontWeight: 600, fontSize: 14 }} aria-pressed={fr} onClick={() => setFr(!fr)}>{fr ? 'Cacher le français' : 'Voir le français'}</button></div>
    <div className="who">{c.cast.filter(w => w !== 'me').map(w => <Face key={w} w={w} off={!!st && isTurn(st)} />)}<span className="b6 sm" style={{ paddingBottom: 6 }}>{T(CAST[other].name)}</span></div></div>
    <div className="chat">{i < 0 && <div style={{ textAlign: 'center', padding: '0 8px', margin: 'auto 0' }}><h2 className="hj" style={{ fontSize: 32, textWrap: 'balance' }}>{T(c.title)}</h2><p className="sub" style={{ marginTop: 8 }}>{T(c.sub)}</p></div>}
      {log.map((b, n) => <button key={n} className={`bu ${b.who === 'me' ? 'me' : ''}`} onClick={() => A.play(b.k, b.who as A.Who)}>{text(b)}{fr && <div className="sub sm" style={{ marginTop: 3 }}>{T(b.fr)}</div>}</button>)}<div ref={end} /></div>
    {i < 0 && <div className="foot"><B onClick={() => { A.unlock(); setI(0) }}>Commencer la scène</B></div>}
    {st && !isLine(st) && !isTurn(st) && <div className="foot"><div className="ask">{T(st.ask)}</div>{st.opts.map((o, n) => <button key={n} className={`opt felt none ${ans !== null ? (n === st.ok ? 'good' : n === ans ? 'bad' : 'dim') : ''}`} style={{ minHeight: 52, padding: '11px 18px' }} onClick={() => quiz(n)}>{T(o)}</button>)}</div>}
    {st && isTurn(st) && ans === null && <div className="foot" style={{ gap: 11 }}><div className="ctr b6" style={{ fontSize: 16.5, textWrap: 'balance' }}>{T(st.goal)}</div>
      {heard !== null ? <><div className="note ctr">J'ai compris <b>« {T(st.opts[heard].tr)} »</b></div><div className="row"><B v="two sml" onClick={() => setHeard(null)}>Non</B><B v="ok sml" onClick={() => reply(heard)}>Oui, c'est ça</B></div></>
        : <>{st.opts.map((o, n) => <button key={n} className={`opt felt none ${miss.includes(n) ? 'dim' : ''}`} style={{ minHeight: 50, padding: '9px 18px', pointerEvents: miss.includes(n) || m.st === 'live' ? 'none' : undefined }} onClick={() => reply(n)}><span className="grow">{sc === 'fa' ? <span className="fa" style={{ fontSize: 20 }}>{Tf(o.fa)}</span> : T(o.tr)}</span></button>)}
          {!mute && <div className="row" style={{ justifyContent: 'center', gap: 16, paddingTop: 8 }}><Mic m={m} onClick={talk} s={70} /><span className="sub sm" style={{ width: 150 }}>{m.st === 'live' ? 'Je t\'écoute…' : 'Dis ta réponse, ou touche-la'}</span></div>}</>}</div>}
  </div>
}
function ConvFin({ id, slips }: { id: string; slips: number }) {
  const u = UNITS.find(x => x.conv.id === id)!, msg = useS(s => s.msg.find(m => m.u === u.id && !m.open)), [open, setOpen] = useState(false)
  if (open) return <MsgOpen u={u.id} />
  return <div className="over wool"><div className="stage" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 26px)', gap: 18 }}><Weave band={bandOf(u)} cell={3} from={0} to={1} index={u.id - 1} /><h1 className="hj ctr" style={{ fontSize: 36 }}>Scène jouée</h1><p className="ctr" style={{ fontSize: 17.5, textWrap: 'balance' }}>{slips === 0 ? 'Sans une hésitation. Tu peux la refaire en vrai.' : 'Rejoue-la demain, elle viendra toute seule.'}</p>{msg && <button className="card felt row" style={{ marginTop: 'auto' }} onClick={() => setOpen(true)}><Patch pic="ux-6" s={72} /><span className="grow"><b className="b6" style={{ display: 'block' }}>{get().p} t'a laissé un message</b><span className="sub sm">Il attendait la fin de cette bande.</span></span><I n="go" /></button>}</div><div className="foot"><B onClick={closeO}>Terminer</B></div></div>
}
