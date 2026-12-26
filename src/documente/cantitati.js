// Lista de cantități: datele din memoriu + datele suplimentare → articole cu formulă, pe ecran și în Excel
import { num } from './compune.js'

export const EXT = ['Zidărie', 'Beton armat', 'Subteran'], FEL = ['Zidărie', 'Gips-carton'], GOL = ['Fereastră', 'Ușă exterioară', 'Ușă interioară'], ACOP = ['Șarpantă', 'Terasă', 'Șarpantă și terasă'], INEXT = 'Exterior', INSUB = 'Exterior, subteran'
// [id, etichetă, unitate, obligatoriu, explicație]
export const PARAM = {
  gros: [['g_ext', 'Zidărie exterioară', 'cm', 1], ['g_term', 'Termoizolație fațadă', 'cm', 1], ['g_placa', 'Placă peste nivel', 'cm', 1, 'Se scade din înălțimea de nivel la zidărie'], ['g_sapa', 'Șapă', 'cm', 1], ['p_struct', 'Cât din pereți ocupă stâlpii și grinzile', '%', 0, 'Se scade din zidărie. Gol înseamnă 0'], ['s_sol', 'Suprafața pardoselii pe sol', 'mp', 1, 'Parterul fără zona cu subsol, plus subsolul'], ['g_sol', 'Termoizolație sub pardoseala pe sol', 'cm', 0], ['h_soclu', 'Înălțimea soclului', 'm', 1], ['s_placaj', 'Placaj pe fațadă', 'mp', 0, 'Lemn, piatră sau alt placaj, scăzut din tencuiala decorativă']],
  sarp: [['a_pr', 'Suprafața acoperișului în plan, cu streșini', 'mp', 1, 'Proiecția pe orizontală'], ['a_panta', 'Panta', '%', 1, 'Pentru 30 de grade scrie 58'], ['a_jgh', 'Jgheaburi', 'm', 1], ['a_burl', 'Burlane, lungime totală', 'm', 1], ['a_coame', 'Coame și dolii', 'm', 0], ['a_iz', 'Suprafața termoizolată', 'mp', 1], ['a_giz', 'Termoizolație', 'cm', 0]],
  ter: [['t_s', 'Suprafața terasei', 'mp', 1], ['t_atic', 'Lungimea aticului', 'm', 1], ['t_hatic', 'Înălțimea aticului', 'm', 1], ['t_giz', 'Termoizolație terasă', 'cm', 0]],
  scari: [['c_trepte', 'Trepte interioare', 'buc', 0], ['c_lat', 'Lățimea treptei', 'm', 0], ['c_bint', 'Balustradă interioară', 'm', 0], ['c_bext', 'Balustradă la terase și balcoane', 'm', 0], ['c_ter', 'Terase și trepte exterioare placate', 'mp', 0]],
  extr: [['e_gstr', 'Gard la stradă, fără porți', 'm', 0], ['e_glat', 'Gard lateral și în spate', 'm', 0], ['e_pauto', 'Porți auto', 'buc', 0], ['e_ppiet', 'Porți pietonale', 'buc', 0], ['e_garda', 'Lățimea trotuarului de gardă', 'm', 0]],
  pierd: [['w_plac', 'Placări: gresie, parchet, faianță', '%', 1], ['w_rest', 'Celelalte materiale', '%', 1]] }
const arr = x => Array.isArray(x) ? x : x ? Object.values(x) : []
export const TIPD = [{ n: 'Zidărie 25 cm', f: 'Zidărie', g: '25' }, { n: 'Zidărie 10 cm', f: 'Zidărie', g: '10' }]
export const citesteCant = d => ({ v: { w_plac: '10', w_rest: '5', ...(d?.v || {}) }, acop: ACOP.includes(d?.acop) ? d.acop : ACOP[0], tip: d?.tip ? arr(d.tip) : TIPD.map(x => ({ ...x })), gol: arr(d?.gol) })
export const golNou = (t = GOL[0], n = '') => ({ n, t, p: t === GOL[2] ? '' : INEXT, l: '', h: '', b: '1' })
const sub = n => /^\s*(subsol|demisol)/i.test(n || '')
export const extN = n => EXT.includes(n.ext) ? n.ext : sub(n.n) ? EXT[2] : EXT[0]
const umeda = x => /\b(baie|b[ăa]i|wc|g\.?\s?s\.?|du[șş]|sanitar|sp[ăa]l[ăa]tor|umed)/i.test(x.n || '')
export const areHidro = x => x.hi ?? umeda(x)
export const propusa = x => umeda(x) || /buc[ăa]t[ăa]rie|chicinet|oficiu/i.test(x.n || '') || String(x.fp || '').trim() || x.fz

// Ce se poate citi din textele memoriului; se folosește doar dacă apeși
const gasit = (t, re) => { const m = re.exec(String(t || '')); return m ? m[1].replace('.', ',') : '' }
export function sugestii(P) {
  const v = P.v, ve = P.vecini || [], s = f => { const t = ve.filter(f).reduce((a, x) => a + (num(x.l) || 0), 0); return t ? String(+t.toFixed(2)).replace('.', ',') : '' }, R = {}
  const izo = /(?:vat[ăa]|polistiren|eps|xps|termoizola[țt]ie|termosistem)[^.;,]{0,45}?(\d{1,2}(?:[.,]\d)?)\s?cm/i
  R.g_ext = gasit(v.p_ext, /(?:zid[ăa]rie|c[ăa]r[ăa]mid[ăa]|blocuri|bca)[^.;,]{0,60}?(\d{2}(?:[.,]\d)?)\s?cm/i); R.g_term = gasit(v.p_ext, izo); R.a_giz = R.t_giz = gasit(v.acoperis, izo)
  R.e_gstr = s(x => x.r === 'stradă'); R.e_glat = s(x => x.r !== 'stradă')
  const ul = P.niv[P.niv.length - 1]; if (num(ul?.a) > 0 && P.niv.length > 1) R.a_iz = ul.a
  return R
}

const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100
export const TOTTIP = 6
// Toate articolele. q = valoarea netă (NaN dacă lipsesc date), f = formula Excel, w = ce pierdere se aplică
export function articole(P) {
  const { v, cant: C } = P, g = id => num(C.v[id]), g0 = id => g(id) || 0, N = P.niv.map(n => ({ ...n, e: extN(n), A: num(n.a), u: n.inc.reduce((t, x) => t + (num(x.a) || 0), 0), per_: num(n.per), hn_: num(n.hn), hl_: num(n.hl), li_: C.tip.map((_, i) => num(arr(n.li)[i]) || 0) })), I = N.flatMap(n => n.inc.map(x => ({ ...x, niv: n.n }))).filter(x => String(x.n || '').trim() || num(x.a) > 0)
  const G = C.gol.map((x, i) => ({ ...x, i })).filter(x => num(x.l) > 0 && num(x.h) > 0 && num(x.b) > 0).map(x => ({ ...x, l_: num(x.l), h_: num(x.h), b_: num(x.b) })), S = (L, f) => L.reduce((t, x) => t + f(x), 0), mp = x => x.l_ * x.h_ * x.b_
  const z = N.length, e = G.length, toateG = C.gol.length > 0 && e === C.gol.length
  const okN = N.every(n => n.per_ > 0 && n.hn_ > 0), okH = N.every(n => n.per_ > 0 && n.hl_ > 0), okL = S(N, n => S(n.li_, x => x)) > 0, ext = G.filter(x => x.p === INEXT), ge = g('g_ext') / 100, hp = g('g_placa') / 100, ks = 1 - g0('p_struct') / 100
  const M = c => `Niveluri!$${c}$4:$${c}$${Z.n}`, Q = c => `'Uși și ferestre'!$${c}$4:$${c}$${Z.g}`, K = c => `Încăperi!$${c}$4:$${c}$${Z.i}`, D = id => `Date!$B$${RAND[id]}`, li = i => String.fromCharCode(72 + i)
  const Z = { n: 3 + Math.max(z + 3, 6), g: 3 + Math.max(C.gol.length + 8, 14), i: 3 + I.length + 8 }
  // condiții: date complete, altfel rândul rămâne gol
  const cN = `AND(COUNTA(${M('A')})>0,COUNT(${M('E')})=COUNTA(${M('A')}),COUNT(${M('F')})=COUNTA(${M('A')}))`, cH = `AND(COUNTA(${M('A')})>0,COUNT(${M('E')})=COUNTA(${M('A')}),COUNT(${M('G')})=COUNTA(${M('A')}))`, cL = `SUM(Niveluri!$H$4:$M$${Z.n})>0`, cG = `AND(SUM(${Q('G')})>0,COUNT(${Q('D')})=COUNTA(${Q('B')}),COUNT(${Q('E')})=COUNTA(${Q('B')}),COUNT(${Q('F')})=COUNTA(${Q('B')}))`, cu = (c, f) => `IF(${c},ROUND(${f},2),"")`, si = (...c) => `AND(${c.join(',')})`, nz = id => `${D(id)}<>""`
  const inclin = Math.sqrt(1 + (g('a_panta') / 100) ** 2), gE = `SUMIF(${Q('C')},"${INEXT}",${Q('G')})`, sE = S(ext, mp), sup = n => n.e !== EXT[2], subt = n => n.e === EXT[2]
  const p1 = N.findIndex(sup), L = [], cap = (t, d) => L.push({ cap: t, d }), a = (id, n, u, q, f, w, o, sp) => L.push({ id, inf: /^(zextmc|pim\d|sapamc|tmp)$/.test(id), n, u, q: isFinite(q) ? r2(q) : NaN, f: f && '' + f, w, o, sp }), gol = (n, u) => L.push({ n, u, q: NaN, gol: 1, w: 0 })
  const tip = C.tip.slice(0, TOTTIP), zid = i => tip[i].f !== FEL[1]

  cap('Structură', 'Se completează din proiectul de rezistență')
  ;[['Săpătură mecanică', 'mc'], ['Umplutură compactată', 'mc'], ['Beton de egalizare', 'mc'], ['Beton în fundații', 'mc'], ['Beton în stâlpi, grinzi și planșee', 'mc'], ['Armătură', 'kg'], ['Cofraje', 'mp'], ...(C.acop !== ACOP[1] ? [['Lemn pentru șarpantă', 'mc']] : [])].forEach(x => gol(...x))

  cap('Pereți')
  const Nz = N.filter(n => n.e === EXT[0]), zE = okN && ge > 0 && hp >= 0 && toateG ? (S(Nz, n => (n.per_ - 4 * ge) * (n.hn_ - hp)) - sE) * ks : NaN
  const fZ = `(SUMPRODUCT((${M('B')}="${EXT[0]}")*(${M('E')}-4*${D('g_ext')}/100)*(${M('F')}-${D('g_placa')}/100))-${gE})*(1-${D('p_struct')}/100)`, cZ = si(cN, nz('g_ext'), nz('g_placa'), cG)
  if (Nz.length) { a('zext', 'Zidărie exterioară', 'mp', zE, cu(cZ, fZ), 'w_rest', 'Lungimea în ax x înălțimea sub placă, minus goluri și stâlpi', v.p_ext); a('zextmc', 'Zidărie exterioară, volum', 'mc', zE * ge, cu(cZ, `${fZ}*${D('g_ext')}/100`), 'w_rest', 'Suprafața x grosimea', '') }
  tip.forEach((t, i) => { const li_ = S(N, n => n.li_[i] || 0); if (!li_) return; const gi = G.filter(x => x.p === t.n), k = zid(i) ? ks : 1, q = okN && hp >= 0 ? (S(N, n => n.li_[i] * (n.hn_ - hp)) - S(gi, mp)) * k : NaN, F = `(SUMPRODUCT(${M(li(i))}*(${M('F')}-${D('g_placa')}/100))-SUMIF(${Q('C')},Niveluri!$${li(i)}$3,${Q('G')}))${zid(i) ? `*(1-${D('p_struct')}/100)` : ''}`, c = si(cN, nz('g_placa'))
    a('pi' + i, t.n + ', interior', 'mp', q, cu(c, F), 'w_rest', 'Lungimea x înălțimea sub placă, minus uși', v.p_int); if (zid(i) && num(t.g) > 0) a('pim' + i, t.n + ', volum', 'mc', q * num(t.g) / 100, cu(c, `${F}*${num(t.g)}/100`), 'w_rest', 'Suprafața x grosimea', '') })

  if (!okL) a('pigol', 'Pereți interiori', 'mp', NaN, '""', 0, 'Scrie lungimea pereților interiori', v.p_int)

  cap('Fațade și izolații')
  const soc = p1 >= 0 ? N[p1].per_ * g('h_soclu') : NaN, supF = `(${M('B')}<>"${EXT[2]}")*(${M('A')}<>"")`, F1 = `SUMPRODUCT(${supF}*${M('E')}*${M('F')})`, sF = `INDEX(${M('E')},${p1 + 1})*${D('h_soclu')}`
  const term = okN && toateG && g('h_soclu') >= 0 && p1 >= 0 ? S(N.filter(sup), n => n.per_ * n.hn_) - sE - soc : NaN, cT = si(cN, nz('h_soclu'), cG)
  if (p1 >= 0) { a('term', 'Termosistem pe fațadă', 'mp', term, cu(cT, `${F1}-${gE}-${sF}`), 'w_rest', 'Perimetrul x înălțimea de nivel, minus goluri și soclu', v.p_ext)
    a('tdec', 'Tencuială decorativă', 'mp', term - g0('s_placaj'), cu(cT, `${F1}-${gE}-${sF}-${D('s_placaj')}`), 'w_rest', 'Suprafața termosistemului, minus placajul', v.fin_fat)
    if (g('s_placaj') > 0) a('plac', 'Placaj pe fațadă', 'mp', g('s_placaj'), D('s_placaj'), 'w_plac', 'Măsurată pe planșe', v.fin_fat)
    a('soclu', 'Soclu: izolație și finisaj', 'mp', soc, cu(si(cN, nz('h_soclu')), sF), 'w_rest', 'Perimetrul primului nivel suprateran x înălțimea soclului', v.fin_soc)
    a('spal', 'Șpaleți la goluri exterioare', 'm', toateG ? S(ext, x => (x.l_ + 2 * x.h_) * x.b_) : NaN, cu(cG, `SUMPRODUCT((${Q('C')}="${INEXT}")*(${Q('D')}+2*${Q('E')})*${Q('F')})`), 'w_rest', 'Două laturi și partea de sus la fiecare gol', '') }
  if (N.some(subt)) { const q = okN ? S(N.filter(subt), n => n.per_ * n.hn_) : NaN, F = cu(cN, `SUMPRODUCT((${M('B')}="${EXT[2]}")*${M('E')}*${M('F')})`); a('hv', 'Hidroizolație pe pereții subsolului', 'mp', q, F, 'w_rest', 'Perimetrul x înălțimea subsolului', ''); a('tv', 'Termoizolație pe pereții subsolului', 'mp', q, F, 'w_rest', 'Perimetrul x înălțimea subsolului', '') }
  a('hsol', 'Hidroizolație sub pardoseala pe sol', 'mp', g('s_sol'), cu(nz('s_sol'), D('s_sol')), 'w_rest', 'Măsurată pe planșe', '')
  if (g('g_sol') > 0) a('tsol', 'Termoizolație sub pardoseala pe sol', 'mp', g('s_sol'), cu(nz('s_sol'), D('s_sol')), 'w_rest', `Grosime ${C.v.g_sol} cm`, '')
  const hum = I.filter(areHidro); if (hum.length) a('hum', 'Hidroizolație la încăperi umede', 'mp', S(hum, x => num(x.a) || 0), cu('TRUE', `SUMIF(${K('E')},"Da",${K('D')})`), 'w_rest', 'Suprafața încăperilor marcate; racordul pe pereți se adaugă separat', '')
  if (N.filter(sup).length > 1) { const q = S(N.filter((n, i) => sup(n) && i !== p1), n => n.u); a('fono', 'Strat fonoizolator sub șapă, la etaje', 'mp', q, cu('TRUE', `SUMPRODUCT(${supF}*(ROW(${M('A')})<>${4 + p1})*${M('D')})`), 'w_rest', 'Suprafața utilă a nivelurilor de peste primul nivel suprateran', '') }

  cap('Pardoseli')
  const ut = S(I, x => num(x.a) || 0), uF = `SUM(${K('D')})`
  a('sapa', 'Șapă', 'mp', ut || NaN, cu(`${uF}>0`, uF), 'w_rest', 'Suprafața utilă', ''); a('sapamc', 'Șapă, volum', 'mc', ut * g('g_sapa') / 100 || NaN, cu(si(`${uF}>0`, nz('g_sapa')), `${uF}*${D('g_sapa')}/100`), 'w_rest', 'Suprafața x grosimea', '')
  const par = [...new Map(I.filter(x => num(x.a) > 0).map(x => [String(x.p || '').trim().toLowerCase(), String(x.p || '').trim()])).entries()]
  par.forEach(([k, n]) => a('par-' + k, n || 'Pardoseală nespecificată în memoriu', 'mp', S(I.filter(x => String(x.p || '').trim().toLowerCase() === k), x => num(x.a) || 0), n ? cu('TRUE', `SUMPRODUCT((${K('C')}="${n.replace(/"/g, '""')}")*${K('D')})`) : cu('TRUE', `SUMPRODUCT((${K('C')}="")*${K('D')})`), 'w_plac', 'Încăperile cu această pardoseală', n ? '' : 'Completează pardoseala în memoriu'))
  const inP = S(N, n => n.per_ - 8 * ge) + 2 * S(N, n => S(n.li_, x => x)), usI = G.filter(x => x.t === GOL[2]), usE = G.filter(x => x.t === GOL[1] && x.p !== '')
  const okT = okH && okL && ge > 0 && toateG, cP = si(cH, cL, nz('g_ext'), cG), fIn = `(SUM(${M('E')})-8*${D('g_ext')}/100*COUNTA(${M('A')})+2*SUM(Niveluri!$H$4:$M$${Z.n}))`
  a('plinte', 'Plinte', 'm', okT ? inP - S(usI, x => 2 * x.l_ * x.b_) - S(usE, x => x.l_ * x.b_) : NaN, cu(cP, `${fIn}-2*SUMPRODUCT((${Q('B')}="${GOL[2]}")*${Q('D')}*${Q('F')})-SUMPRODUCT((${Q('B')}="${GOL[1]}")*${Q('D')}*${Q('F')})`), 'w_plac', 'Conturul pereților, minus uși. Include și încăperile cu faianță', v.fin_par)

  cap('Finisaje interioare')
  const fata = n => (n.per_ - 8 * ge + 2 * S(n.li_, x => x)) * n.hl_, inG = G.filter(x => x.p !== INEXT && x.p !== INSUB), exG = G.filter(x => x.p === INEXT || x.p === INSUB), tot = okT ? S(N, fata) - S(exG, mp) - 2 * S(inG, mp) : NaN
  const linii = tip.map((_, i) => M(li(i))).join('+'), fT = `SUMPRODUCT((${M('A')}<>"")*(${M('E')}-8*${D('g_ext')}/100+2*(${linii || 0}))*${M('G')})-SUMIF(${Q('C')},"${INEXT}*",${Q('G')})-2*(SUM(${Q('G')})-SUMIF(${Q('C')},"${INEXT}*",${Q('G')}))`
  const gi = tip.map((_, i) => i).filter(i => !zid(i) && S(N, n => n.li_[i]) > 0), sg = S(gi, i => 2 * S(N, n => n.li_[i] * n.hl_) - 2 * S(G.filter(x => x.p === tip[i].n), mp)), fg = gi.map(i => `-2*SUMPRODUCT(${M(li(i))}*${M('G')})+2*SUMIF(${Q('C')},Niveluri!$${li(i)}$3,${Q('G')})`).join('')
  a('tenc', 'Tencuială interioară', 'mp', tot - sg, cu(cP, fT + fg), 'w_rest', 'Fețele pereților zidiți sau din beton, minus goluri', '')
  const fai = S(I, x => (num(x.fp) || 0) * (num(x.fh) || 0)), fF = `SUM(${K('H')})`
  a('fai', 'Faianță', 'mp', fai || NaN, cu(`${fF}>0`, fF), 'w_plac', 'Lungimea placată x înălțimea, pe încăperi. Golurile nu se scad', v.fin_per)
  a('zugp', 'Glet și zugrăveală, pereți', 'mp', tot - fai, cu(cP, `${fT}-${fF}`), 'w_rest', 'Toate fețele interioare, minus goluri și faianță', v.fin_per)
  a('zugt', 'Glet și zugrăveală, tavane', 'mp', ut || NaN, cu(`${uF}>0`, uF), 'w_rest', 'Suprafața utilă', v.fin_tav)

  cap('Tâmplărie')
  C.gol.forEach((x, i) => { if (G.some(y => y.i === i)) a('g' + i, `${x.t}${x.n ? ' ' + x.n : ''}, ${x.l} x ${x.h} m`, 'buc', num(x.b), `'Uși și ferestre'!$F$${4 + i}`, 0, 'Din tabelul de uși și ferestre', x.t === GOL[2] ? '' : v.tamplarie) })
  if (!e) a('gfara', 'Uși și ferestre', 'buc', NaN, '""', 0, 'Completează tabelul de uși și ferestre', v.tamplarie)
  const fer = G.filter(x => x.t === GOL[0]); if (exG.length) a('tmp', 'Tâmplărie exterioară, suprafață', 'mp', S(exG, mp), cu(cG, `SUMIF(${Q('C')},"${INEXT}*",${Q('G')})`), 0, 'Suma golurilor exterioare', '')
  if (fer.length) for (const [k, n] of [['gli', 'Glafuri interioare'], ['gle', 'Glafuri exterioare']]) a(k, n, 'm', S(fer, x => x.l_ * x.b_), cu(cG, `SUMPRODUCT((${Q('B')}="${GOL[0]}")*${Q('D')}*${Q('F')})`), 'w_rest', 'Lățimea ferestrelor', '')

  cap('Acoperiș')
  if (C.acop !== ACOP[1]) { const q = g('a_pr') * inclin, F = cu(si(nz('a_pr'), nz('a_panta')), `${D('a_pr')}*SQRT(1+(${D('a_panta')}/100)^2)`); a('inv', 'Învelitoare', 'mp', q, F, 'w_plac', 'Proiecția în plan x coeficientul de pantă', v.acoperis); a('fol', 'Folie anticondens și astereală', 'mp', q, F, 'w_plac', 'Suprafața învelitorii', '')
    a('jgh', 'Jgheaburi', 'm', g('a_jgh'), cu(nz('a_jgh'), D('a_jgh')), 'w_rest', 'Măsurată pe planșe', ''); a('burl', 'Burlane', 'm', g('a_burl'), cu(nz('a_burl'), D('a_burl')), 'w_rest', 'Măsurată pe planșe', ''); if (g('a_coame') > 0) a('coame', 'Coame și dolii', 'm', g('a_coame'), D('a_coame'), 'w_rest', 'Măsurată pe planșe', '')
    a('taco', 'Termoizolație la acoperiș', 'mp', g('a_iz'), cu(nz('a_iz'), D('a_iz')), 'w_rest', C.v.a_giz ? `Grosime ${C.v.a_giz} cm` : 'Măsurată pe planșe', v.acoperis) }
  if (C.acop !== ACOP[0]) { a('hter', 'Hidroizolație terasă', 'mp', g('t_s') + g('t_atic') * g('t_hatic'), cu(si(nz('t_s'), nz('t_atic'), nz('t_hatic')), `${D('t_s')}+${D('t_atic')}*${D('t_hatic')}`), 'w_rest', 'Terasa plus racordul pe atic', v.acoperis); a('tter', 'Termoizolație terasă', 'mp', g('t_s'), cu(nz('t_s'), D('t_s')), 'w_rest', C.v.t_giz ? `Grosime ${C.v.t_giz} cm` : 'Măsurată pe planșe', ''); a('gatic', 'Glaf la atic', 'm', g('t_atic'), cu(nz('t_atic'), D('t_atic')), 'w_rest', 'Măsurată pe planșe', '') }

  if (['c_trepte', 'c_bint', 'c_bext', 'c_ter'].some(k => g(k) > 0)) { cap('Scări, terase și balustrade')
    if (g('c_trepte') > 0) a('trep', 'Placare trepte interioare', 'm', g('c_trepte') * g('c_lat'), cu(nz('c_lat'), `${D('c_trepte')}*${D('c_lat')}`), 'w_plac', 'Numărul de trepte x lățimea', '')
    if (g('c_bint') > 0) a('bint', 'Balustradă interioară', 'm', g('c_bint'), D('c_bint'), 0, 'Măsurată pe planșe', ''); if (g('c_bext') > 0) a('bext', 'Balustradă la terase și balcoane', 'm', g('c_bext'), D('c_bext'), 0, 'Măsurată pe planșe', '')
    if (g('c_ter') > 0) a('cter', 'Placare terase și trepte exterioare', 'mp', g('c_ter'), D('c_ter'), 'w_plac', 'Măsurată pe planșe', v.fin_ter) }

  cap('Amenajări exterioare')
  a('alei', 'Alei, platforme și parcări', 'mp', num(v.s_alei), cu(nz('s_alei'), D('s_alei')), 'w_rest', 'Din memoriu', v.parc_desc); a('verde', 'Spații verzi', 'mp', num(v.s_verde), cu(nz('s_verde'), D('s_verde')), 0, 'Din memoriu', v.vegetatie)
  if (g('e_garda') > 0 && p1 >= 0) a('garda', 'Trotuar de gardă', 'mp', okN ? (N[p1].per_ + 4 * g('e_garda')) * g('e_garda') : NaN, cu(cN, `(INDEX(${M('E')},${p1 + 1})+4*${D('e_garda')})*${D('e_garda')}`), 'w_rest', 'Pe tot conturul primului nivel suprateran', '')
  for (const [k, n, u, sp] of [['e_gstr', 'Împrejmuire la stradă', 'm', v.gard_str], ['e_glat', 'Împrejmuire laterală și în spate', 'm', v.gard_lat], ['e_pauto', 'Poartă auto', 'buc', ''], ['e_ppiet', 'Poartă pietonală', 'buc', '']]) if (g(k) > 0) a(k, n, u, g(k), D(k), 0, 'Măsurată pe planșe', sp)

  cap('Instalații', 'Se completează din proiectele de instalații'); ['Instalații sanitare', 'Încălzire și răcire', 'Ventilare', 'Instalații electrice', ...(String(v.gaz || '').trim() && !/^nu\b/i.test(v.gaz) ? ['Instalație de gaze'] : [])].forEach(n => gol(n, 'ans.'))
  return { L, Z, N, I, G, tip, u: ut }
}
export const cuPierdere = (x, P) => x.w ? r2(x.q * (1 + (num(P.cant.v[x.w]) || 0) / 100)) : x.q

// Rândurile foii „Date”
const DATE = [...PARAM.gros, ...PARAM.sarp, ...PARAM.ter, ...PARAM.scari, ...PARAM.extr, ['s_alei', 'Alei, platforme, parcări', 'mp', 0], ['s_verde', 'Spații verzi', 'mp', 0], ...PARAM.pierd], RAND = Object.fromEntries(DATE.map((x, i) => [x[0], 4 + i]))

export const SECT = [['niv', 'Niveluri'], ['per', 'Pereți interiori'], ['gol', 'Uși și ferestre'], ['fai', 'Băi și faianță'], ['gros', 'Grosimi și suprafețe'], ['acop', 'Acoperiș'], ['scari', 'Scări și terase'], ['extr', 'Curte și gard'], ['pierd', 'Pierderi']]
// Ce lipsește, pe secțiuni
export function lipsuri(P) {
  const C = P.cant, gol = x => !(num(x) > 0), R = { niv: [], per: [], gol: [], fai: [], gros: [], acop: [], scari: [], extr: [], pierd: [] }, nec = (k, l) => l.filter(x => x[3] && !(num(C.v[x[0]]) >= 0)).forEach(x => R[k].push(x[1]))
  P.niv.forEach(n => { for (const [k, l] of [['per', 'perimetrul exterior'], ['hn', 'înălțimea de nivel'], ['hl', 'înălțimea liberă']]) if (gol(n[k])) R.niv.push(`${n.n || 'Nivel'}: ${l}`) })
  if (!P.niv.some(n => arr(n.li).some(x => num(x) > 0))) R.per.push('Lungimea pereților interiori')
  if (!C.gol.length) R.gol.push('Tabelul de uși și ferestre'); C.gol.forEach((x, i) => { if (gol(x.l) || gol(x.h) || gol(x.b)) R.gol.push(`${x.n || x.t + ' ' + (i + 1)}: dimensiuni`); if (!x.p || (x.t === GOL[2] && !C.tip.some(t => t.n === x.p))) R.gol.push(`${x.n || x.t + ' ' + (i + 1)}: peretele`) })
  if (P.niv.some(n => n.inc.some(x => umeda(x))) && !P.niv.some(n => n.inc.some(x => num(x.fp) > 0 && num(x.fh) > 0))) R.fai.push('Faianța din băi')
  nec('gros', PARAM.gros); if (C.acop !== ACOP[1]) nec('acop', PARAM.sarp); if (C.acop !== ACOP[0]) nec('acop', PARAM.ter); if (num(C.v.c_trepte) > 0 && gol(C.v.c_lat)) R.scari.push('Lățimea treptei'); nec('pierd', PARAM.pierd)
  return R
}
// Valori care par greșite
export function avertismente(P) {
  const R = [], nf = x => (+x.toFixed(2)).toLocaleString('ro-RO')
  P.niv.forEach(n => { const A = num(n.a), p = num(n.per), hn = num(n.hn), hl = num(n.hl), u = n.inc.reduce((t, x) => t + (num(x.a) || 0), 0), N = n.n || 'Nivel'
    if (A > 0 && p > 0 && p < 2 * Math.sqrt(Math.PI * A) - .05) R.push(`${N}: perimetrul de ${nf(p)} m este prea mic pentru ${nf(A)} mp`); else if (A > 0 && p > 9 * Math.sqrt(A)) R.push(`${N}: perimetrul de ${nf(p)} m pare prea mare pentru ${nf(A)} mp`)
    if (hl > 0 && hn > 0 && hl >= hn) R.push(`${N}: înălțimea liberă trebuie să fie mai mică decât înălțimea de nivel`); if (hn > 8) R.push(`${N}: verifică înălțimea de nivel, este ${nf(hn)} m`); if (A > 0 && u > A) R.push(`${N}: suprafața utilă depășește aria construită`); if (!u) R.push(`${N}: lipsesc suprafețele încăperilor din memoriu`) })
  P.cant.gol.forEach(x => { if (num(x.l) > 12 || num(x.h) > 8) R.push(`${x.n || x.t}: dimensiunile se scriu în metri`) })
  const t = articole(P); t.L.forEach(x => { if (x.q < 0) R.push(`${x.n}: rezultă o cantitate negativă. Verifică golurile și înălțimile`) })
  return R
}

export async function excelCant(P) {
  const { default: X } = await import('exceljs'), W = new X.Workbook(), { v, cant: C } = P, { L, Z, N, I, tip } = articole(P)
  const Q = W.addWorksheet('Cantități'), D = W.addWorksheet('Date'), Nv = W.addWorksheet('Niveluri'), Ic = W.addWorksheet('Încăperi'), Go = W.addWorksheet('Uși și ferestre')
  const lin = { style: 'thin', color: { argb: 'FF9A9A9A' } }, bord = { top: lin, left: lin, bottom: lin, right: lin }, plin = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } }), ALB = { color: { argb: 'FF0000FF' } }, nr = x => isFinite(num(x)) ? num(x) : null, f = (formula, r) => ({ formula, result: typeof r === 'number' && !isFinite(r) ? '' : r })
  const cap = r => { r.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = plin('FF1F3A5F'); c.border = bord; c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' } }); r.height = 34 }, titlu = (w, t, s) => { w.getCell('A1').value = t; w.getCell('A1').font = { bold: true, size: 14 }; if (s) { w.getCell('A2').value = s; w.getCell('A2').font = { italic: true, color: { argb: 'FF666666' } } } }
  const lista = (w, r, vals) => { w.getCell(r).dataValidation = { type: 'list', allowBlank: true, formulae: [vals] } }

  titlu(D, 'Date introduse', 'Cifrele albastre se pot modifica. Lista se recalculează.'); D.columns = [{ width: 48 }, { width: 14 }, { width: 10 }]; D.getRow(3).values = ['Mărimea', 'Valoarea', 'Unitatea']; cap(D.getRow(3))
  DATE.forEach(([id, l, u], i) => { const r = D.getRow(4 + i); r.values = [l, nr(id === 's_alei' || id === 's_verde' ? v[id] : C.v[id]), u]; for (let k = 1; k < 4; k++) r.getCell(k).border = bord; r.getCell(2).font = ALB; r.getCell(2).numFmt = '#,##0.00' })

  titlu(Nv, 'Niveluri'); Nv.columns = [{ width: 18 }, { width: 18 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, ...Array(TOTTIP).fill({ width: 15 })]
  Nv.getCell('H2').value = 'Lungimea pereților interiori (m)'; Nv.getCell('H2').font = { bold: true }; Nv.getRow(3).values = ['Nivelul', 'Pereți exteriori', 'Arie construită (mp)', 'Arie utilă (mp)', 'Perimetru exterior (m)', 'Înălțime de nivel (m)', 'Înălțime liberă (m)', ...Array.from({ length: TOTTIP }, (_, i) => tip[i]?.n || `Tip ${i + 1}`)]; cap(Nv.getRow(3))
  for (let q = 4; q <= Z.n; q++) { const n = N[q - 4], r = Nv.getRow(q); r.values = n ? [n.n, n.e, nr(n.a), null, nr(n.per), nr(n.hn), nr(n.hl), ...tip.map((_, i) => n.li_[i] || null)] : []; r.getCell(4).value = f(`IF(A${q}="",0,SUMIF(Încăperi!$A$4:$A$${Z.i},A${q},Încăperi!$D$4:$D$${Z.i}))`, n ? N.filter(x => x.n === n.n).reduce((t, x) => t + x.u, 0) : 0); for (let k = 1; k <= 7 + TOTTIP; k++) { const c = r.getCell(k); c.border = bord; if (k !== 4) c.font = ALB; if (k > 2) c.numFmt = '#,##0.00' } lista(Nv, `B${q}`, `"${EXT.join(',')}"`) }

  titlu(Ic, 'Încăperi'); Ic.columns = [18, 30, 28, 14, 18, 18, 16, 14].map(width => ({ width })); Ic.getRow(3).values = ['Nivelul', 'Încăperea', 'Pardoseala', 'Arie utilă (mp)', 'Hidroizolație la pardoseală', 'Lungime placată cu faianță (m)', 'Înălțimea faianței (m)', 'Faianță (mp)']; cap(Ic.getRow(3)); Ic.getRow(3).height = 48
  for (let q = 4; q <= Z.i; q++) { const x = I[q - 4], r = Ic.getRow(q); r.values = x ? [x.niv, x.n, String(x.p || '').trim() || null, nr(x.a), areHidro(x) ? 'Da' : 'Nu', nr(x.fp), nr(x.fh)] : []; r.getCell(8).value = f(`F${q}*G${q}`, x ? (num(x.fp) || 0) * (num(x.fh) || 0) : 0); for (let k = 1; k < 9; k++) { const c = r.getCell(k); c.border = bord; if (k < 8) c.font = ALB; if (k === 4 || k > 5) c.numFmt = '#,##0.00' } lista(Ic, `E${q}`, '"Da,Nu"') }

  titlu(Go, 'Uși și ferestre'); Go.columns = [12, 18, 24, 12, 12, 10, 14].map(width => ({ width })); Go.getRow(3).values = ['Cod', 'Tipul', 'În peretele', 'Lățime (m)', 'Înălțime (m)', 'Bucăți', 'Suprafață (mp)']; cap(Go.getRow(3))
  ;[INEXT, INSUB, ...tip.map(t => t.n)].forEach((t, i) => { Go.getCell(`I${4 + i}`).value = t }); Go.getCell('I3').value = 'Pereți posibili'; Go.getColumn('I').width = 24
  for (let q = 4; q <= Z.g; q++) { const x = C.gol[q - 4], r = Go.getRow(q); ['A', 'B', 'C', 'D', 'E', 'F'].forEach((k, i) => { r.getCell(k).value = x ? [x.n || null, x.t, x.p || null, nr(x.l), nr(x.h), nr(x.b)][i] : null }); r.getCell(7).value = f(`D${q}*E${q}*F${q}`, x ? (num(x.l) || 0) * (num(x.h) || 0) * (num(x.b) || 0) : 0); for (let k = 1; k < 8; k++) { const c = r.getCell(k); c.border = bord; if (k < 7) c.font = ALB; if (k === 4 || k === 5 || k === 7) c.numFmt = '#,##0.00' } lista(Go, `B${q}`, `"${GOL.join(',')}"`); lista(Go, `C${q}`, `$I$4:$I$${5 + tip.length}`) }

  titlu(Q, 'Listă de cantități', 'Estimare pentru buget și cereri de ofertă. Pentru execuție, cantitățile se verifică pe planșe.'); Q.getCell('A3').value = [v.denumire, v.adresa, v.localitate].filter(Boolean).join(', ')
  Q.columns = [6, 40, 8, 13, 11, 15, 14, 16, 46, 50].map(width => ({ width })); const h = Q.getRow(5); h.values = ['Nr.', 'Articolul', 'UM', 'Cantitate netă', 'Pierderi (%)', 'Cantitate cu pierderi', 'Preț unitar (lei, fără TVA)', 'Valoare (lei, fără TVA)', 'Cum s-a calculat', 'Specificația din memoriu']; cap(h); h.height = 48
  let q = 6, nc = 0, na = 0, ini = 0; const totaluri = [], inchide = () => { if (!ini || ini === q) { ini = 0; return } const r = Q.getRow(q); r.getCell(2).value = 'Total capitol'; r.getCell(8).value = f(`SUM(H${ini}:H${q - 1})`, 0); for (let k = 1; k < 11; k++) { r.getCell(k).font = { bold: true }; r.getCell(k).border = bord } r.getCell(8).numFmt = '#,##0.00'; totaluri.push(`H${q}`); q++; ini = 0 }
  for (const x of L) { const r = Q.getRow(q)
    if (x.cap) { inchide(); const r = Q.getRow(q); nc++; na = 0; r.getCell(1).value = nc; r.getCell(2).value = x.cap; r.getCell(9).value = x.d || null; for (let k = 1; k < 11; k++) { r.getCell(k).fill = plin('FFDDE3EA'); r.getCell(k).font = { bold: k < 9, size: k < 9 ? 12 : 11 }; r.getCell(k).border = bord } r.getCell(1).alignment = { horizontal: 'center' }; q++; ini = q; continue }
    na++; r.getCell(1).value = `${nc}.${na}`; r.getCell(2).value = x.n; r.getCell(3).value = x.u; r.getCell(4).value = x.gol ? null : f(x.f, x.q); r.getCell(5).value = x.w ? f(`Date!$B$${RAND[x.w]}`, num(C.v[x.w])) : 0; r.getCell(6).value = f(`IF(D${q}="","",ROUND(D${q}*(1+E${q}/100),2))`, isFinite(x.q) ? cuPierdere(x, P) : NaN); if (!x.inf) r.getCell(8).value = f(`IF(OR(F${q}="",G${q}=""),"",ROUND(F${q}*G${q},2))`, ''); r.getCell(9).value = x.gol ? 'De completat' : x.o + (x.inf ? '. Informativ, fără preț' : ''); r.getCell(10).value = x.sp || null
    for (let k = 1; k < 11; k++) { const c = r.getCell(k); c.border = bord; c.alignment = { wrapText: true, vertical: 'top', horizontal: k === 1 || k === 3 ? 'center' : undefined }; if (k > 3 && k < 9) c.numFmt = k === 5 ? '0.##' : '#,##0.00' } r.getCell(7).font = ALB; r.getCell(5).numFmt = '0'
    if (x.inf) for (const k of [7, 8]) r.getCell(k).fill = plin('FFE4E4E4')
    if (x.gol) { r.getCell(4).fill = plin('FFFFF4CC'); r.getCell(4).font = ALB } else if (!isFinite(x.q)) r.getCell(4).fill = plin('FFFFF4CC')
    r.height = 15 * Math.max(1, Math.ceil(x.n.length / 38), Math.ceil(String(r.getCell(9).value || '').length / 44), Math.min(6, Math.ceil(String(x.sp || '').length / 46))) + 3; q++ }
  inchide(); const t = Q.getRow(q); t.getCell(2).value = 'Total fără TVA'; t.getCell(8).value = f(totaluri.join('+'), 0); t.getCell(8).numFmt = '#,##0.00'; for (let k = 1; k < 11; k++) { t.getCell(k).font = { bold: true, size: 12 }; t.getCell(k).border = bord }
  Q.getCell(`A${q + 2}`).value = 'Celulele galbene așteaptă date: fie din proiectul de specialitate, fie din foile „Date”, „Niveluri”, „Încăperi” sau „Uși și ferestre”.'; Q.views = [{ state: 'frozen', ySplit: 5, xSplit: 2 }]; Q.pageSetup.printTitlesRow = '5:5'
  for (const w of [Q, D, Nv, Ic, Go]) { w.eachRow(r => r.eachCell({ includeEmpty: true }, c => { c.font = { size: 11, ...(c.font || {}), name: 'Calibri' } })); w.pageSetup = { ...w.pageSetup, paperSize: 9, orientation: w === D ? 'portrait' : 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } }
  return new Blob([await W.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}
