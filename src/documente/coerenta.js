// Verifică dacă memoriul spune același lucru peste tot și dacă textele propuse mai corespund datelor din proiect
import { nr } from './detaliu-arh.js'
import { sectiuni, activ, propus, val, VECHI, FOC_VECHI } from './campuri.js'
const T = x => String(x ?? '').trim(), f2 = n => n.toLocaleString('ro-RO', { maximumFractionDigits: 2 })
export const amprenta = s => { let h = 5381; for (const c of T(s)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36) }
// '' = la zi; 'schimbat' = datele s-au modificat după ce a fost propus textul
export const stareText = (f, P) => { const s = P.sg?.[f.id]; return s && T(P.v[f.id]) && amprenta(propus(f, P)) !== s ? 'schimbat' : '' }
export const neatins = (f, P) => amprenta(P.v[f.id]) === P.sg?.[f.id]
const regimDin = s => { const m = [...T(s).matchAll(/(?:\b\d?s\s?\+\s?)?(?:\bd\s?\+\s?)?\bp(?:\s?\+\s?\d+(?!\d)\s?(?:e\b|etaje?\b)?)?(?:\s?\+\s?m\b)?/ig)].find(x => /\+/.test(x[0])); if (!m) return null; const x = m[0].toLowerCase().replace(/\s/g, ''), e = /p\+(\d+)/.exec(x); return { sub: /^\d?s\+/.test(x), dem: /(^|\+)d\+/.test(x), et: e ? +e[1] : 0, m: /\+m$/.test(x), t: m[0].trim() } }
const acelasi = (a, b) => a.sub === b.sub && a.dem === b.dem && a.et === b.et && a.m === b.m
const ABROGATE = [[/\b50\s?\/\s?1991\b/, 'Legea nr. 50/1991'], [/\b350\s?\/\s?2001\b/, 'Legea nr. 350/2001'], [/\b10\s?\/\s?1995\b/, 'Legea nr. 10/1995']]

export function coerenta(doc, P) {
  const v = P.v, R = [], e = t => R.push({ c: 'err', t }), w = t => R.push({ c: 'warn', t }), n = id => nr(v[id]), desf = v.c_operatie === 'DESFIINȚARE'
  const F = [...new Map(sectiuni(doc, P).flatMap(s => s.f).filter(f => f.id && activ(f, P)).map(f => [f.id, f])).values()]
  const texte = F.filter(f => ['area', 'text', 'tabel'].includes(f.k) && T(val(f, P)))
  const vechi = texte.filter(f => stareText(f, P) === 'schimbat')
  if (vechi.length) e(`Datele proiectului s-au schimbat după ce au fost propuse aceste texte: ${vechi.map(f => f.l).join('; ')}. Actualizează-le sau verifică-le`)
  const gen = texte.filter(f => f.lung && f.k === 'area' && neatins(f, P))
  if (gen.length) w(`${gen.length} texte sunt încă cele propuse, fără adaptare. Citește-le și păstrează doar ce este adevărat pentru proiect: ${gen.map(f => f.l).join('; ')}`)

  if (doc === 'arh' || doc === 'ac') {
    const r = regimDin(v.regim), nume = P.niv.map(x => T(x.n).toLowerCase()).filter(Boolean)
    if (r && !desf && nume.length) { const et = nume.filter(x => /^etaj/.test(x)).length, sub = nume.some(x => /^subsol/.test(x)), dem = nume.some(x => /^demisol/.test(x)), man = nume.some(x => /^mansard/.test(x))
      if (r.et !== et || r.sub !== sub || r.dem !== dem || r.m !== man) e(`Regimul de înălțime este ${T(v.regim)}, dar nivelurile introduse sunt: ${P.niv.map(x => x.n).filter(Boolean).join(', ')}`) }
    const d = regimDin(v.denumire); if (r && d && !acelasi(r, d)) e(`În denumire apare ${d.t}, iar regimul de înălțime propus este ${T(v.regim)}`)
    if (n('h_cor') > n('h_tot')) e(`Înălțimea la cornișă (${T(v.h_cor)} m) este mai mare decât înălțimea maximă (${T(v.h_tot)} m)`)
    const nd = P.niv.flatMap(x => x.inc).filter(i => /^dormitor/i.test(T(i.n))).length, sc = /(\d+)\s+dormito/i.exec(T(v.l_camere))
    if (P.tip === 'locuinta' && n('l_unitati') === 1 && nd && sc && +sc[1] !== nd) e(`Scrie „${T(v.l_camere)}”, dar în lista încăperilor sunt ${nd} dormitoare`)
    const fara = P.niv.flatMap(x => x.inc.filter(i => T(i.n) && !(nr(i.a) > 0)).map(i => `${i.n} (${x.n})`)); if (fara.length) w(`Încăperi fără suprafață: ${fara.join(', ')}`)
    if (!/gaz/i.test(T(v.gaz)) && /^(nu|fără)/i.test(T(v.gaz)) && /gaz/i.test(T(v.incalzire))) e('Încălzirea folosește gaze, dar la utilități scrie că nu există racord de gaze')
    const L = P.vecini, g = x => L.find(y => y.n === x), pr = (a, b, t) => { const x = nr(g(a)?.l), y = nr(g(b)?.l); return x > 0 && y > 0 ? [x, y] : null }, A = pr('Nord', 'Sud'), B = pr('Est', 'Vest'), S = n('s_teren')
    if (A && B && S > 0) { const mx = (A[0] + A[1]) / 2 * (B[0] + B[1]) / 2; if (S > mx * 1.05) e(`Laturile introduse dau cel mult ${f2(mx)} mp, dar terenul are ${f2(S)} mp`); else if (S < mx * 0.75) w(`Laturile introduse dau aproximativ ${f2(mx)} mp, mult peste cei ${f2(S)} mp ai terenului. Verifică lungimile`) }
  }
  if (doc === 'pud') {
    const l = /(\d+)\s+(?:de\s+)?loturi/i.exec(T(v.denumire)); if (l && n('p_loturi') && +l[1] !== n('p_loturi')) e(`În denumire sunt ${l[1]} loturi, iar în memoriu ${T(v.p_loturi)}`)
    const r = regimDin(v.p_rh), d = regimDin(v.denumire); if (r && d && !acelasi(r, d)) e(`În denumire apare ${d.t}, iar regimul propus este ${T(v.p_rh)}`)
  }
  // cifre scrise în texte, comparate cu datele proiectului
  const S = n('s_teren'), P0 = [n('pot_max'), n('p_pot')], C0 = [n('cut_max'), n('p_cut')]
  if (doc === 'arh') { const p = P.niv.find(x => /^parter/i.test(T(x.n))), ac = n('ac') || nr(p?.a), cut = P.niv.filter(x => x.cut).reduce((t, x) => t + (nr(x.a) || 0), 0); if (S > 0) { P0.push(ac / S * 100); C0.push(cut / S) } }
  for (const f of texte) { const t = T(val(f, P)), dif = (re, bune, u, ce) => { const B = bune.filter(x => isFinite(x) && x > 0); if (!B.length) return; for (const m of t.matchAll(re)) { const x = nr(m[1]); if (x > 0 && !B.some(b => Math.abs(b - x) < 0.02)) { e(`„${f.l}”: scrie ${ce} ${m[1]}${u}, dar în datele proiectului este ${[...new Set(B.map(f2))].join(' sau ')}${u}`); return } } }
    dif(/(?:terenul(?:ui)? (?:are|în|cu)[^.\d]{0,30}|teren (?:de|în suprafață de) )(\d[\d.,]*\d|\d)\s?mp/gi, [S, S - (nr(P.ind?.ced) || 0), ...String(v.p_terenuri || '').match(/[\d.,]+(?=\s*mp)/g)?.map(nr) || []], ' mp', 'teren de')
    if (!['limite_cond', 'p_d_vec', 'doc_urb', 'ret_obs'].includes(f.id)) { dif(/\bPOT\b[^\d.;]{0,25}(\d+(?:,\d+)?)\s?%/g, P0, ' %', 'POT'); dif(/\bCUT\b[^\d.;]{0,25}(\d+(?:[,]\d+)?)(?!\s?%|\d)/g, C0, '', 'CUT') } }
  // acte înlocuite; proiectele începute înainte de 25.08.2026 le pot cita
  const inceput = doc === 'pud' ? v.p_regim === VECHI : T(v.cu_data) && T(v.cu_data) < '2026-08-25', tot = texte.map(f => T(val(f, P))).join('\n')
  if (!inceput) for (const [re, l] of ABROGATE) if (re.test(tot)) e(`${l} este citată în memoriu, dar a fost înlocuită de Legea nr. 169/2026`)
  if (doc === 'arh' && v.foc_reg !== FOC_VECHI && /P\s?118\s?[-/]\s?(19)?99\b/i.test(tot)) e('În texte apare normativul de incendiu din 1999, dar proiectul aplică P 118/1-2025')
  if (T(v.cu_data) && T(v.data) && v.cu_data > v.data) e('Data memoriului este înaintea datei certificatului de urbanism')
  return R
}
