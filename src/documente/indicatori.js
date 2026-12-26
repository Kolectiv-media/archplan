// Indicatorii urbanistici: ce permite reglementarea în vigoare, ce propune cea nouă și ce rezultă din construcții
import { num } from './compune.js'
import { STARI } from './ind-date.js'
export * from './ind-date.js'

const n0 = x => num(x) || 0, are = x => isFinite(num(x))
export function indicatori(P) {
  const { v, ind } = P, S = num(v.s_teren), Sb = ind.baza ? S - n0(ind.ced) : S, [NOUA, PAST, DES] = STARI
  const sum = (k, ...s) => ind.c.filter(c => s.includes(c.s)).reduce((t, c) => t + n0(c[k]), 0), hm = (...s) => Math.max(0, ...ind.c.filter(c => s.includes(c.s)).map(c => n0(c.h))) || NaN
  const rh = (...s) => [...new Set(ind.c.filter(c => s.includes(c.s)).map(c => String(c.rh).trim()).filter(Boolean))].join(', ')
  const ex = ind.c.some(c => c.s !== NOUA && (are(c.ac) || are(c.acd))), pr = ind.c.some(c => c.s !== DES && (are(c.ac) || are(c.acd)))
  const acE = ex ? sum('ac', PAST, DES) : 0, adE = ex ? sum('acd', PAST, DES) : 0, ac = pr ? sum('ac', NOUA, PAST) : NaN, ad = pr ? sum('acd', NOUA, PAST) : NaN
  const vz = P.bil.find(b => /spa[țt]ii verzi/i.test(b.n))
  const R = [
    { k: 'pot', l: 'POT (%)', ex: acE / S * 100, vig: num(v.pot_max), nou: num(v.p_pot), rez: ac / Sb * 100, reg: 'max' },
    { k: 'cut', l: 'CUT', ex: adE / S, vig: num(v.cut_max), nou: num(v.p_cut), rez: ad / Sb, reg: 'max' },
    { k: 'ac', l: 'Arie construită (mp)', ex: acE, vig: num(v.pot_max) * Sb / 100, nou: num(v.p_pot) * Sb / 100, rez: ac, reg: 'max' },
    { k: 'ad', l: 'Arie construită desfășurată (mp)', ex: adE, vig: num(v.cut_max) * Sb, nou: num(v.p_cut) * Sb, rez: ad, reg: 'max' },
    { k: 'h', l: 'Înălțime maximă (m)', ex: hm(PAST, DES), vig: num(v.h_max), nou: num(v.p_h), rez: hm(NOUA, PAST), reg: 'max' },
    { k: 'vp', l: 'Spații verzi (%)', ex: num(vz?.ex) / S * 100, vig: num(v.verde_min), nou: num(ind.verde), rez: num(v.p_verde) / Sb * 100, reg: 'min' },
    { k: 'vm', l: 'Spații verzi (mp)', ex: num(vz?.ex), vig: num(v.verde_min) * Sb / 100, nou: num(ind.verde) * Sb / 100, rez: num(v.p_verde), reg: 'min' },
    { k: 'pk', l: 'Locuri de parcare', ex: NaN, vig: num(v.parc_min), nou: NaN, rez: num(ind.parc), reg: 'min' },
    { k: 'rh', l: 'Regim de înălțime', txt: 1, ex: rh(PAST, DES), vig: v.regim_max || '', nou: v.p_rh || '', rez: rh(NOUA, PAST) },
    { k: 'ral', l: 'Retragere față de aliniament', txt: 1, ex: '', vig: v.ret_al ? v.ret_al + ' m' : '', nou: v.p_ral || '', rez: '' },
    { k: 'rlat', l: 'Retrageri laterale', txt: 1, ex: '', vig: v.ret_lat ? v.ret_lat + ' m' : '', nou: v.p_rlat || '', rez: '' },
    { k: 'rsp', l: 'Retragere posterioară', txt: 1, ex: '', vig: v.ret_sp ? v.ret_sp + ' m' : '', nou: v.p_rsp || '', rez: '' }]
  return { S, Sb, ac, ad, acE, adE, R }
}
// Bilanțul: construcțiile vin din listă; spațiile verzi și terenul cedat, din câmpurile lor dacă zona nu e scrisă
export function bilant(P) {
  const I = indicatori(P)
  return P.bil.filter(b => b.n).map(b => /^construc/i.test(b.n) ? { ...b, con: 1, ex: I.acE, pr: isFinite(I.ac) ? I.ac : 0 } : { ...b, pr: are(b.pr) ? b.pr : /spa[țt]ii verzi/i.test(b.n) ? P.v.p_verde || '' : /cedat/i.test(b.n) ? P.ind.ced || '' : '' })
}
export const incadrare = (rez, lim, reg) => !isFinite(rez) || !isFinite(lim) || !reg ? '' : (reg === 'max' ? rez <= lim + 0.005 : rez >= lim - 0.005) ? 'Se încadrează' : reg === 'max' ? 'Depășește' : 'Sub minim'

// ── Preluarea din textul certificatului sau al regulamentului ──
const LIT = { ă: 'a', â: 'a', î: 'i', ș: 's', ş: 's', ț: 't', ţ: 't' }
const simplu = s => s.toLowerCase().replace(/[ăâîșşțţ]/g, c => LIT[c])
const REGIM = /(?:\b\d?s\s?\+\s?)?(?:\bd\s?\+\s?)?\bp(?:\s?\+\s?mz)?(?:\s?\+\s?\d+(?:\s?[-–]\s?\d+)?\s?(?:e\b|etaje?\b)?)?(?:\s?\+\s?\d?\s?(?:m|r|e|er|etr|mansarda)\b)*/gi
export function preiaDinText(text) {
  const brut = String(text || ''), s = simplu(brut), g = {}, multe = []
  const regimuri = [...new Set([...s.matchAll(REGIM)].map(m => m[0]).filter(x => x.includes('+')).map(x => x.replace(/\s/g, '').replace(/etaje?|mansarda/g, m => m[0]).toUpperCase()))]
  const curat = s.replace(REGIM, m => m.includes('+') ? ' '.repeat(m.length) : m)
  const ia = (id, l, re, ok) => { const r = [...new Set([...curat.matchAll(re)].map(m => m[1].replace('.', ',')).filter(x => ok(num(x))))]; if (r.length === 1) g[id] = r[0]; else if (r.length > 1) multe.push(`${l}: ${r.join(' / ')}`) }
  ia('pot_max', 'POT maxim', /\bp\.?\s?o\.?\s?t\b\.?[^\d\n]{0,60}(\d+(?:[.,]\d+)?)\s*%/g, x => x > 0 && x <= 100)
  ia('cut_max', 'CUT maxim', /\bc\.?\s?u\.?\s?t\b\.?[^\d\n]{0,60}(\d+(?:[.,]\d+)?)(?![\d.,]*\s*(?:%|etaj|niv))/g, x => x > 0 && x < 30)
  ia('h_max', 'Înălțime maximă', /(?:inaltime\w*|\bh)\s*(?:\w+\s+){0,4}?(?:maxim\w*|max\b\.?)[^\d\n]{0,50}(\d+(?:[.,]\d+)?)\s*(?:m\b|metri)/g, x => x > 1 && x < 300)
  ia('verde_min', 'Spațiu verde minim', /spati\w* (?:verzi|verde|plantate)[^\d\n]{0,70}(\d+(?:[.,]\d+)?)\s*%/g, x => x > 0 && x <= 100)
  if (regimuri.length === 1) g.regim_max = regimuri[0]; else if (regimuri.length > 1) multe.push('Regim de înălțime: ' + regimuri.join(' / '))
  const T = [...s.matchAll(/(?:utilizari|functiuni|utilizare[a]? functionala)\s*:?\s*(admise|permise|interzise)(\s+cu\s+(?:conditi\w*|restricti\w*))?/g)]
  T.forEach((m, i) => {
    const id = m[1] === 'interzise' ? 'u_int' : m[2] ? 'u_cond' : 'u_adm', a = m.index + m[0].length, b = T[i + 1]?.index ?? s.length
    let c = brut.slice(a, b); const st = simplu(c).search(/\n\s*(?:sectiunea|articolul|art\.?\s*\d|capitolul)\b/); if (st >= 0) c = c.slice(0, st)
    const r = c.replace(/^[\s:.–-]+/, '').split(/\n|;|•|▪/).map(x => x.replace(/^\s*(?:[-–•▪*]|\d+[.)]|[a-z]\))\s*/i, '').replace(/[\s.,]+$/, '').trim()).filter(x => x.length > 2)
    if (r.length && !g[id]) g[id] = r.join('\n')
  })
  return { g, multe }
}

// ── Tabelul Excel, cu formule ──
export async function excel(P) {
  const { default: X } = await import('exceljs'), W = new X.Workbook(), { v, ind } = P, I = indicatori(P), [NOUA, PAST, DES] = STARI
  const K = W.addWorksheet('Indicatori'), D = W.addWorksheet('Date'), U = W.addWorksheet('Utilizări')
  const linie = { style: 'thin', color: { argb: 'FF9A9A9A' } }, bord = { top: linie, left: linie, bottom: linie, right: linie }, plin = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } })
  const cap = r => r.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = plin('FF1F3A5F'); c.border = bord; c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' } })
  const corp = (r, n) => { for (let i = 1; i <= n; i++) { const c = r.getCell(i); c.border = bord; c.alignment = { wrapText: true, vertical: 'top', horizontal: i > 1 ? undefined : 'left' } } }
  const nr = x => isFinite(num(x)) ? num(x) : null, INTRARE = { color: { argb: 'FF0000FF' } }, f = (formula, result) => ({ formula, result: typeof result === 'number' && !isFinite(result) ? '' : result })
  const titlu = (w, t) => { w.getCell('A1').value = t; w.getCell('A1').font = { bold: true, size: 14 } }

  // Date: valorile introduse, albastre; restul se calculează
  titlu(D, 'Date introduse'); D.columns = [{ width: 38 }, { width: 28 }, { width: 18 }, { width: 20 }, { width: 18 }, { width: 14 }]
  D.getCell('A3').value = 'Suprafața terenului (mp)'; D.getCell('B3').value = nr(v.s_teren)
  D.getCell('A4').value = 'Teren cedat (mp)'; D.getCell('B4').value = n0(ind.ced)
  D.getCell('A5').value = 'POT și CUT se raportează la'; D.getCell('B5').value = ind.baza ? 'Terenul rămas după cedare' : 'Terenul inițial'
  D.getCell('B5').dataValidation = { type: 'list', allowBlank: false, formulae: ['"Terenul inițial,Terenul rămas după cedare"'] }
  D.getCell('A6').value = 'Suprafața de calcul (mp)'; D.getCell('B6').value = f('IF(B3="","",IF(B5="Terenul rămas după cedare",B3-B4,B3))', I.Sb)
  ;['B3', 'B4', 'B5'].forEach(c => { D.getCell(c).font = INTRARE }); ['B3', 'B4', 'B6'].forEach(c => { D.getCell(c).numFmt = '#,##0.00' })
  const h = D.getRow(8); h.values = ['Construcția', 'Situația', 'Arie construită (mp)', 'Arie desfășurată pentru CUT (mp)', 'Regim de înălțime', 'Înălțime (m)']; cap(h)
  const a = 9, z = a + Math.max(ind.c.length + 5, 10) - 1
  for (let i = a; i <= z; i++) { const c = ind.c[i - a], r = D.getRow(i); if (c) r.values = [c.n, c.s, nr(c.ac), nr(c.acd), c.rh, nr(c.h)]; corp(r, 6); for (let k = 1; k < 7; k++) r.getCell(k).font = INTRARE
    ;[3, 4, 6].forEach(k => { r.getCell(k).numFmt = '#,##0.00' }); r.getCell(2).dataValidation = { type: 'list', allowBlank: true, formulae: [`"Propusă"`] } }
  // Situațiile conțin virgulă, deci lista vine din celule
  STARI.forEach((s, i) => { D.getCell(`H${a + i}`).value = s }); D.getCell(`H8`).value = 'Situații posibile'; D.getColumn('H').width = 28; for (let i = a; i <= z; i++) D.getCell(`B${i}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`$H$${a}:$H$${a + 2}`] }
  const bh = z + 3, Bz = bilant(P), b0 = bh + 1, bz = bh + Math.max(1, Bz.length)
  D.getCell(`A${bh - 1}`).value = 'Bilanț teritorial'; D.getCell(`A${bh - 1}`).font = { bold: true, size: 12 }; const br = D.getRow(bh); br.values = ['Zona', 'Existent (mp)', 'Existent (%)', 'Propus (mp)', 'Propus (%)']; cap(br)
  Bz.forEach((b, i) => { const q = b0 + i, r = D.getRow(q), con = b.con, e = num(b.ex), p = num(b.pr)
    r.values = [b.n, con ? f(`SUM(C${a}:C${z})-SUMIF(B${a}:B${z},"${NOUA}",C${a}:C${z})`, I.acE) : nr(b.ex), f(`IF(OR($B$3="",B${q}=""),"",B${q}/$B$3*100)`, e / I.S * 100), con ? f(`SUM(C${a}:C${z})-SUMIF(B${a}:B${z},"${DES}",C${a}:C${z})`, p) : nr(b.pr), f(`IF(OR($B$3="",D${q}=""),"",D${q}/$B$3*100)`, p / I.S * 100)]
    corp(r, 5); for (let k = 2; k < 6; k++) r.getCell(k).numFmt = '#,##0.00'; r.getCell(1).font = INTRARE; if (!con) { r.getCell(2).font = INTRARE; r.getCell(4).font = INTRARE } })
  const tE = Bz.reduce((t, b) => t + n0(b.ex), 0), tP = Bz.reduce((t, b) => t + n0(b.pr), 0), tr = D.getRow(bz + 1)
  tr.values = ['Total', f(`SUM(B${b0}:B${bz})`, tE), f(`IF($B$3="","",B${bz + 1}/$B$3*100)`, tE / I.S * 100), f(`SUM(D${b0}:D${bz})`, tP), f(`IF($B$3="","",D${bz + 1}/$B$3*100)`, tP / I.S * 100)]; corp(tr, 5); tr.eachCell(c => { c.font = { bold: true }; c.numFmt = '#,##0.00' })
  const iv = Bz.findIndex(b => /spa[țt]ii verzi/i.test(b.n)), VE = iv < 0 ? null : `Date!B${b0 + iv}`

  // Indicatori
  titlu(K, 'Indicatori urbanistici'); K.getCell('A2').value = [v.denumire, v.adresa, v.localitate].filter(Boolean).join(', '); K.getCell('A3').value = [v.utr && 'Zona / UTR: ' + v.utr, v.doc_urb].filter(Boolean).join('. ')
  K.columns = [{ width: 34 }, { width: 16 }, { width: 20 }, { width: 20 }, { width: 18 }, { width: 20 }, { width: 20 }]
  const kh = K.getRow(5); kh.values = ['Indicator', 'Existent', 'Reglementarea în vigoare', 'Noua reglementare', 'Rezultat din proiect', 'Față de cea în vigoare', 'Față de cea nouă']; cap(kh); kh.height = 34
  const col = (c, ...s) => s.map(x => `SUMIF(Date!$B$${a}:$B$${z},"${x}",Date!$${c}$${a}:$${c}$${z})`).join('+'), Sx = 'Date!$B$6', T0 = 'Date!$B$3'
  const maxH = x => `SUMPRODUCT(MAX((Date!$B$${a}:$B$${z}<>"${x}")*Date!$F$${a}:$F$${z}))`, gz = (cond, e) => `IF(${cond},"",${e})`, L = {}
  I.R.forEach((r, i) => { L[r.k] = 6 + i })
  const F = {
    pot: [gz(`${T0}=""`, `B${L.ac}/${T0}*100`), null, null, gz(`OR(${T0}="",E${L.ac}=0)`, `E${L.ac}/${Sx}*100`)],
    cut: [gz(`${T0}=""`, `B${L.ad}/${T0}`), null, null, gz(`OR(${T0}="",E${L.ad}=0)`, `E${L.ad}/${Sx}`)],
    ac: [col('C', PAST, DES), gz(`OR(${T0}="",C${L.pot}="")`, `C${L.pot}*${Sx}/100`), gz(`OR(${T0}="",D${L.pot}="")`, `D${L.pot}*${Sx}/100`), col('C', NOUA, PAST)],
    ad: [col('D', PAST, DES), gz(`OR(${T0}="",C${L.cut}="")`, `C${L.cut}*${Sx}`), gz(`OR(${T0}="",D${L.cut}="")`, `D${L.cut}*${Sx}`), col('D', NOUA, PAST)],
    h: [gz(`${maxH(NOUA)}=0`, maxH(NOUA)), null, null, gz(`${maxH(DES)}=0`, maxH(DES))],
    vp: [VE && gz(`OR(${T0}="",${VE}="")`, `${VE}/${T0}*100`), null, null, gz(`OR(${T0}="",E${L.vm}="")`, `E${L.vm}/${Sx}*100`)],
    vm: [VE && gz(`${VE}=""`, VE), gz(`OR(${T0}="",C${L.vp}="")`, `C${L.vp}*${Sx}/100`), gz(`OR(${T0}="",D${L.vp}="")`, `D${L.vp}*${Sx}/100`), null] }
  I.R.forEach((r, i) => {
    const q = 6 + i, w = K.getRow(q), x = [r.ex, r.vig, r.nou, r.rez]; w.getCell(1).value = r.l; w.getCell(1).font = { bold: true }
    x.forEach((y, k) => { const c = w.getCell(k + 2), fo = F[r.k]?.[k]; c.value = fo ? f(fo, ['ac', 'ad'].includes(r.k) && k === 3 && !isFinite(y) ? 0 : y) : r.txt ? (y || null) : isFinite(y) ? y : null; if (!r.txt && r.k !== 'pk') c.numFmt = '#,##0.00' })
    corp(w, 7); x.forEach((y, k) => { if (!F[r.k]?.[k]) w.getCell(k + 2).font = INTRARE; if (r.txt) w.getCell(k + 2).alignment = { wrapText: true, vertical: 'top', horizontal: 'right' } })
    if (r.reg) ['C', 'D'].forEach((c, k) => { const nul = `OR(E${q}="",E${q}=0,${c}${q}="")`, lim = k ? r.nou : r.vig, ok = r.reg === 'max' ? `E${q}<=${c}${q}+0.005` : `E${q}>=${c}${q}-0.005`
      w.getCell(6 + k).value = f(`IF(${nul},"",IF(${ok},"Se încadrează","${r.reg === 'max' ? 'Depășește' : 'Sub minim'}"))`, r.rez ? incadrare(r.rez, lim, r.reg) : '') })
  })
  const uz = 5 + I.R.length
  K.addConditionalFormatting({ ref: `F6:G${uz}`, rules: [{ type: 'containsText', operator: 'containsText', text: 'Se încadrează', priority: 1, style: { font: { color: { argb: 'FF1E7B34' } } } }, ...['Depășește', 'Sub minim'].map((t, i) => ({ type: 'containsText', operator: 'containsText', text: t, priority: 2 + i, style: { font: { color: { argb: 'FFB42318' }, bold: true } } }))] })
  K.getCell(`A${uz + 2}`).value = 'Cifrele albastre sunt introduse. Celelalte se calculează din foaia „Date”.'; K.getCell(`A${uz + 2}`).font = { italic: true, color: { argb: 'FF666666' } }
  K.views = [{ state: 'frozen', ySplit: 5, xSplit: 1 }]

  // Utilizări
  titlu(U, 'Utilizări'); U.columns = [{ width: 26 }, { width: 58 }, { width: 58 }]; const uh = U.getRow(3); uh.values = ['', 'Reglementarea în vigoare', 'Noua reglementare']; cap(uh)
  ;[['Admise', v.u_adm, v.r_adm], ['Admise cu condiționări', v.u_cond, v.r_cond], ['Interzise', v.u_int, v.r_int]].forEach((x, i) => { const r = U.getRow(4 + i); r.values = [x[0], x[1] || null, x[2] || null]; corp(r, 3); r.getCell(1).font = { bold: true }
    r.height = 15 * Math.max(1, ...[x[1], x[2]].map(t => String(t || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 52)), 0))) + 4 })
  if (v.limite_cond || v.cu_conditii) { U.getCell('A8').value = 'Alte condiționări'; U.getCell('A8').font = { bold: true }; U.getCell('B8').value = [v.limite_cond, v.cu_conditii].filter(Boolean).join('\n'); corp(U.getRow(8), 2) }
  h.height = 34; for (let q = 6; q <= uz; q++) for (const k of [6, 7]) K.getRow(q).getCell(k).alignment = { horizontal: 'center', vertical: 'top' }
  for (const w of [K, D, U]) w.eachRow(r => r.eachCell({ includeEmpty: true }, c => { c.font = { size: 11, ...(c.font || {}), name: 'Calibri' } }))
  for (const w of [K, D, U]) w.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
  return new Blob([await W.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}
