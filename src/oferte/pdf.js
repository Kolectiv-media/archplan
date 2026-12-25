// PDF cu text real (se poate căuta și copia), în forma ofertei Studio Office Kolectiv
import { eur, nrf, zi } from './calcul.js'
import { BIROU } from './birou.js'
import regular from './assets/Barlow-Regular.ttf?url'
import bold from './assets/Barlow-Bold.ttf?url'
import cond from './assets/BarlowCondensed-Bold.ttf?url'
import logo from './assets/logo.jpg?url'

const b64 = async u => { const r = await fetch(u); if (!r.ok) throw new Error('resursă ' + r.status); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) }
export const numeFisier = o => `Oferta ${o.nr} ${o.beneficiar}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w .-]/g, ' ').replace(/\s+/g, ' ').trim() + '.pdf'

export async function facePdf(o) {
  const [{ jsPDF }, fr, fb, fc, im] = await Promise.all([import('jspdf'), b64(regular), b64(bold), b64(cond), b64(logo)])
  const p = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  for (const [n, d, f, s] of [['r.ttf', fr, 'B', 'normal'], ['b.ttf', fb, 'B', 'bold'], ['c.ttf', fc, 'C', 'bold']]) { p.addFileToVFS(n, d); p.addFont(n, f, s) }
  p.setProperties({ title: `Oferta ${o.nr}`, author: BIROU.nume })
  const L = 14, R = 196, RO = [204, 34, 34], GR = [95, 95, 95], NE = [26, 26, 26]
  let y = 14
  const F = (s, c = NE, f = 'B', st = 'normal') => { p.setFont(f, st); p.setFontSize(s); p.setTextColor(...c) }
  const T = (t, x, yy, a = 'left') => p.text(String(t), x, yy, { align: a })
  const rup = (t, w) => p.splitTextToSize(String(t || ''), w)
  const loc = h => { if (y + h > 278) { p.addPage(); y = 18; return true } return false }

  p.addImage(im, 'JPEG', L, y, 62, 10.2)
  F(8, GR); T(BIROU.cod, L, y + 14.5); T(BIROU.sediu, L, y + 18.3)
  F(8.5); T(BIROU.tel.join('  |  '), R, y + 4, 'right'); T(BIROU.email, R, y + 8.4, 'right')
  F(8.5, RO, 'B', 'bold'); p.textWithLink(BIROU.site, R - p.getTextWidth(BIROU.site), y + 12.8, { url: 'https://' + BIROU.site })
  y += 23; p.setDrawColor(...RO); p.setLineWidth(0.6); p.line(L, y, R, y); y += 9
  F(17, NE, 'C', 'bold'); T('COTAȚIE SERVICII PROIECTARE', 105, y, 'center'); y += 8

  const meta = [['Nr. ofertă', o.nr], ['Beneficiar', o.beneficiar], ['Data', zi(o.data)], ['Proiect', o.proiect], ['Valabilă până la', zi(o.pana) || '–'], ['Amplasament', o.amplasament || '–'], ...(o.sup ? [['Suprafață desfășurată', nrf(o.sup) + ' m²']] : [])]
  p.setLineWidth(0.2)
  for (let i = 0; i < meta.length; i += 2) {
    F(9.5, NE, 'B', 'bold'); const per = [meta[i], meta[i + 1]].map(m => m ? rup(m[1], 52) : []), h = Math.max(...per.map(x => x.length)) * 4.2 + 2.6
    loc(h); per.forEach((t, k) => { if (!t.length) return; const x = k ? 108 : L; F(9, GR); T(meta[i + k][0], x, y + 3.6); F(9.5, NE, 'B', 'bold'); p.text(t, x + 36, y + 3.6); p.setDrawColor(225, 225, 225); p.line(x, y + h - 0.6, x + 88, y + h - 0.6) })
    y += h
  }
  y += 5
  const X = { nr: L + 2, s: L + 9, d: 60, c: 139, um: 142, p: 173, t: R - 2 }
  const cap = () => { p.setFillColor(...RO); p.rect(L, y, R - L, 7.5, 'F'); F(8.5, [255, 255, 255], 'B', 'bold'); T('Nr', X.nr, y + 5); T('Serviciu', X.s, y + 5); T('Descriere', X.d, y + 5); T('Cant.', X.c, y + 5, 'right'); T('UM', X.um, y + 5); T('Preț unitar', X.p, y + 5, 'right'); T('Total', X.t, y + 5, 'right'); y += 7.5 }
  cap()
  o.linii.forEach((l, i) => {
    F(9.5, NE, 'B', 'bold'); const a = rup(l.s, 40); F(9); const b = rup(l.d, 64), h = Math.max(a.length, b.length) * 4.1 + 3.4
    if (loc(h)) cap()
    if (i % 2) { p.setFillColor(247, 247, 247); p.rect(L, y, R - L, h, 'F') }
    const yy = y + 4.6
    F(9, GR); T(i + 1, X.nr, yy); F(9.5, NE, 'B', 'bold'); p.text(a, X.s, yy); F(9); p.text(b, X.d, yy); T(nrf(l.cant), X.c, yy, 'right'); T(l.um, X.um, yy)
    const pr = eur(l.pret); F(9, l.mod === 'gratuit' ? GR : NE); T(pr, X.p, yy, 'right')
    if (l.mod === 'gratuit' && l.pret) { p.setDrawColor(...GR); p.line(X.p - p.getTextWidth(pr), yy - 1.1, X.p, yy - 1.1) }
    F(9.5, l.mod === 'normal' ? NE : RO, 'B', 'bold'); T(l.mod === 'gratuit' ? 'Gratuit' : eur(l.total), X.t, yy, 'right')
    p.setDrawColor(230, 230, 230); p.line(L, y + h, R, y + h); y += h
  })
  y += 5; loc(20)
  p.setDrawColor(...NE); p.setLineWidth(0.5); p.line(120, y, R, y); F(16, NE, 'C', 'bold'); T('TOTAL', 122, y + 7.5); F(16, RO, 'C', 'bold'); T(eur(o.total), R - 2, y + 7.5, 'right'); y += 12
  if (o.tva) { F(8.5, GR); T(o.tva, R - 2, y, 'right'); y += 5 }
  y += 3
  if (o.bonus) { F(9.5); const t = rup('Bonus: ' + o.bonus, 172), h = t.length * 4.3 + 4; loc(h); p.setFillColor(255, 249, 228); p.rect(L, y, R - L, h, 'F'); p.setFillColor(221, 201, 106); p.rect(L, y, 1, h, 'F'); p.text(t, L + 4, y + 5); y += h + 5 }
  if (o.nota) { F(8.5, GR); const t = rup(o.nota, R - L); for (const r of t) { loc(4.2); F(8.5, GR); T(r, L, y + 3); y += 4 } }
  const n = p.getNumberOfPages()
  for (let i = 1; i <= n; i++) { p.setPage(i); p.setDrawColor(215, 215, 215); p.setLineWidth(0.2); p.line(L, 285, R, 285); F(8, GR); T(`Oferta ${o.nr}`, L, 289.5); T(BIROU.site, 105, 289.5, 'center'); T(n > 1 ? `Pagina ${i} din ${n}` : BIROU.email, R, 289.5, 'right') }
  return new File([p.output('blob')], numeFisier(o), { type: 'application/pdf' })
}
export const descarca = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000) }
