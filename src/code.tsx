import { useEffect, useRef, useState } from 'react'
import { WORD } from './lib/store'
import { essaie, pause } from './lib/porte'
import * as A from './lib/audio'
import { I, Patch } from './ui'

/* Sous chaque chiffre, son nom en dari : un code tapé, quatre mots revus. */
const MOTS = ['', 'yak', 'du', 'se', 'chaar', 'panj', 'shash', 'haft', 'hasht', 'noh']

export function Code({ done }: { done: () => Promise<void> }) {
  const [v, setV] = useState(''), [st, setSt] = useState<'' | 'vu' | 'non' | 'reseau' | 'oui'>(''), [stop, setStop] = useState(pause), cur = useRef(''), busy = useRef(false)
  useEffect(() => { if (!stop) return; const i = setInterval(() => setStop(pause()), 500); return () => clearInterval(i) }, [stop > 0])   // eslint-disable-line
  const put = (x: string) => { cur.current = x; setV(x) }
  const tape = async (c: string) => {
    if (busy.current || pause()) return
    A.sfx('tap'); if (cur.current.length > 3) return
    setSt(''); put(cur.current + c); if (cur.current.length < 4) return
    busy.current = true; setSt('vu'); await new Promise(ok => setTimeout(ok, 60))      // laisse le quatrième nœud s'afficher avant le calcul
    const r = await essaie(cur.current).catch(() => 'reseau' as const)
    if (r === 'oui') { setSt('oui'); A.sfx('pair'); await Promise.all([done(), new Promise(ok => setTimeout(ok, 420))]); return }
    setSt(r); if (r === 'non') A.sfx('no'); setTimeout(() => { put(''); busy.current = false; setStop(pause()) }, 420)
  }
  const efface = () => { if (!busy.current) { A.sfx('tap'); setSt(''); put(cur.current.slice(0, -1)) } }
  const ref = useRef({ tape, efface }); ref.current = { tape, efface }
  useEffect(() => { const f = (e: KeyboardEvent) => { if (/^\d$/.test(e.key)) ref.current.tape(e.key); else if (e.key === 'Backspace') ref.current.efface() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const dit = stop ? `Trop d'essais. Réessaie dans ${stop} s.` : st === 'non' ? 'Ce n\'est pas le bon code.' : st === 'reseau' ? 'Pas de réseau. Reconnecte-toi, puis réessaie.' : st === 'vu' ? 'Je regarde…' : ''
  return <main className={`porte ${st === 'oui' ? 'ouvre' : ''}`}><Patch pic="u16-7" style={{ width: 'min(118px,15vh)' }} /><h1 className="hj">Entre le code</h1>
    <div className={`noeuds ${st}`} role="img" aria-label={`${v.length} chiffre${v.length > 1 ? 's' : ''} sur 4`}>{[0, 1, 2, 3].map(i => <i key={i} className={i < v.length ? 'on' : ''} />)}</div>
    <p className="dit" role="status">{dit}</p>
    <div className={`pave ${stop ? 'dort' : ''}`}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <button key={n} className="rd" aria-label={`${n}`} onClick={() => tape(`${n}`)}><b className="hj">{n}</b><small>{WORD[MOTS[n]].tr}</small></button>)}<span /><button className="rd" aria-label="0" onClick={() => tape('0')}><b className="hj">0</b></button><button className="rd nu" aria-label="Effacer" disabled={!v} onClick={efface}><I n="efface" s={30} /></button></div></main>
}
