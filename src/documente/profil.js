// Profil transversal tip, pe planșă A3, la scară reală. Unitățile desenului sunt milimetri pe hârtie.
import { OAMENI, biciclist, arbore } from './siluete.js'
import { MASINI, masina } from './masini.js'
export const ELEMENTE = {
  trotuar: { l: 'Trotuar', w: '1,50' }, banda: { l: 'Bandă de circulație', s: 'Bandă', w: '3,00', car: 1 }, verde: { l: 'Spațiu verde', w: '1,50' }, bici: { l: 'Pistă biciclete', w: '1,50' }, parcare: { l: 'Parcare', w: '2,50', car: 1 },
  acost: { l: 'Acostament', w: '0,75', jos: 1 }, sant: { l: 'Șanț', w: '1,20', jos: 1 }, rigola: { l: 'Rigolă', w: '0,50', jos: 1 }, mediana: { l: 'Zonă mediană', w: '1,50', car: 1 }, siguranta: { l: 'Zonă de siguranță', w: '0,50' } }
// Straturile propuse sunt orientative; cele reale vin din proiectul de drum. „material | grosime în cm”
export const STRATURI = {
  carosabil: 'Strat de uzură, mixtură asfaltică | 4\nStrat de legătură, mixtură asfaltică | 6\nStrat de bază din piatră spartă | 20\nStrat de fundație din balast | 30\nStrat de formă | 10',
  trotuar: 'Pavele din beton | 6\nPat de nisip | 4\nFundație din balast | 15', bici: 'Strat de uzură, mixtură asfaltică | 4\nStrat din beton | 10\nFundație din balast | 15', siguranta: 'Pavele din beton | 6\nPat de nisip | 4\nFundație din balast | 15',
  verde: 'Pământ vegetal | 25', mediana: 'Pământ vegetal | 25', acost: 'Balast compactat | 25', rigola: 'Rigolă prefabricată din beton | 15\nPat din beton | 10', sant: '' }
export const NUME_STRAT = { carosabil: 'Carosabil și parcare', trotuar: 'Trotuar', bici: 'Pistă biciclete', siguranta: 'Zonă de siguranță', verde: 'Spațiu verde', mediana: 'Zonă mediană', acost: 'Acostament', rigola: 'Rigolă' }
export const cheieStrat = t => ['banda', 'parcare'].includes(t) ? 'carosabil' : t
const el = s => s.split(' ').map(x => { const [t, w] = x.split(':'); return { t, w: w.replace('.', ','), n: '' } })
export const MODELE = { 'Stradă locală, 9 m': el('trotuar:1.50 banda:3.00 banda:3.00 trotuar:1.50'), 'Cu parcare și pistă, 16 m': el('trotuar:1.50 verde:1.50 banda:3.00 banda:3.00 parcare:2.50 verde:1.00 bici:1.50 trotuar:2.00'), 'Drum rural, 9,15 m': el('sant:1.20 acost:0.75 banda:2.75 banda:2.75 rigola:0.50 trotuar:1.20') }
export const profilNou = (n = 1) => ({ nume: 'Profil ' + n, strada: '', st: '', dr: '', scara: 'auto', panta: '2,5', pt: '1', stalpi: 'ambele', siluete: true, ax: true, bord: true, nota: '', el: MODELE['Stradă locală, 9 m'].map(e => ({ ...e })), str: {} })
export const citesteProf = d => (d ? Object.values(d) : []).map(p => ({ ...profilNou(), ...p, el: Object.values(p.el || {}).map(e => ({ t: 'banda', w: '', n: '', ...e })), str: p.str || {} }))
export const nr = x => parseFloat(String(x ?? '').trim().replace(/\s/g, '').replace(',', '.'))
export const straturi = (D, k) => String(D.str?.[k] ?? STRATURI[k] ?? '').split('\n').map(r => { const [m, g] = r.split('|'); return { m: (m || '').trim(), g: nr(g) } }).filter(x => x.m)
export const latime = D => D.el.reduce((t, e) => t + (nr(e.w) || 0), 0)
const f = n => n.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), r2 = n => Math.round(n * 100) / 100

export function profil(D) {
  const tot = latime(D); if (!(tot > 0)) return null
  const s = { '1:50': 50, '1:100': 100, '1:200': 200 }[D.scara], A3 = [420, 297], A4 = [297, 210]
  // cea mai mare scară care încape, pe foaia cea mai mică
  const V = [[A3, 50], [A4, 100], [A3, 100], [A4, 200], [A3, 200]].filter(v => !s || v[1] === s); let r
  for (const [q, z] of V) { r = deseneaza(D, z, q); if (r.incape) return r } return r
}

function deseneaza(D, scara, FO) {
  const [LF, HF] = FO, mic = LF < 400, XC = LF / 2, areSp = !!(D.stalpi && D.stalpi !== 'fără'), HS = 5.4
  const k = 1000 / scara, E = D.el.map(e => ({ ...e, m: nr(e.w) })).filter(e => ELEMENTE[e.t] && e.m > 0); let x = 0
  for (const e of E) { e.a = x; x += e.m; e.b = x; e.car = !!ELEMENTE[e.t].car; e.jos = !!ELEMENTE[e.t].jos; e.nume = (e.n || '').trim() || ELEMENTE[e.t].l }
  const W = x, ci = E.findIndex(e => e.car), cj = E.length - 1 - [...E].reverse().findIndex(e => e.car), are = ci >= 0, bn = E.filter(e => e.t === 'banda'), ca = are ? E[ci].a : W / 2, cb = are ? E[cj].b : W / 2, ax = bn.length ? (bn[0].a + bn[bn.length - 1].b) / 2 : (ca + cb) / 2
  const jt = mic ? 20 : 24, G = Math.max(jt + 17 + 1.95 * k + (are && cj > ci ? 22 : 9) + (D.st || D.dr ? 32 : 23) + (D.ax === false ? 0 : 9), areSp ? HS * k + 32 : 0), X0 = XC - W * k / 2, X = m => X0 + m * k, Y = h => G - h * k   // h: metri peste cota axului
  const pc = (isFinite(nr(D.panta)) ? nr(D.panta) : 2.5) / 100, pt = (isFinite(nr(D.pt)) ? nr(D.pt) : 1) / 100, B = .15
  const hc = m => -Math.abs(Math.min(cb, Math.max(ca, m)) - ax) * pc, st = are ? hc(ca) : 0, dr = are ? hc(cb) : 0, hs = m => m <= ca ? st + (are ? B : 0) + (ca - m) * pt : dr + (are ? B : 0) + (m - cb) * pt
  const H = (e, m) => e.t === 'mediana' ? hc(m) + B : e.car ? hc(m) : e.jos ? (m <= ca ? st : dr) : hs(m)
  // zona devine layer în fișierul DWG
  let zona = 'TEREN'; const strat = () => { const L = []; L.push = q => Array.prototype.push.call(L, `<g data-l="${zona}">${q}</g>`); return L }
  const F1 = strat(), F2 = strat(), F3 = strat(), N = '#1a1a1a', GR = '#8a8d91'
  const pol = (L, P, fill, sw = .25, c = N) => L.push(`<path d="M${P.map(q => r2(X(q[0])) + ' ' + r2(Y(q[1]))).join('L')}Z" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`)
  const lin = (x1, y1, x2, y2, sw = .2, c = N, d) => F3.push(`<path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" stroke="${c}" stroke-width="${sw}" fill="none"${d ? ` stroke-dasharray="${d}"` : ''}/>`)
  const text = (tx, ty, s, o = {}) => F3.push(`<text x="${r2(tx)}" y="${r2(ty)}" font-size="${o.s || 3}" text-anchor="${o.a || 'middle'}" fill="${o.c || N}"${o.b ? ' font-weight="700"' : ''}${o.r ? ` transform="rotate(${o.r} ${r2(tx)} ${r2(ty)})"` : ''} stroke="#fff" stroke-width=".9" stroke-linejoin="round" paint-order="stroke">${esc(s)}</text>`)
  const lat = (s, m) => s.length * m * .5

  // teren: bandă hașurată sub fiecare element
  const UMP = [m => /asfalt|uzur|legătur|mixtur|bitum/i.test(m), m => /piatr|spart/i.test(m), m => /balast|pietri|agregat/i.test(m), m => /beton|dale/i.test(m), m => /nisip/i.test(m), m => /vegetal|pământ/i.test(m), m => /pavel/i.test(m)], FUM = ['#2b2b2b', 'url(#psp)', 'url(#psb)', 'url(#psc)', 'url(#psn)', 'url(#psv)', '#c9c9c9']
  const umple = m => { const i = [6, 0, 1, 2, 4, 5, 3].find(j => UMP[j](m)); return i === undefined ? 'url(#psn)' : FUM[i] }
  const gros = c => straturi(D, c).reduce((t, s) => t + (s.g > 0 ? s.g : 10) / 100, 0), gc = gros('carosabil'), note = []
  const capete = e => { let a = e.a, b = e.b; return [a, b] }
  const sol = (a, b, ha, hb, g) => pol(F1, [[a, ha], [b, hb], [b, hb - g - .16], [a, ha - g - .16]], 'url(#psol)', 0, 'none')
  const h0 = E.length ? H(E[0], 0) : 0, hW = H(E[E.length - 1], W), ext = Math.min(1.1, 26 / k)
  sol(-ext, 0, h0, h0, .1); sol(W, W + ext, hW, hW, .1); lin(X(-ext), Y(h0), X(0), Y(h0), .5); lin(X(W), Y(hW), X(W + ext), Y(hW), .5)
  const adanc = {}
  const pune = (e, cheie, a, b, seg) => { const S = straturi(D, cheie), g = S.reduce((t, s) => t + (s.g > 0 ? s.g : 10) / 100, 0); for (const [p, q] of seg) sol(p, q, H(e, p), H(e, q), g); let d = 0; for (const s of S) { const t = (s.g > 0 ? s.g : 10) / 100; for (const [p, q] of seg) pol(F2, [[p, H(e, p) - d], [q, H(e, q) - d], [q, H(e, q) - d - t], [p, H(e, p) - d - t]], umple(s.m), .2); d += t } adanc[cheie] = Math.max(adanc[cheie] || 0, g); if (S.length) note.push({ cheie, a, b, e, S }) }
  zona = 'STRATURI'
  if (are) { // carosabilul este o singură structură, evazată la bază
    const S = straturi(D, 'carosabil'), oc = { car: 1 }, h = hc; let d = 0
    pol(F1, [[ca - .45, st - .1], [ax, -.1], [cb + .45, dr - .1], [cb + .75, dr - gc - .2], [ax, -gc - .2], [ca - .75, st - gc - .2]], 'url(#psol)', 0, 'none')
    S.forEach((s, i) => { const t = (s.g > 0 ? s.g : 10) / 100, v = q => q < .3 ? 0 : Math.min(.5, (q - .3) * .8 + .1), e1 = v(d), e2 = v(d + t); pol(F2, [[ca - e1, st - d], [ax, -d], [cb + e1, dr - d], [cb + e2, dr - d - t], [ax, -d - t], [ca - e2, st - d - t]], umple(s.m), .22); d += t })
    adanc.carosabil = gc; if (S.length) note.push({ cheie: 'carosabil', a: ca, b: cb, S, e: null })
  }
  for (const e of E) { const [a, b] = capete(e), c = (a + b) / 2
    if (e.t === 'mediana') { for (const [p, q] of a < ax && b > ax ? [[a, ax], [ax, b]] : [[a, b]]) pol(F2, [[p, H(e, p)], [q, H(e, q)], [q, H(e, q) - .4], [p, H(e, p) - .4]], 'url(#psv)', .2); note.push({ cheie: 'mediana', a, b, e, S: straturi(D, 'mediana') }); for (const [p, s] of [[a, 1], [b, -1]]) pol(F2, [[p, H(e, p) + .01], [p + s * .15, H(e, p) + .01], [p + s * .15, H(e, p) - .3], [p, H(e, p) - .3]], '#b5b8bb', .25) }
    else if (!e.car) {
      if (e.t === 'sant') { const h = H(e, c), g = Math.min(.5, e.m * .35), t = e.m * .3; pol(F1, [[a - .1, h], [a + t, h - g], [b - t, h - g], [b + .1, h], [b + .1, h - .3], [b - t, h - g - .22], [a + t, h - g - .22], [a - .1, h - .3]], 'url(#psol)', 0, 'none'); F3.push(`<path d="M${r2(X(a))} ${r2(Y(h))}L${r2(X(a + t))} ${r2(Y(h - g))}H${r2(X(b - t))}L${r2(X(b))} ${r2(Y(h))}" fill="none" stroke="${N}" stroke-width=".5"/>`) }
      else if (e.t === 'rigola') { const h = H(e, c), S = straturi(D, 'rigola'), g1 = (S[0]?.g || 15) / 100, g2 = S.slice(1).reduce((t, s) => t + (s.g || 10) / 100, 0); sol(a, b, h, h, g1 + g2); pol(F2, [[a, h], [c, h - .08], [b, h], [b, h - g1], [a, h - g1]], '#c9c9c9', .25); if (g2) pol(F2, [[a, h - g1], [b, h - g1], [b, h - g1 - g2], [a, h - g1 - g2]], 'url(#psc)', .2); if (S.length) note.push({ cheie: 'rigola', a, b, e, S }) }
      else pune(e, e.t, a, b, [[a, b]])
      if (e.t === 'verde') F2.push(iarba(e)) } if (e.t === 'mediana') F2.push(iarba(e)) }
  function iarba(e) { let d = ''; for (let m = e.a + .18, i = 0; m < e.b - .12; m += 1.1 / k, i++) d += `M${r2(X(m))} ${r2(Y(H(e, m)))}l${(i % 3 - 1) * .35} -${r2(1 + i * 7 % 4 * .25)}`; return `<path d="${d}" stroke="#4d8f4d" stroke-width=".22" fill="none"/>` }
  zona = 'BORDURI'
  // borduri: mari la carosabil, mici între trotuar, pistă, spațiu verde și la limită
  const BM = [], bordura = (m, s, h, l, t, jos) => { pol(F2, [[m - s * .02, h - t + .02], [m + s * (l + .1), h - t + .02], [m + s * (l + .1), h - t - .12], [m - s * .1, h - t - .12], [m - s * .1, h - t + .08], [m, h - t + .08]], 'url(#psc)', .22); pol(F2, [[m, h], [m + s * l, h], [m + s * l, h - t], [m, h - t]], '#8f9296', .28); BM.push({ m: m + s * l / 2, h: h - t / 2, mare: jos }) }
  if (are) { if (ci > 0 && !E[ci - 1].jos) bordura(ca, -1, st + B, .15, .3, 1); if (cj < E.length - 1 && !E[cj + 1].jos) bordura(cb, 1, dr + B, .15, .3, 1) }
  const tare = t => ['trotuar', 'bici', 'siguranta'].includes(t)
  for (let i = 0; i <= E.length; i++) { const p = E[i - 1], q = E[i]; if (p?.car || q?.car) continue; if (p && q ? p.t !== q.t && !p.jos && !q.jos : tare((p || q)?.t)) { const m = p ? p.b : q.a, e = p || q, s = q ? 1 : -1; bordura(m, s, H(e, m), .1, .2, 0) } }

  zona = 'SILUETE'
  // siluete, în contur
  const GL = r2(.24 * 100 / k), GF = r2(.12 * 100 / k), sil = (m, h, d, c = '#55595e') => F2.push(`<g transform="translate(${r2(X(m))} ${r2(Y(h))}) scale(${r2(k * 100) / 10000})" fill="none" stroke="${c}" stroke-width="${GF}" stroke-linejoin="round" stroke-linecap="round">${d}</g>`)
  const tipuri = Object.keys(MASINI); let sp = 0, km = 0, nb = 0, na = 0
  if (D.siluete !== false) for (const e of E) { const c = (e.a + e.b) / 2, om = (q, i) => sil(e.a + e.m * q, H(e, e.a + e.m * q), OAMENI[i % 4](GF * 1.25))
    if ((e.t === 'verde' || e.t === 'mediana') && e.m >= .75) sil(c, H(e, c), arbore(e.m >= 1.2 ? 430 : 370, e.m >= 1.2 ? 100 : 78, GF * 1.1, ++na), '#6f6455')
    if (e.t === 'trotuar' && e.m >= .8) { if (e.m >= 2.8) { om(.2, sp++); om(.62, 1); om(.77, 3) } else if (e.m >= 1.9) { om(.27, sp++ * 2); om(.74, 1) } else om(e.b <= ca || !are ? .66 : .4, sp++) }
    if (e.t === 'bici' && e.m >= .8) { const b = (q, i) => sil(e.a + e.m * q, H(e, e.a + e.m * q), biciclist(GF * 1.25, i)); if (e.m >= 2) { b(.27, 0); b(.74, 1) } else b(.64, nb++ % 2) }
    if ((e.t === 'banda' && e.m >= 2.2 || e.t === 'parcare' && e.m >= 1.9) && e.v !== 'fara') { const t = MASINI[e.v] ? e.v : tipuri[km++ % 4]; sil(c, H(e, c), masina(t, e.t === 'parcare' ? c > ax : bn.length > 1 ? c > ax : true, GL, GF)) } }

  zona = 'STALPI'
  // stâlpi de iluminat
  const stalp = (m, h, s) => { const x1 = X(m), y1 = Y(h), y2 = Y(h + HS), q = s * k / 20; F2.push(`<path d="M${r2(x1 - .7)} ${r2(y1)}V${r2(y2)}H${r2(x1 + .7)}V${r2(y1)}Z" fill="#fff" stroke="${N}" stroke-width=".25"/><path d="M${r2(x1)} ${r2(y2)}v-5l${r2(q * 9)} -3" fill="none" stroke="${N}" stroke-width=".7"/><path d="M${r2(x1 + q * 8)} ${r2(y2 - 7.200)}l${r2(q * 11)} -3.500q${r2(q * -2)} 5 ${r2(q * -11)} 3.500z" fill="#fff" stroke="${N}" stroke-width=".25"/>`); return [x1, y2, q] }
  const chem = (tx, ty, L, a, px, py) => { const w = Math.max(...L.map(s => lat(s, 3))) + 2, x2 = a === 'end' ? tx - w : tx + w; L.forEach((s, i) => text((tx + x2) / 2, ty + (i ? 4 : -1.2), s)); lin(x2, ty, tx, ty); lin(tx, ty, px, py); const u = Math.atan2(py - ty, px - tx); F3.push(`<path d="M${r2(px)} ${r2(py)}L${r2(px - 2.2 * Math.cos(u - .22))} ${r2(py - 2.2 * Math.sin(u - .22))}L${r2(px - 2.2 * Math.cos(u + .22))} ${r2(py - 2.2 * Math.sin(u + .22))}Z" fill="${N}"/>`) }
  const locS = d => { const L = d < 0 ? E.slice(0, are ? ci : E.length) : E.slice(cj + 1).reverse(), e = L.find(q => !q.jos && q.t !== 'bici') || null; return e && { m: d < 0 ? e.a + .16 : e.b - .16, h: H(e, d < 0 ? e.a : e.b) } }
  for (const [c, d] of [['stânga', -1], ['dreapta', 1]]) if (['ambele', c].includes(D.stalpi)) { const q = locS(d); if (!q) continue; const [x1, y2] = stalp(q.m, q.h, -d); const tx = x1 + d * 9; chem(tx, y2 + 14, [X0 < 58 ? 'Stâlp' : 'Stâlp de iluminat', 'proiectat'], d < 0 ? 'end' : 'start', x1 + d * .7, y2 + 21) }

  zona = 'COTE'
  // pante, pe suprafață
  const sag = (m, d, v, l = 4) => { const xx = X(m), yy = Y(m > ca && m < cb ? hc(m) : hs(m)) - 1.6; F3.push(`<path d="M${r2(xx - d * l)} ${r2(yy)}H${r2(xx + d * l)}" stroke="${N}" stroke-width=".35"/><path d="M${r2(xx + d * l)} ${r2(yy)}l${-d * 2.4} -.7v1.4z" fill="${N}"/>`); text(xx, yy - 1, String(v).replace('.', ',') + ' %', { s: 2.5 }) }
  if (are) { const q = Math.max(.42, 6 / k); if (ax - ca > q * 1.6) sag(ax - q, -1, r2(pc * 100)); if (cb - ax > q * 1.6) sag(ax + q, 1, r2(pc * 100)) }
  for (const e of E) if (['trotuar', 'bici'].includes(e.t) && e.m * k >= 13) { const s = e.b <= ca || !are && e.b <= ax, two = e.t === 'bici' && e.m >= 2 || e.t === 'trotuar' && e.m >= 1.9; sag(e.a + e.m * (two ? .5 : e.t === 'bici' ? .24 : s ? .27 : .78), s ? 1 : -1, r2(pt * 100), Math.min(4, e.m * k * .19)) }

  // cote, deasupra
  const y1 = Y(1.95) - 9, cot = (a, b, yy, sus, jos, o = {}) => { const A = X(a), Z = X(b), l = Z - A, s = o.s || 2.9; lin(A - 1.5, yy, Z + 1.5, yy); for (const q of [A, Z]) { lin(q, yy - 2, q, yy + 2); lin(q - 1, yy + 1, q + 1, yy - 1, .5) }
    if (sus) { if (l < 9) text((A + Z) / 2 + 1, yy - 2, sus, { r: -90, a: 'start', s: 2.6 }); else { const R = ['']; for (const w of sus.split(' ')) { const t = (R[R.length - 1] + ' ' + w).trim(); if (lat(t, s) > l - 1 && R[R.length - 1]) R.push(w); else R[R.length - 1] = t } R.forEach((t, i) => text((A + Z) / 2, yy - 1.3 - (R.length - 1 - i) * 3.2, t, { s, b: o.b })) } } if (jos) text((A + Z) / 2, yy + 3.9, jos, { s: l < 8 ? 2.4 : s, b: o.b }) }
  for (const e of E) { cot(e.a, e.b, y1, X(e.b) - X(e.a) < 26 && e.t === 'banda' && !e.n ? 'Bandă' : e.nume, f(e.m)); }
  for (const m of [0, W]) lin(X(m), y1, X(m), Y(m ? hW : h0), .15, '#555')
  for (const e of E.slice(1)) lin(X(e.a), y1 + 2, X(e.a), y1 + 8, .15, '#555')
  let y2 = y1 - 13; const grup = are && cj > ci; if (grup) { cot(ca, cb, y2, E.some(e => e.t === 'parcare') ? 'Spațiu carosabil și parcare' : 'Spațiu carosabil', f(cb - ca), { b: 1 }) } else y2 = y1
  // sensuri de mers
  const ys = y2 - 9, sens = (m, dus, t) => { const c = X(m), d = dus ? -1 : 1, b = dus ? ys : ys - 9; F3.push(`<path d="M${r2(c - 1.8)} ${r2(b)}v${d * 5}h-2.200l4 ${d * 4} 4-${4}h-2.200v${-d * 5}z" fill="#fff" stroke="${N}" stroke-width=".25"/>`.replace(/4-4h/, `4 ${-d * 4}h`)); if (t) { text(c, ys - 15.5, 'spre', { s: 3 }); text(c, ys - 11.8, t, { s: 3 }) } }
  const areS = bn.length > 0; if (areS) { const tl = bn.filter(e => (e.a + e.b) / 2 < ax), td = bn.filter(e => (e.a + e.b) / 2 > ax), L0 = tl.length ? tl : [], R0 = td.length ? td : bn; const nm = L => L.length && (L[0].a + L[L.length - 1].b) / 2; if (tl.length) { L0.forEach(e => sens((e.a + e.b) / 2, false)); if (D.st) sensT(nm(L0), D.st) } R0.forEach(e => sens((e.a + e.b) / 2, true)); if (D.dr) sensT(nm(R0), D.dr) }
  function sensT(m, t) { text(X(m), ys - 15, 'spre', { s: 3 }); text(X(m), ys - 11.2, t, { s: 3 }) }
  const y3 = ys - (D.st || D.dr ? 23 : 14); if (are && D.ax !== false) { cot(0, ax, y3, '', ''); cot(ax, W, y3, '', ''); text(X(ax / 2), y3 - 1.3, f(ax) + ' până la ax', { s: 2.9 }); text(X((ax + W) / 2), y3 - 1.3, f(W - ax) + ' până la ax', { s: 2.9 }) }
  const y4 = are && D.ax !== false ? y3 - 9 : y3; cot(0, W, y4, '', ''); text(X(W / 2), y4 - 1.5, f(W) + ' m', { s: 3.6, b: 1 })
  for (const m of [0, W]) lin(X(m), y4, X(m), y1, .15, '#555')

  zona = 'NOTE'
  // note cu straturile, legate prin linii
  const bz = Y(Math.min(st, dr, 0)) + (Math.max(.3, ...Object.values(adanc)) + .3) * k + 5, vaz = new Set(), NT = [], MN = 2.9
  for (const n of note) { if (vaz.has(n.cheie) || !n.S.length) continue; vaz.add(n.cheie); const c = n.cheie === 'carosabil' ? n.a + (n.b - n.a) * .3 : (n.a + n.b) / 2, h = n.e ? H(n.e, c) : hc(c); let d = 0; const pct = n.S.map(s => { const t = (s.g > 0 ? s.g : 10) / 100; d += t; return Y(h - d + t / 2) }); NT.push({ m: X(c), y: pct[0], pct, L: n.S.map(s => `${s.m}${s.g > 0 ? `, ${String(s.g).replace('.', ',')} cm` : ''}`) }) }
  if (D.bord !== false) for (const mare of [1, 0]) { const L = BM.filter(b => b.mare === mare), b = mare ? L[L.length - 1] : L[0]; if (b) NT.push({ m: X(b.m), y: Y(b.h), pct: [Y(b.h)], gr: 1, L: [`Bordură prefabricată ${mare ? '15 x 30' : '10 x 20'} cm`, 'pe fundație din beton'] }) }
  NT.sort((a, b) => a.m - b.m); for (const n of NT) { n.w = Math.max(...n.L.map(s => lat(s, MN))) + 3; n.h = n.L.length * 4.6 + 1 }
  // la stânga textul stă în stânga liniei, la dreapta în dreapta ei; fiecare notă coboară sub cele din afara ei
  const asaza = t => { const P = [], pe = (L, s) => { const Q = []; for (const n of L) { const a = s < 0 ? n.m - n.w : n.m, b = a + n.w, y = Math.max(bz, ...Q.filter(q => a < q.b + 4 && b > q.a - 4).map(q => q.y0 + q.h + 5)); Q.push({ ...n, a, b, y0: y }) } P.push(...Q) }; pe(NT.slice(0, t), -1); pe(NT.slice(t).reverse(), 1); return { P, jos: Math.max(bz, ...P.map(q => q.y0 + q.h)), afara: P.reduce((v, q) => v + Math.max(0, 23 - q.a) + Math.max(0, q.b - LF + 13), 0) } }
  let best = asaza(0); for (let t = 1; t <= NT.length; t++) { const q = asaza(t); if (q.afara * 9 + q.jos < best.afara * 9 + best.jos - .01) best = q } const pus = best.P, yy = best.jos
  for (const p of pus) { p.L.forEach((s, i) => { text(p.a + 1.5, p.y0 + i * 4.6 + 3.4, s, { a: 'start', s: MN }); if (!p.gr || !i) lin(p.a, p.y0 + (i + 1) * 4.6, p.b, p.y0 + (i + 1) * 4.6, p.gr ? .35 : .18) }); lin(p.m, p.y, p.m, p.y0 + (p.gr ? 1 : p.L.length) * 4.6, p.gr ? .35 : .2); for (const q of p.pct) F3.push(`<circle cx="${r2(p.m)}" cy="${r2(q)}" r=".55" fill="${N}" stroke="#fff" stroke-width=".2"/>`) }

  zona = 'AX'
  // axul, titlul, nota, chenarul
  if (are) { F2.push(`<path d="M${r2(X(ax))} ${r2(D.ax === false ? y2 - 4 : y3 - 4)}V${r2(Y(-gc) + 7)}" stroke="#d22" stroke-width=".35" stroke-dasharray="7 1.6 1.4 1.6"/>`); text(X(ax) - 1.2, Y(1.95) + 13, 'ax stradă', { r: -90, c: '#d22', s: 3.2, a: 'start' }) }
  zona = 'CHENAR'; text(XC, jt, D.titlu || 'PROFIL TRANSVERSAL TIP', { s: 6.4, b: 1 }); text(XC, jt + 6.6, [D.strada, 'scara 1:' + scara].filter(Boolean).join(', '), { s: 4.2 })
  const nota = String(D.nota || '').split('\n').filter(x => x.trim()); if (nota.length) { const b = HF - 18 - nota.length * 4.6; text(26, b, 'Notă', { a: 'start', s: 3.4, b: 1 }); nota.forEach((s, i) => text(26, b + 5 + i * 4.6, s, { a: 'start', s: 3.2 })) }
  const jos = nota.length ? HF - 27 - nota.length * 4.6 : HF - 14, incape = X0 > (areSp ? 46 : 34) && yy <= jos && best.afara === 0
  const ch = `<path data-l="CHENAR" d="M20 10H${LF - 10}V${HF - 10}H20Z" fill="none" stroke="${N}" stroke-width=".9"/>`
  const pat = (id, w, h, c, extra = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${extra}>${c}</pattern>`
  const defs = pat('psol', 1.6, 1.6, '<rect width="1.6" height="1.6" fill="#eaf5ea"/><path d="M0 0L1.6 1.6M1.6 0L0 1.6" stroke="#5fa86a" stroke-width=".16"/>') + pat('psp', 4.2, 3.6, '<rect width="4.2" height="3.6" fill="#fff"/><path d="M.3 1.200q.3-1 1.400-.9t1 1.100-1.300.9-1.100-1.100zM2.500 2.700q.2-.9 1-.8t.5 1.100-1 .4zM.7 3q.5-.5 1-.1t-.3.500zM3 .6q.4-.4.8 0t-.3.500z" fill="none" stroke="#333" stroke-width=".18"/>') + pat('psb', 3.4, 3, '<rect width="3.400" height="3" fill="#fff"/><g fill="#a55"><circle cx=".6" cy=".7" r=".16"/><circle cx="2.300" cy="1.900" r=".18"/></g><g fill="#555"><circle cx="1.700" cy=".5" r=".12"/><circle cx="2.900" cy=".9" r=".14"/><circle cx="1" cy="2.200" r=".15"/><circle cx="3" cy="2.700" r=".1"/><circle cx="1.500" cy="1.400" r=".1"/></g>') + pat('psc', 1.5, 1.5, '<rect width="1.500" height="1.500" fill="#e4e4e4"/><path d="M0 1.500L1.500 0" stroke="#777" stroke-width=".16"/>') + pat('psn', 1.4, 1.2, '<rect width="1.400" height="1.200" fill="#fbf7ea"/><circle cx=".4" cy=".3" r=".1" fill="#998"/><circle cx="1.100" cy=".9" r=".1" fill="#998"/>') + pat('psv', 2.4, 2, '<rect width="2.400" height="2" fill="#e9dfcf"/><path d="M.3.5h.7M1.400 1.300h.7" stroke="#7a6245" stroke-width=".2"/>')
  return { W, scara, incape, foaie: FO, k, origine: [X(are ? ax : 0), G], svg: font => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LF} ${HF}" width="${LF}" height="${HF}" font-family="ProfilB,Barlow,Calibri,sans-serif"><defs>${font ? `<style>${font}</style>` : ''}${defs}</defs><rect width="${LF}" height="${HF}" fill="#fff"/>${F1.join('')}${F2.join('')}${F3.join('')}${ch}</svg>` }
}
