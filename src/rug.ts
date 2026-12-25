/* Moteur du tapis : tout est décrit en nœuds, puis dessiné comme de la laine. */
export type Pal = Record<string, [number, number, number]>
export const PAL: Pal = {
  m: [150, 34, 38],   // garance
  r: [199, 45, 48],   // grenade
  d: [98, 22, 30],    // garance sombre
  i: [31, 42, 88],    // indigo
  l: [46, 82, 168],   // lapis
  t: [28, 142, 142],  // turquoise d'Istalif
  y: [229, 165, 46],  // safran
  w: [240, 229, 208], // laine écrue
  k: [44, 26, 24],    // noyer
  c: [184, 131, 80],  // chameau
  g: [88, 122, 62],   // vert
  o: [214, 104, 44],  // orange
}

/* Motifs 13×13 : « . » = fond de la bande. */
const mirror = (rows: string[]) => rows.map(r => r + r.slice(0, -1).split('').reverse().join(''))
export const MOTIFS: Record<string, string[]> = {
  etoile: mirror([
    '......w', '.....ww', '.w..wwy', '.ww.wyy', '.wwwyyr', '..wyyrr', 'wwyyrrw',
    '..wyyrr', '.wwwyyr', '.ww.wyy', '.w..wwy', '.....ww', '......w']),
  mont: [
    '..........yy.', '.....w....yy.', '....www......', '....www......', '...wwlww..w..',
    '...wllll.www.', '..lllllllwlw.', '..llillllllll', '.lliilllllill', '.liiillliiill',
    'lliiilliiiiil', 'lllllllllllll', 'ttttttttttttt'],
  losange: mirror([
    '......w', '.....wy', '....wyy', '...wyyr', '..wyyrr', '.wyyrri', 'wyyrriw',
    '.wyyrri', '..wyyrr', '...wyyr', '....wyy', '.....wy', '......w']),
  famille: [
    '.............', '..www...www..', '..www...www..', '...w.....w...', '..rrr...yyy..',
    '.rrrrr.yyyyy.', 'w.rrr.w.yyy.w', '..rrr.w.yyy..', '..rrr...yyy..', '.rrrrr..yyy..',
    '.rrrrr..w.w..', '..w.w...w.w..', '..w.w...w.w..'],
  theiere: [
    '.............', '......y......', '.....yyy.....', '....wwwww....', 'w..wwwwwww.w.',
    'ww.wttttwwwww', '.wwwtwwtwww.w', '..wwtwwtwww.w', '..wwttttwwww.', '...wwwwwww...',
    '....wwwww....', '...yyyyyyy...', '.............'],
  chiffre: [
    '.............', '...w....yyy..', '..ww......y..', '...w....yyy..', '...w....y....', '..www...yyy..', '.............',
    '..rrr...t.t..', '....r...t.t..', '..rrr...ttt..', '....r.....t..', '..rrr.....t..', '.............'],
  cle: ['....yyyyy....', '...yy...yy...', '...y.....y...', '...y..w..y...', '...y.....y...', '...yy...yy...', '....yyyyy....', '......y......', '......y......', '......yyy....', '......y......', '......yyyy...', '......yy.....'],
  maison: ['......r......', '.....rrr.....', '....rrrrr....', '...rrrrrrr...', '..rrrrrrrrr..', '.rrrrrrrrrrr.', '..wwwwwwwww..', '..wttwwwttw..', '..wttwwwttw..', '..wwwwwwwww..', '..wwwyyywww..', '..wwwyyywww..', '..wwwyyywww..'],
  question: ['....yyyyy....', '...yywwwyy...', '..yyw...wyy..', '..yy.....yy..', '.........yy..', '........yyy..', '......yyyy...', '.....yyy.....', '.....yy......', '.....yy......', '.............', '.....yy......', '.....yy......'],
  soleil: ['......y......', '..y...y...y..', '...y.....y...', '.....yyy.....', '....yyyyy....', '...yykykyy...', 'yy.yyyyyyy.yy', '...yryyyry...', '....yrrry....', '.....yyy.....', '...y.....y...', '..y...y...y..', '......y......'],
  lune: ['....www......', '..wwww....y..', '.wwww........', '.www.....y...', 'wwww........y', 'wwww.........', 'wwww......y..', 'wwwww........', '.wwww....w...', '.wwwwww.www..', '..wwwwwwww...', '....wwwww....', '.............'],
  grenade: ['.....y.y.....', '.....yyy.....', '......r......', '....rrrrr....', '...rrrrrrr...', '..rrrwwwrrr..', '..rrwdwdwrr..', '..rrwwdwwrr..', '..rrwdwdwrr..', '..rrrwwwrrr..', '...rrrrrrr...', '....rrrrr....', '......r......'],
  coeur: mirror([
    '.......', '..rrr..', '.rwwrr.', 'rwrrrrr', 'rwrrrrr', 'rrrrrrr', 'rrrrrrr',
    '.rrrrrr', '..rrrrr', '...rrrr', '....rrr', '.....rr', '......r']),
  oiseaux: [
    '.............', '...ww...ww...', '..wkww.wwkw..', '.ywwww.wwwwy.', '...www.www...', '..wwwt.twww..',
    '.wwwtt.ttwww.', 'wwwttt.tttwww', '.wwttt.tttww.', '..wttt.tttw..', '....y...y....', '.ggggggggggg.', '...g..g..g...'],
  tulipe: mirror([
    '......r', '..r..rr', '..rr.rr', '..rrrrr', '..rrryr', '...rryr', '....rrr',
    '......g', '.g....g', '.gg...g', '..gg..g', '...gggg', '......g']),
  cerf: [
    '......w......', '.....wtw.....', '....wtttw....', '...wtttttw...', '..wrrrwyyyw..', '.wrrrrwyyyyw.', 'wrrrrrwyyyyyw',
    '.wrrrrwyyyyw.', '..wrrrwyyyw..', '...wrrwyyw...', '....wrwyw....', '.....www.....', '......w......'],
  chameau: [
    '.............', '..........ww.', '..........www', '...cc..cc.wc.', '..cccccccccc.', '.cccrrrrcccc.', '.ccryyyyrcc..',
    '.ccryyyyrcc..', '.cccrrrrccc..', '..ccccccccc..', '..c.c...c.c..', '..c.c...c.c..', '..c.c...c.c..'],
}

export type Cell = { p: number; f: number }           // p = part tissée 0..1, f = fraîcheur 0..1
export type Band = { motif: string; ground: string; alt: string; line: string; cells: Cell[] }
export const TALK = 'oiseaux'

export const COLS = 67, BORD = 5, CELL = 14, FIELD_H = 17, SEP_H = 5, LAB_H = 5
export const BAND_H = FIELD_H + SEP_H + LAB_H

const hash = (x: number, y: number) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k)

/* Lutin d'un nœud : deux mèches de laine serrées, calculées pixel par pixel (fibres, ombre entre les rangs). */
const sprites = new Map<string, HTMLCanvasElement>()
export function knot(col: number[], v: number, s: number) {
  const key = ((col[0] << 16) | (col[1] << 8) | col[2]) + '|' + v + '|' + s
  let c = sprites.get(key); if (c) return c
  c = document.createElement('canvas'); c.width = c.height = s
  const g = c.getContext('2d')!, im = g.createImageData(s, s), d = im.data, j = [0.94, 1, 1.05, 0.98][v]
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const h = x < s / 2 ? 0 : 1, lx = ((x + 0.5) % (s / 2)) / (s / 2), ly = (y + 0.5) / s
    const cu = Math.abs(lx * 2 - 1), cv = Math.abs(ly * 2 - 1)
    let k = 1.13 - 0.2 * ly - 0.26 * cu ** 2.6 - 0.17 * cv ** 5
    k += (hash(x + h * 17 + v * 31, (y / Math.max(2, s / 6)) | 0) - 0.5) * 0.13 + (hash(x * 3 + v, y * 7 + h) - 0.5) * 0.05
    k *= j; const q = (y * s + x) * 4
    d[q] = Math.min(255, col[0] * k); d[q + 1] = Math.min(255, col[1] * k); d[q + 2] = Math.min(255, col[2] * k); d[q + 3] = 255
  }
  g.putImageData(im, 0, 0); sprites.set(key, c); return c
}

const GREY = [205, 192, 170]
function sepRow(x: number, y: number, b: Band) {           // galon en chevrons
  const q = (x + 300) % 8, a = Math.abs(q - 4)
  if (y === 0 || y === SEP_H - 1) return b.line
  return a + (y - 1) < 3 ? b.alt : a === 4 ? 'w' : 'k'
}
export function bandPixel(b: Band, x: number, y: number): { c: string; cell: number; m?: boolean } {
  // y compté depuis le bas de la bande
  const fx = x - BORD
  if (y < LAB_H) return { c: y === 0 || y === LAB_H - 1 ? b.line : 'k', cell: -1 }
  if (y >= LAB_H + FIELD_H) return { c: sepRow(x, y - LAB_H - FIELD_H, b), cell: -2 }
  const cell = Math.max(0, Math.min(3, Math.floor((fx) / CELL))), lx = fx - cell * CELL, ly = FIELD_H - 1 - (y - LAB_H) - 2
  const m = MOTIFS[cell === 3 ? TALK : b.motif], gr = cell % 2 ? b.alt : b.ground, al = cell % 2 ? b.ground : b.alt, talkBg = cell === 3 && (b.alt === 't' || b.alt === 'w') ? 'i' : gr
  let c = '.'
  if (ly >= 0 && ly < 13 && lx >= 1 && lx < 14) c = m[ly][lx - 1] ?? '.'
  if (c === '.') {
    const e = (x + y) % 6 === 0 && (ly < 0 || ly > 12) ? al : talkBg
    return { c: e, cell }
  }
  return { c, cell, m: true }
}
const borderPixel = (x: number, yy: number) => {
  const q = ((yy % 10) + 10) % 10
  if (x === 0) return 'k'; if (x === BORD - 1) return 'y'
  const d = Math.abs(q - 5) + Math.abs(x - 2)
  return d < 2 ? 'w' : d < 3 ? 'r' : 'i'
}

export function drawBand(cv: HTMLCanvasElement, b: Band, index: number, cssW: number, dpr: number, opts: { woven: boolean; loom: string; warp: string }) {
  const k = cssW / COLS, S = Math.max(2, Math.round(k * dpr)), W = S * COLS, H = S * BAND_H
  if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H
  cv.style.width = cssW + 'px'; cv.style.height = (cssW * BAND_H / COLS) + 'px'
  const g = cv.getContext('2d')!
  g.clearRect(0, 0, W, H)
  // chaîne nue du métier
  g.fillStyle = opts.loom; g.fillRect(0, 0, W, H)
  for (let x = 0; x < COLS * 2; x++) { const px = (x + 0.5) * S / 2, t = S * 0.16; g.fillStyle = opts.warp; g.globalAlpha = 0.5 + 0.35 * hash(x, 7); g.fillRect(px - t / 2, 0, t, H) }
  g.globalAlpha = 1
  const started = b.cells.some(c => c.p > 0)
  for (let y = 0; y < BAND_H; y++) for (let x = 0; x < COLS; x++) {
    const X = x * S, Y = H - (y + 1) * S
    const side = x < BORD || x >= COLS - BORD
    let c: string, cell = -9, m: boolean | undefined
    if (side) c = borderPixel(x < BORD ? x : COLS - 1 - x, y + index * BAND_H)
    else ({ c, cell, m } = bandPixel(b, x, y))
    let on = true, f = 1
    if (cell >= 0) { const ce = b.cells[cell], tot = ce.p > 0 ? ce.p * FIELD_H + 1e-6 : 0, row = y - LAB_H; f = ce.f; on = row + 1 <= tot || (row < tot && (x - BORD - cell * CELL) / (cell === 3 ? 15 : CELL) < tot - row) }
    else if (cell === -2) { on = b.cells.every(q => q.p >= 1); }
    else if (cell === -1) on = opts.woven || started
    else on = opts.woven || (started && (y < LAB_H + FIELD_H ? (y - LAB_H + 1) / FIELD_H <= Math.max(...b.cells.map(q => q.p)) || y < LAB_H : b.cells.every(q => q.p >= 1)))
    const base = PAL[c]
    if (on) {
      const abr = 1 + (Math.round(hash(0, (y + index * BAND_H) >> 1) * 4) / 4 - 0.5) * 0.1
      let col = base.map(v => v * abr)
      if (f < 1) col = mix(col, GREY, (1 - Math.round(f * 8) / 8) * 0.62)
      col = col.map(v => Math.round(v))
      g.drawImage(knot(col, (hash(x, y + index * 31) * 4) | 0, S), X, Y)
    } else if (m) {   // carton : repère léger du motif à venir
      g.globalAlpha = 0.34; g.fillStyle = `rgb(${base.join()})`; g.beginPath(); g.arc(X + S / 2, Y + S / 2, S * 0.3, 0, 7); g.fill(); g.globalAlpha = 1
    }
  }
}

/* Franges : les fils de chaîne noués par petits groupes. */
export function drawFringe(cv: HTMLCanvasElement, cssW: number, cssH: number, dpr: number) {
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr); cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'
  const g = cv.getContext('2d')!, n = 17, w = cssW / n; g.scale(dpr, dpr); g.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * w, ky = 17 + hash(i, 3) * 4, len = cssH - 12 - hash(i, 5) * 16, sw = (hash(i, 9) - 0.5) * 7
    for (let j = 0; j < 8; j++) {
      const u = (j + 0.5) / 8 - 0.5, tone = 0.82 + hash(i * 9 + j, 1) * 0.26, c = `rgb(${236 * tone},${222 * tone},${196 * tone})`
      g.strokeStyle = c; g.lineWidth = 1.7; g.beginPath(); g.moveTo(cx + u * w * 0.96, 0); g.quadraticCurveTo(cx + u * w * 0.5, ky * 0.6, cx + u * 5, ky); g.stroke()
      g.beginPath(); g.moveTo(cx + u * 5, ky + 3); g.bezierCurveTo(cx + u * 13, ky + 16, cx + u * 15 + sw * 0.4, ky + 40, cx + u * 14 + sw + (hash(i * 7 + j, 2) - 0.5) * 3, len - hash(i + j * 5, 8) * 9); g.stroke()
    }
    const k = g.createRadialGradient(cx - 1.5, ky - 2, 0.5, cx, ky, 6.5); k.addColorStop(0, '#fff3dc'); k.addColorStop(0.6, '#d9c6a2'); k.addColorStop(1, '#9b845f'); g.fillStyle = k; g.beginPath(); g.ellipse(cx, ky, 5.4, 4.6, 0, 0, 7); g.fill()
  }
}
