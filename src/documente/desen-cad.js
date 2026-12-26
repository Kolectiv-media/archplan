// Transformă planșa profilului în entități CAD: polilinii, hașuri și texte, în metri, cu originea în axul străzii
import pc from 'polygon-clipping'
const M0 = [1, 0, 0, 1, 0, 0], inm = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]], ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
const numere = s => (s.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) || []).map(Number)
const matrice = t => { let m = M0; for (const [, f, a] of (t || '').matchAll(/(\w+)\(([^)]*)\)/g)) { const n = numere(a); if (f === 'translate') m = inm(m, [1, 0, 0, 1, n[0], n[1] || 0]); else if (f === 'scale') m = inm(m, [n[0], 0, 0, n[1] ?? n[0], 0, 0]); else if (f === 'rotate') { const u = n[0] * Math.PI / 180, c = Math.cos(u), s = Math.sin(u); m = inm(m, [1, 0, 0, 1, n[1] || 0, n[2] || 0]); m = inm(m, [c, s, -s, c, 0, 0]); m = inm(m, [1, 0, 0, 1, -(n[1] || 0), -(n[2] || 0)]) } } return m }

// Traseul SVG devine polilinii; curbele se împart în segmente scurte
export function trasee(d, m) {
  const R = []; let P = [], x = 0, y = 0, x0 = 0, y0 = 0, px = 0, py = 0; const pune = (a, b) => P.push(ap(m, a, b)), gata = c => { if (P.length > 1) R.push({ p: P, c }); P = [] }, zoom = Math.hypot(m[0], m[1])
  const bez = (x1, y1, x2, y2, x3, y3) => { const l = (Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) * zoom, n = Math.max(3, Math.min(16, Math.ceil(l / .7))); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pune(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3) } px = x2; py = y2; x = x3; y = y3 }
  const arc = (r, mare, sens, X, Y) => { const dx = (x - X) / 2, dy = (y - Y) / 2, q = Math.hypot(dx, dy); r = Math.max(r, q); const h = Math.sqrt(Math.max(0, r * r - q * q)) / (q || 1) * (mare === sens ? -1 : 1), cx = (x + X) / 2 + h * dy, cy = (y + Y) / 2 - h * dx; const a = Math.atan2(y - cy, x - cx); let b = Math.atan2(Y - cy, X - cx) - a; if (sens && b < 0) b += 2 * Math.PI; if (!sens && b > 0) b -= 2 * Math.PI; const n = Math.max(3, Math.ceil(Math.abs(b) / .35)); for (let i = 1; i <= n; i++) pune(cx + r * Math.cos(a + b * i / n), cy + r * Math.sin(a + b * i / n)); x = X; y = Y }
  for (const [, c, a] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = numere(a), C = c.toUpperCase(), rel = c !== C; let i = 0
    if (C === 'Z') { if (P.length) gata(true); x = x0; y = y0; continue }
    do { const ox = rel ? x : 0, oy = rel ? y : 0
      if (C !== 'M' && !P.length) pune(x, y)
      if (C === 'M') { if (!i) gata(false); x = n[i++] + ox; y = n[i++] + oy; if (i === 2) { x0 = x; y0 = y } pune(x, y) }
      else if (C === 'L') { x = n[i++] + ox; y = n[i++] + oy; pune(x, y) } else if (C === 'H') { x = n[i++] + ox; pune(x, y) } else if (C === 'V') { y = n[i++] + oy; pune(x, y) }
      else if (C === 'C') { const q = n.slice(i, i += 6); bez(q[0] + ox, q[1] + oy, q[2] + ox, q[3] + oy, q[4] + ox, q[5] + oy) }
      else if (C === 'S') { const q = n.slice(i, i += 4); bez(2 * x - px, 2 * y - py, q[0] + ox, q[1] + oy, q[2] + ox, q[3] + oy) }
      else if (C === 'Q') { const q = n.slice(i, i += 4), a1 = q[0] + ox, b1 = q[1] + oy, X = q[2] + ox, Y = q[3] + oy; bez(x + 2 / 3 * (a1 - x), y + 2 / 3 * (b1 - y), X + 2 / 3 * (a1 - X), Y + 2 / 3 * (b1 - Y), X, Y) }
      else if (C === 'A') { const q = n.slice(i, i += 7); arc(q[0], q[3], q[4], q[5] + ox, q[6] + oy) } else break
      if (C !== 'C' && C !== 'S') { px = x; py = y }
    } while (i < n.length)
  } gata(false); return R
}
const cutie = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y } return [a, b, c, d] }, atinge = (p, q) => p[0] <= q[2] && q[0] <= p[2] && p[1] <= q[3] && q[1] <= p[3]
const inauntru = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r } return r }
const peMargine = (x, y, p) => { for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j], l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; if (Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) < .02) return true } return false }
// ce rămâne vizibil dintr-o polilinie după ce o suprafață opacă trece peste ea
function ascunde(L, p) {
  const v = L.c ? [...L.p, L.p[0]] : L.p, R = []; let cur = null, taiat = false
  for (let i = 1; i < v.length; i++) { const [a, b] = v[i - 1], [c, d] = v[i], T = [0, 1]
    for (let q = 0, j = p.length - 1; q < p.length; j = q++) { const [e, f] = p[j], [g, h] = p[q], z = (c - a) * (h - f) - (d - b) * (g - e); if (Math.abs(z) < 1e-12) continue; const t = ((e - a) * (h - f) - (f - b) * (g - e)) / z, u = ((e - a) * (d - b) - (f - b) * (c - a)) / z; if (t > 0 && t < 1 && u >= 0 && u <= 1) T.push(t) }
    T.sort((q, w) => q - w)
    for (let q = 1; q < T.length; q++) { const t0 = T[q - 1], t1 = T[q]; if (t1 - t0 < 1e-9) continue; const t = (t0 + t1) / 2, x = a + (c - a) * t, y = b + (d - b) * t, A = [a + (c - a) * t0, b + (d - b) * t0], B = [a + (c - a) * t1, b + (d - b) * t1]
      if (inauntru(x, y, p) && !peMargine(x, y, p)) { taiat = true; cur = null } else { if (!cur) R.push(cur = [A]); if (t0 > 1e-9 && cur.length > 1 && q > 1) cur[cur.length - 1] = B; else cur.push(B) } } }
  if (!taiat) return null
  return R.filter(q => q.reduce((l, z, i) => i ? l + Math.hypot(z[0] - q[i - 1][0], z[1] - q[i - 1][1]) : 0, 0) > .08).map(q => ({ ...L, p: q, c: false, b: cutie(q) }))
}

// Citește desenul și întoarce entitățile, cu y în sus, în metri
export function entitati(R) {
  const svg = R.svg('').replace(/<defs>[\s\S]*?<\/defs>/, ''), [ox, oy] = R.origine, S = [{ m: M0, l: 'CHENAR', s: 'none', w: .2, f: '#000' }]; let L = [], H = [], X = [], prim = true
  const re = /<(\/?)([a-z]+)([^>]*?)(\/?)>([^<]*)/g; let q
  while ((q = re.exec(svg))) { const [, inch, tag, brut, singur, dupa] = q; if (inch) { if (tag === 'g') S.pop(); continue } if (tag === 'svg') continue
    const A = Object.fromEntries([...brut.matchAll(/([\w-]+)="([^"]*)"/g)].map(z => [z[1], z[2]])), T = S[S.length - 1], o = { m: inm(T.m, matrice(A.transform)), l: A['data-l'] || T.l, s: A.stroke || T.s, w: +(A['stroke-width'] ?? T.w), f: A.fill || T.f }
    if (tag === 'g') { if (!singur) S.push(o); continue }
    if (tag === 'rect' && prim) { prim = false; continue }
    if (tag === 'text') { const [x, y] = ap(o.m, +A.x, +A.y); X.push({ x, y, t: dupa.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), h: +A['font-size'], a: A['text-anchor'], r: Math.atan2(o.m[1], o.m[0]), g: A['font-weight'] === '700', l: o.l }); continue }
    let d = A.d; if (tag === 'circle' || tag === 'ellipse') { const cx = +A.cx, cy = +A.cy, rx = +(A.r || A.rx), ry = +(A.r || A.ry), z = .5523; d = `M${cx - rx} ${cy}C${cx - rx} ${cy - ry * z} ${cx - rx * z} ${cy - ry} ${cx} ${cy - ry}C${cx + rx * z} ${cy - ry} ${cx + rx} ${cy - ry * z} ${cx + rx} ${cy}C${cx + rx} ${cy + ry * z} ${cx + rx * z} ${cy + ry} ${cx} ${cy + ry}C${cx - rx * z} ${cy + ry} ${cx - rx} ${cy + ry * z} ${cx - rx} ${cy}Z` }
    if (!d) continue
    const Z = trasee(d, o.m), opac = o.f !== 'none' && !A['fill-opacity'], gr = o.w * Math.hypot(o.m[0], o.m[1])
    if (opac) for (const z of Z) { if (z.p.length < 3) continue; const b = cutie(z.p); L = L.flatMap(e => atinge(e.b, b) ? ascunde(e, z.p) ?? [e] : [e])
      H = H.flatMap(e => { if (!atinge(e.b, b)) return [e]; try { const g = pc.difference(e.g, [[...z.p, z.p[0]]]); return g.length ? [{ ...e, g }] : [] } catch { return [e] } })
      const model = /url\(#(\w+)\)/.exec(o.f)?.[1] || { '#2b2b2b': 'asfalt', '#8f9296': 'bordura', '#1a1a1a': 'plin', '#c9c9c9': 'pavele' }[o.f]; if (model) H.push({ g: [[[...z.p, z.p[0]]]], b, model, l: o.l }) }
    if (o.s !== 'none' && gr > 0) for (const z of Z) L.push({ ...z, b: cutie(z.p), w: gr, l: o.l, ax: !!A['stroke-dasharray'] })
  }
  // siluetele se întrerup în dreptul textelor, ca acestea să rămână lizibile
  for (const t of X) { if (t.r) continue; const w = t.t.length * t.h * .47 + 1.2, a = t.x - (t.a === 'start' ? .6 : t.a === 'end' ? w - .6 : w / 2), p = [[a, t.y - t.h * .8], [a + w, t.y - t.h * .8], [a + w, t.y + t.h * .28], [a, t.y + t.h * .28]], b = cutie(p); L = L.flatMap(e => e.l === 'SILUETE' && atinge(e.b, b) ? ascunde(e, p) ?? [e] : [e]) }
  const u = ([x, y]) => [(x - ox) / R.k, (oy - y) / R.k]
  return { linii: L.map(e => ({ ...e, p: e.p.map(u) })), hasuri: H.map(e => ({ ...e, g: e.g.map(z => z.map(i => i.map(u))) })), texte: X.map(e => { const [x, y] = u([e.x, e.y]); return { ...e, x, y, h: e.h * .7 / R.k, r: -e.r } }) }
}
