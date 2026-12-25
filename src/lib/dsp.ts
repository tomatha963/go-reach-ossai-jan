/* Comparaison de deux prononciations, entièrement sur le téléphone : coefficients cepstraux + alignement temporel (DTW). */
const SR = 16000, N = 512, HOP = 160, WIN = 400, NM = 26, NC = 13
export function to16k(x: Float32Array, sr: number) {
  if (sr === SR) return x
  const r = sr / SR, n = Math.floor(x.length / r), o = new Float32Array(n), w = Math.max(1, Math.floor(r))
  for (let i = 0; i < n; i++) { const c = i * r, a = Math.floor(c); let s = 0, k = 0; for (let j = 0; j < w; j++) if (a + j < x.length) { s += x[a + j]; k++ } o[i] = k ? s / k : 0 }
  return o
}
const cos = new Float32Array(N / 2), sin = new Float32Array(N / 2), ham = new Float32Array(WIN), rev = new Uint16Array(N)
for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N) }
for (let i = 0; i < WIN; i++) ham[i] = 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (WIN - 1))
for (let i = 0, b = Math.log2(N); i < N; i++) { let r = 0; for (let j = 0; j < b; j++) if (i & (1 << j)) r |= 1 << (b - 1 - j); rev[i] = r }
function power(re: Float32Array, im: Float32Array, out: Float32Array) {
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { const t = re[i]; re[i] = re[j]; re[j] = t } }
  im.fill(0)
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const k = j * st, a = i + j, b = a + h, tr = re[b] * cos[k] + im[b] * sin[k], ti = im[b] * cos[k] - re[b] * sin[k]; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti } }
  for (let i = 0; i <= N / 2; i++) out[i] = re[i] * re[i] + im[i] * im[i]
}
const mel = (f: number) => 1127 * Math.log(1 + f / 700), imel = (m: number) => 700 * (Math.exp(m / 1127) - 1)
const bank = (() => { const a = mel(120), b = mel(6800), p = Array.from({ length: NM + 2 }, (_, i) => imel(a + (b - a) * i / (NM + 1)) * N / SR); return Array.from({ length: NM }, (_, m) => { const w: [number, number][] = []; for (let k = Math.ceil(p[m]); k <= Math.floor(p[m + 2]); k++) w.push([k, k < p[m + 1] ? (k - p[m]) / (p[m + 1] - p[m]) : (p[m + 2] - k) / (p[m + 2] - p[m + 1])]); return w }) })()
export type Feat = { n: number; d: Float32Array; w: number; dur: number }
/* Découpe les silences, puis calcule 12 coefficients + leurs variations. */
export function feat(x0: Float32Array, sr: number): Feat | null {
  const x = to16k(x0, sr), nf = Math.floor((x.length - WIN) / HOP); if (nf < 8) return null
  const e = new Float32Array(nf); for (let i = 0; i < nf; i++) { let s = 0; for (let j = 0; j < WIN; j++) s += x[i * HOP + j] ** 2; e[i] = 10 * Math.log10(s / WIN + 1e-10) }
  const so = [...e].sort((a, b) => a - b), pk = so[Math.floor(nf * 0.97)], fl = so[Math.floor(nf * 0.08)], th = Math.max(pk - 32, fl + (pk - fl) * 0.28)
  if (pk < -52) return null
  let a = 0, b = nf - 1; while (a < b && !(e[a] > th && e[a + 1] > th)) a++; while (b > a && !(e[b] > th && e[b - 1] > th)) b--
  a = Math.max(0, a - 2); b = Math.min(nf - 1, b + 2); const n = b - a + 1; if (n < 10) return null
  const c = new Float32Array(n * NC), re = new Float32Array(N), im = new Float32Array(N), pw = new Float32Array(N / 2 + 1), lm = new Float32Array(NM)
  for (let i = 0; i < n; i++) {
    const o = (a + i) * HOP; re.fill(0); for (let j = 0; j < WIN; j++) re[j] = (x[o + j] - 0.97 * (o + j ? x[o + j - 1] : 0)) * ham[j]
    power(re, im, pw); for (let m = 0; m < NM; m++) { let s = 0; for (const [k, w] of bank[m]) s += pw[k] * w; lm[m] = Math.log(s + 1e-7) }
    for (let q = 0; q < NC; q++) { let s = 0; for (let m = 0; m < NM; m++) s += lm[m] * Math.cos(Math.PI * q * (m + 0.5) / NM); c[i * NC + q] = s * (q ? 1 + 11 * Math.sin(Math.PI * q / 22) : 0.35) }
  }
  for (let q = 0; q < NC; q++) { let m = 0, v = 0; for (let i = 0; i < n; i++) m += c[i * NC + q]; m /= n; for (let i = 0; i < n; i++) v += (c[i * NC + q] - m) ** 2; v = Math.sqrt(v / n) + 1e-3; for (let i = 0; i < n; i++) c[i * NC + q] = (c[i * NC + q] - m) / v }
  const w = NC * 2, d = new Float32Array(n * w)
  for (let i = 0; i < n; i++) for (let q = 0; q < NC; q++) { d[i * w + q] = c[i * NC + q]; const p = Math.min(n - 1, i + 2), r = Math.max(0, i - 2); d[i * w + NC + q] = (c[p * NC + q] - c[r * NC + q]) * 0.7 }
  return { n, d, w, dur: n * HOP / SR }
}
/* Distance d'alignement normalisée : petite = proche. */
export function dtw(A: Feat, B: Feat) {
  const { n } = A, m = B.n, w = A.w, band = Math.max(12, Math.abs(n - m) + Math.round(Math.max(n, m) * 0.25)), I = 1e9
  let p = new Float32Array(m + 1).fill(I), q = new Float32Array(m + 1).fill(I); p[0] = 0
  for (let i = 1; i <= n; i++) {
    q.fill(I); const c = i * m / n, lo = Math.max(1, Math.floor(c - band)), hi = Math.min(m, Math.ceil(c + band))
    for (let j = lo; j <= hi; j++) { let s = 0; const a = (i - 1) * w, b = (j - 1) * w; for (let k = 0; k < w; k++) { const t = A.d[a + k] - B.d[b + k]; s += t * t } s = Math.sqrt(s); q[j] = Math.min(p[j - 1] + 2 * s, p[j] + s, q[j - 1] + s) }
    const t = p; p = q; q = t
  }
  return p[m] / (n + m)
}
