// Completează chiar documentul oficial F_CU_04. Se scriu doar valorile și casetele; restul rămâne neatins.
import { F_CU_04 } from './campuri.js'
import general from './formulare/F_CU_04_general.docx?url'
import sector5 from './formulare/F_CU_04_sector5.docx?url'
import acGeneral from './formulare/F_A_01_general.docx?url'
import acSector5 from './formulare/F_A_01_sector5.docx?url'
import { valoriAC } from './autorizare.js'

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
const n1 = s => String(s ?? '').replace(/[\s\u00a0]+/g, ' ').trim(), fii = (e, t) => [...e.childNodes].filter(x => x.namespaceURI === W && x.localName === t)
const texte = p => [...p.getElementsByTagNameNS(W, 't')], txt = p => texte(p).map(t => t.textContent).join('')
export const eSector5 = v => /sector(ul)?(ului)?\s*(nr\.?\s*)?5\b/i.test(v.c_catre || '')

// „Str. Morii nr. 5, bl. 2” → stradă, număr, restul
export const adresa = a => { const m = /^(.*?)[\s,]+(?:nr\.?|numărul)\s*([\w/.-]+?)(?:[\s,]+(.*))?$/i.exec(n1(a)); return m ? { str: m[1], nr: m[2], rest: m[3] || '' } : { str: n1(a), nr: '', rest: '' } }

const ziua = x => { const d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(x || ''); return d ? `${d[3]}.${d[2]}.${d[1]}` : x }
export function valori(v, act = {}) {
  const firma = v.sol_tip === 'Firmă', imp = v.sol_calitate === 'împuternicit al titularului', a = adresa(v.adresa)
  const nume = imp ? v.sol_imput : firma ? v.sol_reprez : v.beneficiar
  return { nume,
    // [secțiune, etichetă, valoare]: etichetele sunt cele din formular
    campuri: [['1.', 'Instituția', eSector5(v) ? null : v.c_catre],
      ['2.', 'Nume și prenume', nume], ['2.', 'CNP', act.cnp], ['2.', 'Seria', act.serie], ['2.', 'Numărul', act.nr], ['2.', 'Eliberat de', act.elib], ['2.', 'La data', ziua(act.data)], ['2.', 'Județul', v.d_judet], ['2.', 'Municipiul / orașul / comuna', v.d_loc], ['2.', 'Satul / sectorul', v.d_sat], ['2.', 'Strada', v.d_str], ['2.', 'Nr.', v.d_nr], ['2.', 'Sc.', v.d_sc], ['2.', 'Et.', v.d_et], ['2.', 'Ap.', v.d_ap], ['2.', 'Cod poștal', v.sol_cp], ['2.', 'Țara', v.d_tara],
      ['2.', 'Telefon / fax', v.sol_tel], ['2.', 'E-mail', v.sol_email], ['2.', 'În calitate de reprezentant al', firma || imp ? v.beneficiar : ''], ['2.', 'CUI / CIF', firma ? v.sol_cui : ''],
      ['3.', 'Județ', v.judet], ['3.', 'Municipiu / oraș / comună', v.localitate], ['3.', 'Sat / sector', v.sat], ['3.', 'Cod poștal', v.cod_postal], ['3.', 'Strada', a.str], ['3.', 'Nr.', a.nr], ['3.', 'Bl. / sc. / et. / ap.', a.rest], ['3.', 'Număr cadastral/ele', v.cadastral], ['3.', 'Carte funciară nr.', v.cf], ['3.', 'Suprafața terenului (m²)', v.s_teren], ['3.', 'Suprafața construcției (m²)', v.s_ex],
      ['7.', 'Data', ziua(v.data)], ['7.', 'Solicitantul', nume]],
    bife: [imp ? 'împuternicit al titularului' : 'titular al dreptului de proprietate', v.c_operatie, ({ 'clădiri și amenajări': 'pentru clădiri', 'lucrări inginerești': 'lucrări inginerești', 'construcții cu caracter special': 'pentru construcții cu caracter special' })[v.c_incadrare],
      /^Teren/.test(v.imob_tip || '') && ['3.', 'teren'], /onstrucții/.test(v.imob_tip || '') && ['3.', 'construcții'],
      ...String(v.c_lucrari || '').split('|').flatMap(x => { const i = x.indexOf(': '), g = x.slice(0, i), o = x.slice(i + 2), t = F_CU_04[g]?.[o]; return t ? [['4.', t], ...(/^B\.2/.test(o) ? [['4.', 'B.2']] : /^B\.3/.test(o) ? [['4.', 'B.3']] : [])] : [] }),
      ...String(v.c_anexe || '').split('|').filter(Boolean).map(x => ['5.', x.slice(0, 24)]), ['6.', v.c_raspuns]].filter(Boolean) }
}

function scrie(doc, p, val, lat, min = 14) {
  const s = n1(val); if (!s) return
  const el = (t, a = {}) => { const e = doc.createElementNS(W, 'w:' + t); for (const k in a) e.setAttributeNS(W, 'w:' + k, a[k]); return e }
  const m = [20, 18, 16, 14].find(x => s.length * x * 5.2 <= lat - 220) || (s.length > 220 ? 14 : min), r = el('r'), pr = el('rPr'), t = el('t')
  pr.append(el('sz', { val: m }), el('szCs', { val: m })); t.textContent = s; t.setAttribute('xml:space', 'preserve'); r.append(pr, t); p.append(r)
}
export function completeaza(doc, v, act) {
  const corp = doc.getElementsByTagNameNS(W, 'body')[0], tab = fii(corp, 'tbl'), X = valori(v, act), lipsa = []
  const sect = Object.fromEntries(tab.map(t => [n1(txt(t.getElementsByTagNameNS(W, 'p')[0])).slice(0, 2), t]))
  for (const [s, et, val] of X.campuri) {
    if (val === null) continue
    const tc = sect[s] && [...sect[s].getElementsByTagNameNS(W, 'tc')].find(c => n1(txt(fii(c, 'p')[0])) === et), ps = tc && fii(tc, 'p')
    if (!tc) { lipsa.push(s + et); continue }
    scrie(doc, ps[ps.length - 1], val, +(tc.getElementsByTagNameNS(W, 'tcW')[0]?.getAttributeNS(W, 'w') || 2000))
  }
  const ob = tab.find(t => txt(t.getElementsByTagNameNS(W, 'p')[0]).includes('obiectivului de investiții'))
  if (ob) scrie(doc, fii(fii(fii(ob, 'tr')[1], 'tc')[0], 'p')[0], v.denumire, 9600); else lipsa.push('obiectiv')
  const facute = new Set()
  for (const b of X.bife) {
    if (facute.has(String(b))) continue; facute.add(String(b))
    const [s, et] = Array.isArray(b) ? b : [null, b], loc = s ? sect[s] : corp; let gasit = false
    if (loc && et) for (const p of loc.getElementsByTagNameNS(W, 'p')) {
      const tot = txt(p); let i = tot.indexOf('☐')
      while (i >= 0 && !n1(tot.slice(i + 1)).startsWith(et)) i = tot.indexOf('☐', i + 1)
      if (i < 0) continue
      let k = i; for (const t of texte(p)) { if (k < t.textContent.length) { t.textContent = t.textContent.slice(0, k) + '☒' + t.textContent.slice(k + 1); break } k -= t.textContent.length }
      gasit = true; break
    }
    if (!gasit) lipsa.push('bifa ' + et)
  }
  return lipsa
}
// Bifează prima casetă nebifată al cărei text începe cu `et`; textul poate fi împărțit pe mai multe bucăți
function bifeaza(paragrafe, et) {
  for (const p of paragrafe) {
    const tot = txt(p); let i = tot.indexOf('☐')
    while (i >= 0 && !n1(tot.slice(i + 1)).startsWith(et)) i = tot.indexOf('☐', i + 1)
    if (i < 0) continue
    let k = i; for (const t of texte(p)) { if (k < t.textContent.length) { t.textContent = t.textContent.slice(0, k) + '☒' + t.textContent.slice(k + 1); return true } k -= t.textContent.length }
  }
  return false
}
export function completeazaAC(doc, P) {
  const v = P.v, corp = doc.getElementsByTagNameNS(W, 'body')[0], tab = fii(corp, 'tbl').map(t => fii(t, 'tr').map(r => fii(r, 'tc'))), lipsa = []
  const X = valoriAC(P, { adresa, ziua, nume: valori(v).nume, sector5: eSector5(v) })
  const el = t => doc.createElementNS(W, 'w:' + t)
  for (const { t, r, c, et, x, p } of X.L) {
    const tc = tab[t]?.[r]?.[c], ps = tc && fii(tc, 'p')
    if (!tc || !n1(txt(ps[0])).startsWith(et)) { lipsa.push([t, r, c, et].join(' ')); continue }
    const lat = +(tc.getElementsByTagNameNS(W, 'tcW')[0]?.getAttributeNS(W, 'w') || 2000), pune = (q, s) => { if (n1(s) && txt(q).trim()) { const b = el('r'); b.append(el('br')); q.append(b) } scrie(doc, q, s, lat, 16) }
    if (Array.isArray(x)) { const loc = ps.slice(p); x.forEach((s, i) => { if (i < loc.length - 1 || i === x.length - 1 && i < loc.length) pune(loc[i], s); else if (i === loc.length - 1) pune(loc[i], x.slice(i).join('; ')) }); continue }
    let q = p === -1 ? ps[ps.length - 1] : p != null ? ps[p] : null
    if (!q) { let i = ps.length; while (i > 0 && !txt(ps[i - 1]).trim()) i--; q = ps[Math.min(i, ps.length - 1)] }
    pune(q, x)
  }
  const facute = new Set()
  for (const [t, r, et] of X.B) {
    const k = [t, r, et].join('|'); if (!et || facute.has(k)) continue; facute.add(k)
    if (!bifeaza(t == null ? fii(corp, 'p') : (tab[t]?.[r] || []).flatMap(c => fii(c, 'p')), et)) lipsa.push('bifa ' + k)
  }
  if (X.alteUtil) { const p = fii(tab[19][1][0], 'p').at(-1), r = el('r'), pr = el('rPr'), t = el('t'), s = el('sz'); s.setAttributeNS(W, 'w:val', 18); pr.append(s); t.textContent = ' ' + X.alteUtil; t.setAttribute('xml:space', 'preserve'); r.append(pr, t); p.append(r) }
  if (X.cu) for (const t of texte(fii(tab[10][5][0], 'p')[0])) { let i = 0; t.textContent = t.textContent.replace(/…+/g, m => X.cu[i++] || m) }
  return lipsa
}
export async function formularWord(tip, P) {
  const s5 = eSector5(P.v), url = tip === 'ac' ? (s5 ? acSector5 : acGeneral) : s5 ? sector5 : general
  const [{ default: JSZip }, r] = await Promise.all([import('jszip'), fetch(url)])
  if (!r.ok) throw new Error('formular ' + r.status)
  const z = await JSZip.loadAsync(await r.arrayBuffer()), doc = new DOMParser().parseFromString(await z.file('word/document.xml').async('string'), 'application/xml')
  const lipsa = tip === 'ac' ? completeazaAC(doc, P) : completeaza(doc, P.v, P.act); if (lipsa.length) throw new Error('rubrici negăsite: ' + lipsa.join(', '))
  let xml = new XMLSerializer().serializeToString(doc); if (!xml.startsWith('<?xml')) xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + xml
  z.file('word/document.xml', xml, { createFolders: false }); for (const n in z.files) if (z.files[n].dir) delete z.files[n]
  return z.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
}
