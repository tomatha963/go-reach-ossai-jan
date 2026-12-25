import { useEffect, useMemo, useState } from 'react'
import { CAST } from './data/course'
import { ITEM, T, Tf, UNITS, WORD, WORDS, due, fresh, get, isOpen, known, next, recall, set, useS } from './lib/store'
import { plan } from './lib/session'
import * as A from './lib/audio'
import * as D from './lib/db'
import { titre } from './lib/porte'
import { inVoices } from './lib/sac'
import { B, Dari, I, Mic, Patch, PatchOf, Say, Sheet, Slow, Wave, closeO, openO, toast, useMic, useUi } from './ui'
import { Notes } from './run'

export function Parler() {
  const nodes = useS(s => s.nodes), at = (next()?.u.id ?? UNITS.length)
  return <div className="view wool"><div className="scroll col g16"><h1 className="hj">Parler</h1>
    <button className="card felt saf row" style={{ ['--c' as string]: '#25346e', color: '#fff', gap: 15 }} onClick={() => openO({ k: 'hands' })}><Patch pic="ux-5" s={84} t /><span className="grow"><b className="hj" style={{ fontSize: 25, display: 'block', marginBottom: 5 }}>Mains libres</b><span className="sm" style={{ color: '#d5dcf7' }}>Français, silence pour répondre, puis la bonne réponse. Marche écran verrouillé.</span></span></button>
    <div className="row" style={{ marginTop: 8 }}><h2 className="hj grow">Scènes de vie</h2><span className="sub sm num">{UNITS.filter(u => nodes[`u${u.id}c`]).length} sur {UNITS.length}</span></div>
    {UNITS.map((u, i) => { const c = u.conv, ok = !!nodes[`u${u.id}c`] || u.id <= at || isOpen(i, 3), done = !!nodes[`u${u.id}c`]; return <button key={c.id} className={`scn ${ok ? '' : 'lock'}`} onClick={() => ok ? openO({ k: 'conv', id: c.id }) : toast(`S'ouvre avec la bande « ${u.title} »`)}><img src={`./s/${c.scene}-t.webp`} alt="" loading="lazy" /><div className="in row"><span className="grow"><span className="hj" style={{ fontSize: 24, display: 'block' }}>{T(c.title)}</span><span className="sm" style={{ opacity: 0.9 }}>{ok ? T(c.sub) : `Bande ${u.id}, ${u.title.toLowerCase()}`}</span></span>{done ? <span className="rd s" style={{ ['--c' as string]: '#1f6f66', width: 38, height: 38 }}><I n="ok" s={21} /></span> : !ok ? <I n="cad" /> : <span className="rd s" style={{ ['--c' as string]: '#a11d2c', width: 42, height: 42 }}><I n="play" s={21} /></span>}</div></button> })}
  </div></div>
}

const wool = (w: string) => { const c = get().cards[w]; if (!c) return 'transparent'; const f = fresh(c); return `color-mix(in srgb,#b3202f ${Math.round(f * 100)}%,#cbb99b)` }
const state = (w: string) => { const c = get().cards[w]; if (!c) return 'Pas encore appris'; const r = recall(c); return r > 0.93 ? 'Souvenir frais' : r > 0.8 ? 'Souvenir solide' : r > 0.62 ? 'Il pâlit' : 'À raviver' }
export function Mots() {
  const [q, setQ] = useState(''), [u, setU] = useState(0), [open, setOpen] = useState<string | null>(null), cards = useS(s => s.cards), sc = useS(s => s.script), d = due().length, kn = known().length
  const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), list = useMemo(() => WORDS.filter(w => (u === 0 || (u === -1 ? cards[w.id] : w.unit === u)) && (!q || n(w.fr + ' ' + w.tr).includes(n(q)) || w.fa.includes(q))), [q, u, cards])
  return <div className="view wool"><div className="scroll col" style={{ gap: 14 }}><div className="row"><h1 className="hj grow">Mots</h1><span className="sub num">{kn} sur {WORDS.length}</span></div>
    {d > 0 && <B onClick={() => openO({ k: 'run', plan: plan({ only: true }) })}>Raviver {d} mot{d > 1 ? 's' : ''}</B>}
    <button className="card felt row" style={{ padding: '12px 16px' }} onClick={() => openO({ k: 'abc' })}><span className="fa" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, color: 'var(--w1)' }}>ا ب پ</span><span className="grow"><b className="b6">L'alphabet dari</b><span className="sub sm" style={{ display: 'block' }}>32 lettres, une par une</span></span><I n="go" /></button>
    <div style={{ position: 'relative' }}><input className="tx" style={{ height: 50, fontSize: 16.5, paddingLeft: 46 }} type="search" placeholder="Chercher en français ou en dari" value={q} onChange={e => setQ(e.target.value)} aria-label="Chercher un mot" /><span style={{ position: 'absolute', left: 14, top: 13, color: 'var(--ink2)' }}><I n="loupe" /></span></div>
    <div className="hx">{[[-1, 'Appris'], [0, 'Tous'], ...UNITS.map(x => [x.id, x.title] as [number, string])].map(([k, l]) => <button key={k} className={`chip ${u === k ? 'on' : ''}`} onClick={() => setU(k as number)}>{l}</button>)}</div>
    <div>{list.map(w => <button key={w.id} className="li" onClick={() => setOpen(w.id)}><PatchOf k={'w_' + w.id} t s={54} /><span className="grow"><b className={sc === 'latin' ? 'b6' : 'fa'} style={{ fontSize: sc === 'latin' ? 17.5 : 20, display: 'block', textAlign: 'left' }}>{sc === 'latin' ? T(w.tr) : Tf(w.fa)}</b><span className="sub sm">{T(w.fr)}</span></span>{cards[w.id] && <i className="hue" title={state(w.id)} style={{ background: wool(w.id) }} />}</button>)}{!list.length && <p className="sub ctr" style={{ padding: '26px 12px' }}>{u === -1 && !q ? 'Tes premiers mots apparaîtront ici après une séance.' : 'Aucun mot trouvé. Essaie une autre orthographe.'}</p>}</div>
  </div>{open && <WordSheet w={open} close={() => setOpen(null)} />}</div>
}
export function WordSheet({ w, close }: { w: string; close: () => void }) {
  const k = 'w_' + w, x = ITEM[k], c = useS(s => s.cards[w]), m = useMic(), [rec, setRec] = useState<A.Rec | null>(null), p = useS(s => s.p)
  const talk = async () => { const r = await m.go(); if (r === 'refus') toast('Autorise le micro dans Réglages, puis Safari'); else if (r) { setRec(r); D.putSnd('moi', k, r.blob).catch(() => {}); if (await A.playBuf(r.buf)) A.play(k) } }
  return <Sheet close={close} label={T(x.tr)}><div className="row" style={{ gap: 16 }}><PatchOf k={k} s={112} /><div className="grow"><div className="tr" style={{ textAlign: 'left', fontSize: 27 }}>{T(x.tr)}</div><div className="fa fa2" style={{ textAlign: 'left', direction: 'ltr' }}><span dir="rtl">{Tf(x.fa)}</span></div><div className="fr" style={{ textAlign: 'left', fontSize: 17.5 }}>{T(x.fr)}</div></div></div>
    <div className="row" style={{ justifyContent: 'center', gap: 13 }}><Slow k={k} /><button className="rd" onClick={() => A.play(k, 'cousin')} aria-label="Voix d'homme"><I n="son" s={29} /></button><button className="rd" style={{ ['--c' as string]: '#a11d2c' }} onClick={() => A.play(k, 'petit')} aria-label="Voix de femme"><I n="son" s={29} /></button>{A.her.has(k) && <button className="rd" style={{ ['--c' as string]: '#c98a16' }} onClick={() => A.play(k, 'her')} aria-label={T('Voix de {P}')}><I n="coeur" s={29} /></button>}<Mic m={m} onClick={talk} s={56} /></div>
    <div className="xs sub ctr">Lent, homme, femme{A.her.has(k) ? `, ${p}` : ''}, et toi</div>
    {rec && <Wave b={rec.buf} l="Toi" c="var(--w1)" onPlay={() => A.playBuf(rec.buf)} />}<Notes k={k} />
    {x.defi && <div className="note"><b>Quand le dire :</b> {T(x.defi)}.</div>}
    <div className="row sm"><i className="hue" style={{ background: c ? wool(w) : 'var(--line)' }} /><span className="grow sub">{state(w)}{c && `, revu ${c.r} fois`}</span><span className="sub">{T(UNITS[x.u - 1].title)}</span></div></Sheet>
}

/* ---------- son coin à elle ---------- */
export function Elle() {
  const p = useS(s => s.p), soir = useS(s => s.soir), love = useS(s => s.love), msg = useS(s => s.msg), her = useS(s => s.her), [mine, setMine] = useState<{ k: string; at: number }[]>([]), [mk, setMk] = useState(false), nx = next()
  useEffect(() => { (async () => { try { const o = []; for (const k of await D.keys('moi')) { const s = await D.get<D.Snd>('moi', k); if (ITEM[k]) o.push({ k, at: s?.at ?? 0 }) } setMine(o.sort((a, b) => b.at - a.at).slice(0, 12)) } catch { /* coffre fermé */ } })() }, [])
  const hear = async (k: string) => { const b = await D.getSnd('moi', k); if (b) A.playBuf(await A.blobBuf(b)) }
  const share = async () => { const url = location.href.split('#')[0] + '#studio'; try { if (navigator.share) await navigator.share({ title: titre(), text: 'Enregistre ta voix pour mes leçons de dari', url }); else { await navigator.clipboard.writeText(url); toast('Lien copié') } } catch { /* partage annulé */ } }
  return <div className="view wool"><div className="scroll col g16"><div className="row" style={{ gap: 18 }}><Patch pic="ux-2" s={118} /><div className="grow"><h1 className="hj" style={{ fontSize: 38 }}>{p}</h1><p className="sub" style={{ marginTop: 7, textWrap: 'balance' }}>Son coin à elle. Passe‑lui le téléphone.</p></div></div>
    <button className="card felt row" onClick={() => openO({ k: 'studio' })}><Patch pic="ux-4" s={78} t /><span className="grow"><b className="b6" style={{ fontSize: 18 }}>Prêter sa voix</b><span className="sub sm" style={{ display: 'block' }}>{A.her.size ? `${A.her.size} mot${A.her.size > 1 ? 's' : ''} avec sa voix. Tes leçons les utilisent.` : 'Elle lit un mot, l\'app parle avec sa voix.'}</span></span><I n="go" /></button>
    <button className="card felt row" onClick={() => setMk(true)}><Patch pic="ux-6" s={78} t /><span className="grow"><b className="b6" style={{ fontSize: 18 }}>Cacher un message</b><span className="sub sm" style={{ display: 'block' }}>{msg.filter(m => !m.open).length ? `${msg.filter(m => !m.open).length} message${msg.filter(m => !m.open).length > 1 ? 's' : ''} tissé${msg.filter(m => !m.open).length > 1 ? 's' : ''} dans le tapis.` : 'Il s\'ouvre quand tu atteins la bande choisie.'}</span></span><I n="go" /></button>
    {msg.some(m => m.open) && <div className="row wrap">{msg.filter(m => m.open).map(m => <button key={m.u} className="chip" onClick={async () => { const b = await D.getSnd('msg', 'u' + m.u); if (b) A.playBuf(await A.blobBuf(b)) }}><I n="play" s={16} />Message, bande {m.u}</button>)}</div>}
    {A.her.size > 0 && <button className="li" role="switch" aria-checked={her} onClick={() => set({ her: !her })}><span className="grow"><b className="b6">Sa voix dans les leçons</b><span className="sub sm" style={{ display: 'block' }}>Partout où elle a enregistré</span></span><span className={`sw ${her ? 'on' : ''}`} /></button>}
    <h2 className="hj" style={{ marginTop: 8 }}>Elle te corrige</h2>
    {mine.length ? <div>{mine.map(({ k }) => <div key={k} className="li"><button className="rd s" aria-label="Écouter" onClick={() => hear(k)}><I n="play" s={21} /></button><button className="grow" style={{ textAlign: 'left' }} onClick={() => A.play(k)}><b className="b6">{T(ITEM[k].tr)}</b><span className="sub sm" style={{ display: 'block' }}>{T(ITEM[k].fr)}</span></button><button className="ib" aria-pressed={love.includes(k)} aria-label="Elle valide" style={{ color: love.includes(k) ? 'var(--pri)' : 'var(--line)' }} onClick={() => { const on = love.includes(k); set({ love: on ? love.filter(l => l !== k) : [...love, k] }); if (!on) { A.sfx('ok'); toast(`${p} valide « ${T(ITEM[k].tr)} »`) } }}><svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.500C6 16.2 3 12.8 3 9.2 3 6.3 5.2 4.3 7.8 4.300c1.7 0 3.3.9 4.2 2.5.9-1.6 2.5-2.5 4.2-2.5 2.6 0 4.8 2 4.8 4.9 0 3.6-3 7-9 11.300Z" /></svg></button></div>)}</div> : <p className="sub">Tes enregistrements arriveront ici. Elle les écoute et met un cœur quand c'est bien dit.</p>}
    {soir.length > 0 && <><h2 className="hj" style={{ marginTop: 8 }}>Dit en vrai</h2><div>{[...soir].reverse().slice(0, 10).map(s => <button key={s.d} className="li" style={{ minHeight: 54 }} onClick={() => A.play(s.k)}><span className="grow"><b className="b6">{T(ITEM[s.k]?.tr ?? '')}</b><span className="sub sm" style={{ display: 'block' }}>{new Date(s.d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span></span>{s.ok ? <span style={{ color: 'var(--ok)' }}><I n="ok" /></span> : <span className="sub sm">promis</span>}</button>)}</div></>}
    <button className="li" style={{ borderTop: '1.5px dashed var(--line)' }} onClick={share}><span className="grow"><b className="b6">Depuis son téléphone</b><span className="sub sm" style={{ display: 'block' }}>Envoie-lui le studio, et le code. Elle enregistre et te renvoie le fichier.</span></span><I n="part" /></button>
    <Import /></div>{mk && <MsgMake u={nx?.u.id ?? 16} close={() => setMk(false)} />}</div>
}
export function Import() {
  return <label className="li" style={{ cursor: 'pointer' }}><span className="grow"><b className="b6">Recevoir son fichier</b><span className="sub sm" style={{ display: 'block' }}>Ouvre le fichier de voix qu'elle t'a envoyé</span></span><I n="plus" /><input type="file" hidden onChange={async e => { const f = e.target.files?.[0]; if (!f) return; try { const n = await inVoices(await f.text()); toast(`${n} enregistrement${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}`); useUi.setState({ tab: 'elle' }) } catch { toast('Ce fichier ne vient pas du studio') } e.target.value = '' }} /></label>
}
function MsgMake({ u, close }: { u: number; close: () => void }) {
  const [at, setAt] = useState(u), [r, setR] = useState<A.Rec | null>(null), m = useMic(), g = get()
  const go = async () => { const x = await m.go({ max: 90000, hush: 6000 }); if (x === 'refus') toast('Autorise le micro pour enregistrer'); else if (x) setR(x) }
  return <Sheet close={close} label="Message caché"><h2 className="hj ctr">Un message pour {g.me}</h2><p className="sub ctr" style={{ textWrap: 'balance' }}>Il ne pourra l'écouter qu'à la fin de la bande choisie.</p>
    <div className="hx">{UNITS.filter(x => x.id >= u).map(x => <button key={x.id} className={`chip ${at === x.id ? 'on' : ''}`} onClick={() => setAt(x.id)}>{x.id}. {x.title}</button>)}</div>
    <div className="col" style={{ alignItems: 'center', gap: 16, padding: '14px 0' }}><Mic m={m} onClick={go} s={96} /><span className="sub sm">{m.st === 'live' ? 'Touche pour arrêter' : r ? 'Tu peux recommencer' : 'Touche et parle, 90 secondes au plus'}</span></div>
    {r && <><Wave b={r.buf} l="Message" c="var(--w1)" onPlay={() => A.playBuf(r.buf)} /><B onClick={async () => { await D.putSnd('msg', 'u' + at, r.blob); set({ msg: [...g.msg.filter(x => x.u !== at), { u: at }] }); toast('Message caché dans le tapis'); close() }}>Cacher dans le tapis</B></>}</Sheet>
}
export function MsgOpen({ u }: { u: number }) {
  const g = get(), [b, setB] = useState<AudioBuffer | null>(null)
  useEffect(() => { set({ msg: g.msg.map(m => (m.u === u ? { ...m, open: 1 as const } : m)) }); D.getSnd('msg', 'u' + u).then(async x => { if (x) { const y = await A.blobBuf(x); setB(y); A.sfx('fin'); setTimeout(() => A.playBuf(y), 1100) } }).catch(() => {}) }, [])  // eslint-disable-line
  return <div className="over wool"><div className="stage" style={{ justifyContent: 'center', gap: 22 }}><Patch pic="ux-6" s={210} /><h1 className="hj ctr">{T('De la part de {P}')}</h1>{b && <Wave b={b} l="Écouter" c="var(--w1)" onPlay={() => A.playBuf(b)} />}</div><div className="foot"><B onClick={closeO}>Merci {g.p}</B></div></div>
}
export { CAST, Dari, Say }
