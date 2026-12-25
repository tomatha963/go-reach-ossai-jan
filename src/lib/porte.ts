/* Le code d'accès n'est écrit nulle part dans le projet. Il ouvre « v/moi.bin », un paquet chiffré qui contient
   les deux prénoms et les phrases où on les entend : un mauvais code ne déchiffre rien.
   La clé obtenue reste sur l'appareil, pour ne demander le code qu'une fois. */
import { blank, get, set } from './store'

const CLE = 'groj-cle', ESSAIS = 'groj-essais', TOURS = 1_000_000
const lis = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const note = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch { /* navigation privée */ } }

let fichier: Promise<ArrayBuffer> | null = null, sons: ArrayBuffer | null = null
const paquet = () => { if (!fichier) { fichier = fetch('./v/moi.bin').then(r => { if (!r.ok) throw new Error('réseau'); return r.arrayBuffer() }); fichier.catch(() => { fichier = null }) } return fichier }
/* sel (16), vecteur (12), puis le contenu chiffré : taille de l'en-tête, prénoms, sons. */
async function ouvre(cle: Uint8Array<ArrayBuffer>, f: ArrayBuffer) {
  const k = await crypto.subtle.importKey('raw', cle, 'AES-GCM', false, ['decrypt'])
  const u = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(f, 16, 12) }, k, new Uint8Array(f, 28)))
  const n = new DataView(u.buffer).getUint32(0), { me, p, mfa, pfa } = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n)))
  Object.assign(blank, { me, p, mfa, pfa }); sons = u.slice(4 + n).buffer
}

/* Cet appareil a-t-il déjà donné le bon code ? */
export async function dejaOuvert(): Promise<boolean> {
  const c = lis(CLE); if (!c) return false
  let f: ArrayBuffer; try { f = await paquet() } catch { return true }        // hors ligne sans réserve : on ne bloque pas un appareil connu
  try { await ouvre(Uint8Array.from(atob(c), x => x.charCodeAt(0)), f); return true } catch { note(CLE, null); return false }   // le code a changé
}
export async function essaie(code: string): Promise<'oui' | 'non' | 'reseau'> {
  let f: ArrayBuffer; try { f = await paquet() } catch { return 'reseau' }
  const b = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits'])
  const cle = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(f, 0, 16), iterations: TOURS }, b, 256))
  try { await ouvre(cle, f) } catch { rate(); return 'non' }
  note(CLE, btoa(String.fromCharCode(...cle))); note(ESSAIS, null); return 'oui'
}
/* Cinq erreurs de suite : une pause de 30 secondes. */
const essais = () => { try { return JSON.parse(lis(ESSAIS) || '') as { n: number; t: number } } catch { return { n: 0, t: 0 } } }
const rate = () => note(ESSAIS, JSON.stringify({ n: essais().n + 1, t: Date.now() }))
export const pause = () => { const { n, t } = essais(); return n && n % 5 === 0 ? Math.max(0, Math.min(30, Math.ceil((t + 30_000 - Date.now()) / 1000))) : 0 }

/* Les phrases qui contiennent un prénom, une fois la porte ouverte. */
export const sonsMoi = async () => { if (!sons) await dejaOuvert(); if (!sons) throw new Error('fermé'); return sons }
/* Donne ses prénoms à une progression qui n'en a pas, et son vrai titre à l'app. */
export function prenoms() {
  const g = get(); if (!g.me || !g.p) set({ ...(g.me ? {} : { me: blank.me, mfa: blank.mfa }), ...(g.p ? {} : { p: blank.p, pfa: blank.pfa }) })
  const p = get().p.trim(); if (!p) return
  document.title = titre(); document.querySelector('meta[name=apple-mobile-web-app-title]')?.setAttribute('content', `${p} Jan`)
}
export const titre = () => { const p = get().p.trim(); return p ? `Go Reach ${p} Jan` : 'Go Reach Jan' }
