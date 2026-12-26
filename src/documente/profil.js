// Profil transversal tip al unei străzi, desenat la scară din lista de elemente, de la stânga la dreapta
// 1 m = 100 unități SVG. Fără importuri.
export const ELEMENTE = {
  banda: { l: 'Bandă de circulație', w: '3,00', car: 1 }, parcare: { l: 'Parcare', w: '2,50', car: 1 }, trotuar: { l: 'Trotuar', w: '1,50' }, verde: { l: 'Spațiu verde', w: '1,50' },
  bici: { l: 'Pistă pentru biciclete', w: '1,50' }, acost: { l: 'Acostament', w: '0,75', jos: 1 }, sant: { l: 'Șanț', w: '1,20', jos: 1 }, rigola: { l: 'Rigolă', w: '0,50', jos: 1 }, mediana: { l: 'Zonă mediană', w: '1,50', car: 1 }, siguranta: { l: 'Zonă de siguranță', w: '0,50' } }
const nr = x => { const s = String(x ?? '').trim().replace(/\s/g, '').replace(',', '.'); return parseFloat(s) }
const f = n => n.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const r1 = n => Math.round(n * 10) / 10

export function profil(D) {
  const E = D.el.map(e => ({ ...e, m: nr(e.w) })).filter(e => ELEMENTE[e.t] && e.m > 0); if (!E.length) return null
  let x = 0; for (const e of E) { e.a = x; x += e.m * 100; e.b = x; e.car = !!ELEMENTE[e.t].car; e.nume = (e.n || ELEMENTE[e.t].l).trim() }
  const W = x, tot = W / 100, ci = E.findIndex(e => e.car), cj = E.length - 1 - [...E].reverse().findIndex(e => e.car), are = ci >= 0, ca = are ? E[ci].a : W / 2, cb = are ? E[cj].b : W / 2, bn = E.filter(e => e.t === 'banda'), ax = bn.length ? (bn[0].a + bn[bn.length - 1].b) / 2 : (ca + cb) / 2 // axul: mijlocul benzilor, fără parcare
  const pc = nr(D.panta) || 2.5, pt = 2, B = 15, y = X => X >= ca && X <= cb ? Math.abs(X - ax) * pc / 100 : X < ca ? y(ca) - (ca - X) * 0 : y(cb) // cota carosabilului
  const st = are ? y(ca) : 0, dr = are ? y(cb) : 0
  const sus = X => X <= ca ? st - B - (ca - X) * pt / 100 : dr - B - (X - cb) * pt / 100
  const ML = 150, MR = 150, S = [], T = [], p = s => S.push(s)
  const FS = 24, text = (X, Y, s, o = {}) => T.push(`<text x="${r1(X)}" y="${r1(Y)}" font-size="${o.s || FS}" text-anchor="${o.a || 'middle'}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke" fill="${o.c || '#222'}"${o.b ? ' font-weight="700"' : ''}${o.r ? ` transform="rotate(${o.r} ${r1(X)} ${r1(Y)})"` : ''}>${esc(s)}</text>`)
  const poly = (pts, fill, extra = '') => p(`<polygon points="${pts.map(q => q.map(r1).join(',')).join(' ')}" fill="${fill}" ${extra}/>`)
  const lin = (x1, y1, x2, y2, o = '') => p(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="#222" stroke-width="2" ${o}/>`)
  const TER = 105 // adâncimea terenului desenat
  // terenul
  const cotaS = E.length && !E[0].car ? (ELEMENTE[E[0].t].jos ? st : sus(0)) : st, u = E[E.length - 1], cotaD = !u.car ? (ELEMENTE[u.t].jos ? dr : sus(W)) : dr
  poly([[-ML + 20, cotaS], [0, cotaS], [0, TER], [-ML + 20, TER]], 'url(#pam)'); poly([[W, cotaD], [W + MR - 20, cotaD], [W + MR - 20, TER], [W, TER]], 'url(#pam)')
  lin(-ML + 20, cotaS, 0, cotaS, 'stroke-width="3"'); lin(W, cotaD, W + MR - 20, cotaD, 'stroke-width="3"')
  const strat = (a, b, ya, yb, g) => { let c = 0; for (const [h, fill] of g) { poly([[a, ya + c], [b, yb + c], [b, yb + c + h], [a, ya + c + h]], fill, 'stroke="#222" stroke-width="1"'); c += h } poly([[a, ya + c], [b, yb + c], [b, TER], [a, TER]], 'url(#pam)') }
  const ASF = [[10, '#4a4d52'], [20, 'url(#spa)'], [25, 'url(#bal)']], PAV = [[6, '#c9b8a0'], [5, '#e9dcbc'], [15, 'url(#bal)']], VER = [[22, '#8a6a4a']]
  for (const e of E) {
    const j = ELEMENTE[e.t].jos, c = (e.a + e.b) / 2
    if (e.t === 'mediana') { const k = y(ax); strat(e.a, e.b, y(e.a) - B, y(e.b) - B, VER); poly([[e.a, y(e.a) - B], [e.a + 12, y(e.a) - B], [e.a + 12, y(e.a) + 15], [e.a, y(e.a) + 15]], '#b9bcc0', 'stroke="#222"'); poly([[e.b - 12, y(e.b) - B], [e.b, y(e.b) - B], [e.b, y(e.b) + 15], [e.b - 12, y(e.b) + 15]], '#b9bcc0', 'stroke="#222"'); iarba(e.a + 14, e.b - 14, X => y(X) - B); e.y = k - B }
    else if (e.car) { if (e.a < ax && e.b > ax) { strat(e.a, ax, y(e.a), y(ax), ASF); strat(ax, e.b, y(ax), y(e.b), ASF) } else strat(e.a, e.b, y(e.a), y(e.b), ASF); e.y = y(c) }
    else { const Y = X => j ? (X <= ca ? st : dr) : sus(X)
      if (e.t === 'sant') { const h = Math.min(60, e.m * 40), k = (e.b - e.a) * .3, q = Y(c); poly([[e.a, q], [e.a + k, q + h], [e.b - k, q + h], [e.b, q], [e.b, TER], [e.a, TER]], 'url(#pam)'); p(`<polyline points="${e.a},${r1(q)} ${r1(e.a + k)},${r1(q + h)} ${r1(e.b - k)},${r1(q + h)} ${e.b},${r1(q)}" fill="none" stroke="#5f8f3e" stroke-width="7"/>`) }
      else if (e.t === 'rigola') { const q = Y(c); poly([[e.a, q], [c, q + 9], [e.b, q], [e.b, q + 24], [e.a, q + 24]], '#b9bcc0', 'stroke="#222" stroke-width="1.5"'); poly([[e.a, q + 24], [e.b, q + 24], [e.b, TER], [e.a, TER]], 'url(#pam)') }
      else strat(e.a, e.b, Y(e.a), Y(e.b), e.t === 'acost' ? [[25, 'url(#bal)']] : e.t === 'bici' ? [[7, '#a8493c'], [18, 'url(#bal)']] : e.t === 'verde' ? VER : PAV)
      if (e.t === 'verde') iarba(e.a, e.b, Y); e.y = Y(c) } }
  // borduri la marginea carosabilului
  const bord = (X, d, yy) => poly([[X, yy - B], [X + d * 15, yy - B], [X + d * 15, yy + 18], [X, yy + 18]], '#d5d7da', 'stroke="#222" stroke-width="1.5"')
  if (ci > 0 && !ELEMENTE[E[ci - 1].t].jos) bord(ca, -1, st); if (are && cj < E.length - 1 && !ELEMENTE[E[cj + 1].t].jos) bord(cb, 1, dr)
  function iarba(a, b, Y) { let d = ''; for (let X = a + 3; X < b - 2; X += 7) d += `M${r1(X)} ${r1(Y(X))}l${(X * 7 % 5) - 2} -${8 + X * 3 % 6}`; p(`<path d="${d}" stroke="#5f8f3e" stroke-width="2.5" fill="none"/>`) }

  // siluete
  const om = (X, Y, h, c) => { const k = h / 175; p(`<g transform="translate(${r1(X)} ${r1(Y)}) scale(${k})" fill="${c}"><circle cx="0" cy="-161" r="12"/><path d="M-17-145Q0-152 17-145L22-88 15-86 12-122 11-80 9 0H1L0-74-1 0H-9L-11-80-12-122-15-86-22-88Z"/></g>`) }
  const auto = (X, Y, spate, c) => p(`<g transform="translate(${r1(X)} ${r1(Y)})"><rect x="-80" y="-30" width="24" height="30" rx="5" fill="#222"/><rect x="56" y="-30" width="24" height="30" rx="5" fill="#222"/><path d="M-88-24V-70Q-88-84-76-88L-60-134Q-56-146-42-146H42Q56-146 60-134L76-88Q88-84 88-70V-24Q88-18 80-18H-80Q-88-18-88-24Z" fill="${c}" stroke="#222" stroke-width="2.5"/><path d="M-66-90L-52-130Q-50-136-42-136H42Q50-136 52-130L66-90Z" fill="#d6e4ec" stroke="#222" stroke-width="2"/><rect x="-80" y="-74" width="26" height="13" rx="5" fill="${spate ? '#c22' : '#fff4c2'}" stroke="#222"/><rect x="54" y="-74" width="26" height="13" rx="5" fill="${spate ? '#c22' : '#fff4c2'}" stroke="#222"/><rect x="-24" y="-50" width="48" height="13" fill="#fff" stroke="#222"/><path d="M-98-92h11v10h-11zM87-92h11v10h-11z" fill="${c}" stroke="#222"/></g>`)
  const pom = (X, Y, l) => { const R = Math.max(55, Math.min(125, l)), h = 250 + R; p(`<g transform="translate(${r1(X)} ${r1(Y)})"><path d="M-7 4L-4-${r1(h + R * .2)}H4L7 4Z" fill="#7a5a3c"/><g fill="#8fb56a" stroke="#5f8f3e" stroke-width="2"><circle cx="${-R * .45}" cy="${-h}" r="${R * .62}"/><circle cx="${R * .45}" cy="${-h - 5}" r="${R * .6}"/><circle cx="0" cy="${-h - R * .6}" r="${R * .66}"/></g><circle cx="0" cy="${-h - R * .1}" r="${R * .55}" fill="#8fb56a"/></g>`) }
  const bici = (X, Y) => { p(`<g transform="translate(${r1(X)} ${r1(Y)})" stroke="#222" fill="none"><ellipse cx="0" cy="-34" rx="4" ry="34" stroke-width="5"/><path d="M0-62V-104M-27-106H27" stroke-width="5"/></g>`); p(`<g transform="translate(${r1(X)} ${r1(Y - 16)})" fill="#3f5d7a"><circle cx="0" cy="-159" r="12"/><path d="M-18-142Q0-150 18-142L27-92 20-88 12-112V-72L15-22H7L1-66H-1L-7-22H-15L-12-72V-112L-20-88-27-92Z"/></g>`) }
  const lampa = (X, Y, d) => p(`<g transform="translate(${r1(X)} ${r1(Y)})" stroke="#444" fill="none"><path d="M0 0V-560Q0-590 ${d * 30}-592H${d * 95}" stroke-width="7"/><path d="M${d * 70}-590H${d * 118}" stroke-width="13"/></g>`)
  const CUL = ['#c9ced3', '#8fa6b8', '#e4e0d8', '#6f7f8c']; let k = 0, lp = 0
  for (const e of E) { const c = (e.a + e.b) / 2, w = e.b - e.a
    if (e.t === 'verde' && w >= 75) pom(c, sus(c), w * .8 + 20)
    if (e.t === 'mediana' && w >= 100) pom(c, y(c) - B, w * .6 + 20)
    if ((e.t === 'banda' && w >= 220 || e.t === 'parcare' && w >= 190) && D.masini !== false) auto(c, e.y + 2, e.sens ? e.sens === 'dus' : c > ax, CUL[k++ % 4])
    if (e.t === 'trotuar' && D.oameni !== false) { om(w > 170 ? c - w * .18 : c, sus(c), 174, '#5c6670'); if (w > 170) om(c + w * .2, sus(c), 164, '#96705a') }
    if (e.t === 'bici' && w >= 90) bici(c, sus(c)) }
  if (D.stalpi !== false) { const i = E.findIndex((e, j) => j < ci && ['verde', 'trotuar', 'siguranta'].includes(e.t) && E[j + 1]?.car); if (i >= 0) { lampa(E[i].b - 30, sus(E[i].b - 30), 1); lp = 1 } }

  // limite de proprietate și ax
  const TOP = -640
  for (const [X, d, yy] of [[0, -1, cotaS], [W, 1, cotaD]]) { p(`<line x1="${X}" y1="${TOP + 90}" x2="${X}" y2="${TER + 12}" stroke="#c22" stroke-width="3" stroke-dasharray="26 8 5 8"/>`); text(X + d * 14 + (d > 0 ? 18 : 0), -330, 'limita de proprietate', { r: -90, c: '#c22', s: 22 })
    p(`<g transform="translate(${X + d * 60} ${r1(yy)})" stroke="#555" stroke-width="4"><path d="M${d * 0} 0V-150M${d * 55} 0V-150" /><path d="M${-d * 45}-140H${d * 70}M${-d * 45}-30H${d * 70}" stroke-width="3"/></g>`) }
  if (are) { p(`<line x1="${r1(ax)}" y1="${TOP + 60}" x2="${r1(ax)}" y2="${TER + 470}" stroke="#1f3a5f" stroke-width="2.5" stroke-dasharray="34 8 6 8"/>`); text(ax, TOP + 45, 'AX DRUM', { b: 1, c: '#1f3a5f', s: 24 }) }
  // pante
  const panta = (a, b, Y, v) => { const c = (a + b) / 2, d = b > a ? 1 : -1, l = Math.min(38, Math.abs(b - a) * .3); p(`<path d="M${r1(c - d * l)} ${r1(Y)}H${r1(c + d * l)}m${-d * 12}-6l${d * 12} 6l${-d * 12} 6" stroke="#222" stroke-width="2.5" fill="none"/>`); text(c, Y - 8, v.toLocaleString('ro-RO') + ' %', { s: 20 }) }
  if (are && cb - ca > 250) { panta(ax, ca, TER - 6 + 40, pc); panta(ax, cb, TER - 6 + 40, pc) }
  for (const e of E) if (['trotuar', 'bici'].includes(e.t) && e.m >= 1) panta(...(e.b <= ca ? [e.a, e.b] : [e.b, e.a]), TER + 34, pt)

  // denumiri și cote
  const cota = (a, b, Y, s, o = {}) => { lin(a - 14, Y, b + 14, Y); for (const X of [a, b]) { lin(X, Y - 16, X, Y + 12); lin(X - 9, Y + 9, X + 9, Y - 9, 'stroke-width="4"') } text((a + b) / 2, Y - 10, s, { s: b - a < 62 ? 19 : FS, ...o }) }
  let Y = TER + 78, inalt = 0
  for (const e of E) { const w = e.b - e.a, c = (e.a + e.b) / 2, s = 22
    if (w < 95) { text(c + 7, Y - 4, e.nume, { r: -90, a: 'end', s }); inalt = Math.max(inalt, e.nume.length * 11) }
    else { const R = ['']; for (const q of e.nume.split(' ')) { const t = (R[R.length - 1] + ' ' + q).trim(); if (t.length * 11 > w - 8 && R[R.length - 1]) R.push(q); else R[R.length - 1] = t } R.forEach((t, i) => text(c, Y + 18 + i * 25, t, { s })); inalt = Math.max(inalt, R.length * 25 + 12) } }
  Y += inalt + 42; for (const X of [0, ...E.map(e => e.b)]) lin(X, TER + 58, X, Y - 16, 'stroke-width="1" stroke-opacity=".35"')
  for (const e of E) cota(e.a, e.b, Y, f(e.m)); Y += 62
  if (are && (ci > 0 || cj < E.length - 1)) { if (ci > 1 || ci === 1) cota(0, ca, Y, f(ca / 100)); cota(ca, cb, Y, `${E.some(e => e.t === 'parcare') ? 'Carosabil și parcare' : 'Carosabil'} ${f((cb - ca) / 100)}`, { b: 1 }); if (cb < W) cota(cb, W, Y, f((W - cb) / 100)); Y += 62 }
  if (are) { cota(0, ax, Y, `${f(ax / 100)} până la ax`); cota(ax, W, Y, `${f((W - ax) / 100)} până la ax`); Y += 62 }
  cota(0, W, Y, `Între limitele de proprietate ${f(tot)} m`, { b: 1, s: 28 })
  const yax = Y
  for (let i = 0; i < S.length; i++) if (S[i].includes('#1f3a5f')) S[i] = S[i].replace(/y2="[^"]+"/, `y2="${Y - 50}"`)
  const vw = Math.max(W + ML + MR, 1000), vx = W / 2 - vw / 2, vy = TOP - 90, scara = tot + 3 <= 26 ? 100 : 200
  text(W / 2, vy + 48, D.titlu || 'Profil transversal tip', { b: 1, s: 40 }); text(W / 2, vy + 84, [D.strada, `scara 1:${scara}`].filter(Boolean).join(', '), { s: 26, c: '#555' })
  const vh = yax + 40 - vy
  return { W: tot, scara, vw, vh, lat: vw / 100, svg: font => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r1(vx)} ${r1(vy)} ${r1(vw)} ${r1(vh)}" width="${r1(vw)}" height="${r1(vh)}" font-family="Barlow,Calibri,sans-serif"><defs>${font ? `<style>${font}</style>` : ''}<pattern id="pam" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="26" height="26" fill="#efe6d8"/><path d="M0 0V26M7 0V26" stroke="#a08c6c" stroke-width="1.6"/></pattern><pattern id="spa" width="22" height="20" patternUnits="userSpaceOnUse"><rect width="22" height="20" fill="#c4c4c0"/><path d="M2 8l6-6 7 4-3 7-8 2zM13 16l5-5 4 5-5 4z" fill="#9a9a96" stroke="#6b6b68"/></pattern><pattern id="bal" width="16" height="14" patternUnits="userSpaceOnUse"><rect width="16" height="14" fill="#e2dccb"/><circle cx="4" cy="4" r="2.6" fill="#b5ab92"/><circle cx="12" cy="10" r="3" fill="#a89d82"/></pattern></defs><rect x="${r1(vx)}" y="${r1(vy)}" width="${r1(vw)}" height="${r1(vh)}" fill="#fff"/>${S.join('')}${T.join('')}</svg>` }
}
