// Datele pentru formularul oficial F_A_01, pe [tabel, rând, celulă]; eticheta așteptată se verifică la completare
import { CAMP, val, activ } from './campuri.js'
import { suprafete } from './compune.js'
import { F_A_01, areEx, interv, desf } from './autorizare-auto.js'

const n1 = s => String(s ?? '').replace(/\s+/g, ' ').trim()
const mii = x => /^\d{4,}$/.test(x) ? (+x).toLocaleString('ro-RO') : x
const VERIF = ['rez', 'foc', 'ig', 'sig', 'zg', 'en']
// Privind terenul din stradă: latura din dreapta și cea din stânga
const DR = { Nord: 'Vest', Sud: 'Est', Est: 'Nord', Vest: 'Sud' }
export function retrageri(P) {
  const g = n => P.vecini.find(x => x.n === n), op = { Nord: 'Sud', Sud: 'Nord', Est: 'Vest', Vest: 'Est' }
  const str = P.vecini.filter(x => x.r === 'stradă'), f = str.find(x => g(op[x.n])?.r === 'spate') || str[0]; if (!f) return {}
  return { strada: f.d, dr: g(DR[f.n]).d, st: g(op[DR[f.n]]).d, sp: g(op[f.n]).d }
}
export function valoriAC(P, { adresa, ziua, nume, sector5 }) {
  const v = P.v, act = P.act || {}, V = id => { const f = CAMP[id]; return activ(f, P) ? n1(val(f, P)) : '' }, L = []
  const pune = (t, r, c, et, x, p) => L.push({ t, r, c, et, x, p })
  const imp = v.sol_calitate === 'împuternicit al titularului', firma = v.sol_tip === 'Firmă'
  if (!sector5) pune(1, 1, 0, 'Instituția', v.c_catre)
  ;[[1, 0, 'Nume și prenume', nume], [1, 1, 'CNP', act.cnp], [3, 0, 'Seria', act.serie], [3, 1, 'Numărul', act.nr], [3, 2, 'Eliberat de', act.elib], [3, 3, 'La data', ziua(act.data)],
    [5, 0, 'Județul', v.d_judet], [5, 1, 'Municipiul', v.d_loc], [5, 2, 'Satul', v.d_sat], [6, 0, 'Strada', v.d_str], [6, 1, 'Nr.', v.d_nr], [6, 2, 'Sc.', v.d_sc], [6, 3, 'Et.', v.d_et], [6, 4, 'Ap.', v.d_ap], [6, 5, 'Cod', v.sol_cp], [6, 6, 'Țara', v.d_tara],
    [8, 0, 'Telefon', v.sol_tel], [8, 1, 'E-mail', v.sol_email], [10, 0, 'În calitate', firma || imp ? v.beneficiar : ''], [10, 1, 'CUI', firma ? v.sol_cui : '']].forEach(a => pune(2, ...a))
  pune(4, 1, 0, 'Certificatului', [V('cu_nr'), ziua(v.cu_data)].filter(Boolean).join(' / ')); pune(4, 1, 1, 'emis de', V('cu_emitent'))
  const sec = V('ac_sec'), fn = desf(v) ? V('ace_fn') : V('functiune'); pune(5, 2, 0, '', [n1(v.denumire), fn && 'Funcțiunea principală: ' + fn, sec && 'Funcțiuni secundare: ' + sec].filter(Boolean), 0)
  const imobil = (t, r, m) => [[0, 1, 'Număr cad', m.cad], [0, 2, 'Carte', m.cf], [1, 0, 'Județul', m.judet], [1, 1, 'Municipiul', m.loc], [1, 2, 'Satul', m.sat], [2, 0, 'Strada', m.str], [2, 1, 'Nr.', m.nr], [2, 2, 'Sc.', m.sc], [2, 3, 'Et.', m.et], [2, 4, 'Ap.', m.ap], [2, 5, 'Cod', m.cp], [2, 6, 'Țara', m.cad || m.str || m.loc ? 'România' : '']].forEach(([a, ...b]) => pune(t, r + a, ...b))
  const a = adresa(v.adresa)
  const tip = v.imob_tip || '', un = k => { const m = new RegExp(`(?:^|[\\s,])(?:${k})\\.?\\s*([\\w/-]+)`, 'i').exec(a.rest); return m ? m[1] : '' }
  imobil(6, 3, { cad: v.cadastral, cf: v.cf, judet: v.judet, loc: v.localitate, sat: v.sat, str: a.str + (un('bl|bloc') ? ', bl. ' + un('bl|bloc') : ''), nr: a.nr, sc: un('sc|scara'), et: un('et|etaj'), ap: un('ap|apartament'), cp: v.cod_postal })
  P.imob.slice(0, 6).forEach((m, i) => imobil(13, 2 + 4 * i, m))
  pune(7, 2, 0, 'Nr.', [n1(v.nr), ziua(v.data)].filter(Boolean).join(' / ')); pune(7, 2, 1, 'Elaborator', [n1(v.proiectant), V('ac_sediu')].filter(Boolean).join(', '))
  pune(7, 3, 0, 'Proiectant autor', v.arhitect); pune(7, 3, 1, 'Nr. TNA', V('ac_tna')); pune(7, 3, 2, 'Ingineri', String(v.ac_ing || '').split('\n').map(n1).filter(Boolean).join('; '))
  VERIF.forEach((k, i) => { pune(8, 2 + i, 0, '', V('ac_v_' + k)); pune(8, 2 + i, 1, 'Referat', V('ac_r_' + k)) })
  pune(9, 1, 0, 'Valoarea lucr', mii(V('ac_val_l'))); pune(9, 1, 1, 'Valoarea ob', mii(V('ac_val_o'))); pune(9, 1, 2, 'Durata', V('ac_durata'))
  const an = String(val(CAMP.ac_anexe, P)).split('|').filter(Boolean).map(x => x[0]), ORD = 'abcde_fghijklmnopq'
  if (an.includes('e')) pune(10, 6, 0, 'avizele', String(val(CAMP.ac_avize, P)).split('\n').map(x => n1(x).replace(/^[-•]\s*/, '')).filter(Boolean), 1)
  pune(12, 1, 0, 'Data', ziua(v.ac_data)); pune(12, 1, 1, 'Solicitantul', nume)

  // Anexa tehnică
  const S = suprafete(P), F = x => isFinite(x) ? x.toLocaleString('ro-RO', { maximumFractionDigits: 2 }) : '', ex = areEx(v), pr = !desf(v), R = pr ? retrageri(P) : {}
  const d = (e, p) => { const E = interv(v) ? V(e) : '', Q = pr ? n1(p) : ''; return E && Q ? `${E} / ${Q}` : E || Q }
  pune(15, 1, 0, 'Suprafața', v.s_teren); pune(15, 2, 0, 'Acces', V('ac_strada')); pune(15, 4, 0, 'Servituți', v.sarcini)
  ;['ac_ampl', 'ac_morf', 'ac_front', 'ac_curte'].forEach((k, i) => pune(15, 6, i, ['Tip', 'Tipologie', 'Front', 'Curte'][i], V(k)))
  ;[R.strada, R.dr, R.st, R.sp].forEach((x, i) => pune(15, 8, i, 'față de', x))
  pune(15, 10, 1, '', F(S.potEx)); pune(15, 10, 3, '', F(S.cutEx)); pune(15, 11, 1, '', F(S.pot)); pune(15, 11, 3, '', F(S.cut))
  ;['c', 'd', 'u'].forEach((k, i) => { pune(16, 1, i + 1, 'Suprafa', ex ? F(S.ex[k]) : '0'); pune(16, 2, i + 1, '', ex ? F(S.ds[k]) : '0'); pune(16, 3, i + 1, '', ex ? F(S.mt[k]) : '0'); pune(16, 4, i + 1, '', F(S.pr[k])); pune(16, 5, i + 1, '', F(S.tot[k])) })
  const final = k => pr ? F(S.clad[k]) : '', exs = k => interv(v) ? F(S.ex[k]) : '', doi = k => [exs(k), final(k)].filter(Boolean).join(' / ')
  pune(17, 2, 0, 'NIS', V('ac_nis')); pune(17, 2, 1, 'Nr. cad', V('ac_cadc')); pune(17, 2, 2, 'Identificator', V('ac_ie')); pune(17, 2, 3, 'Nr. carte', v.cf)
  pune(17, 4, 0, 'Denumirea', V('ac_den')); pune(17, 4, 1, 'Descriere', V('ac_desc'))
  pune(17, 6, 0, 'Destinația', d('ace_fn', v.functiune)); pune(17, 6, 1, 'Funcțiuni', sec); pune(17, 6, 2, 'Regim', V('ac_rj')); pune(17, 6, 3, 'Zonă', V('ac_zf'))
  pune(17, 7, 0, 'Anul constr', V('ac_an')); pune(17, 7, 1, 'Anul ultimei', V('ac_renov')); pune(17, 7, 2, 'Durata', V('ac_viata'))
  pune(17, 8, 0, 'Regim', d('ace_regim', v.regim)); pune(17, 8, 1, 'Înălțimea la', d('ace_hc', v.h_cor)); pune(17, 8, 2, 'Înălțimea max', d('ace_hm', v.h_tot)); pune(17, 8, 3, 'Cota', pr ? v.cta : '', 1); pune(17, 8, 3, 'Cota', V('ac_ctn'), -1)
  ;['c', 'd', 'u'].forEach((k, i) => pune(17, 10, i, 'Suprafa', doi(k))); pune(17, 10, 3, 'Volum', d('ace_vol', mii(V('ac_vol'))))
  pune(17, 12, 0, 'Sistem', d('ace_sis', V('ac_sis'))); pune(17, 12, 1, 'Material', d('ace_mat', V('ac_mat'))); pune(17, 12, 2, 'Clasa', [V('ac_rs'), V('ac_rs') && pr && V('ac_rsp')].filter(Boolean).join(' / '))
  pune(17, 14, 0, 'Acoperiș', d('ace_acop', V('ac_acop'))); pune(17, 14, 1, 'Învelitoare', d('ace_inv', V('ac_inv'))); pune(17, 14, 2, 'Finisaj', d('ace_fin', V('ac_fin'))); pune(17, 14, 3, 'Sistem', d('ace_inc', V('ac_inc')))
  pune(17, 16, 0, 'Nivel', d('ace_stab', V('ac_stab'))); pune(17, 16, 1, 'Număr', d('ace_util', V('ac_utiliz')))
  if (pr) {
    if (P.tip === 'locuinta') { pune(18, 3, 0, 'Număr', v.l_unitati); [1, 2, 3, 4, 5].forEach(k => pune(18, 3, k, '', V('ac_c' + k))) }
    CAP.forEach(([k, r, c, et]) => pune(18, r, c, et, V('ac_k_' + k))); pune(18, 9, 0, 'Alte', V('ac_alte'))
    ;[[2, 0, 'garaje', V('ac_garaje')], [2, 1, 'parcaje', v.parcare], [2, 2, 'parcaje pentru', V('ac_bici')], [2, 3, 'alei car', V('ac_caros')], [3, 0, 'alei pie', V('ac_piet')], [3, 1, 'alte', V('ac_platf')], [3, 2, 'arbori', V('ac_arbori')], [3, 3, 'spații', v.s_verde]].forEach(a => pune(19, ...a))
  }
  pune(20, 1, 0, 'Modul', v.gunoi); pune(20, 1, 1, 'Alte', V('ac_foc')); pune(20, 2, 0, 'Măsuri', V('ac_mediu')); pune(20, 2, 1, 'Alte', V('ac_masuri'))
  pune(21, 1, 0, 'Numele', [v.proiectant, v.arhitect].map(n1).filter(Boolean).join(' / ')); pune(21, 1, 1, 'Data', ziua(v.data))

  // Casete: [tabel sau null pentru textul dintre tabele, rând, text]
  const B = [], bif = (...x) => B.push(x), lista = id => String(val(CAMP[id], P)).split('|').filter(Boolean)
  bif(3, 1, v.ac_titular || CAMP.ac_titular.v); bif(null, 0, desf(v) ? 'desființare' : 'construire')
  bif(null, 0, { 'lucrări inginerești': 'lucrări inginerești', 'construcții cu caracter special': 'construcții speciale' }[v.c_incadrare] || 'clădiri și amen'); if (v.ac_oe) bif(null, 0, 'Autorizației de amenajare')
  const teren = (t, r, x) => { if (/^Teren/.test(x)) bif(t, r, 'teren'); if (/onstrucții/.test(x)) bif(t, r, 'construcții') }
  teren(6, 3, tip); P.imob.slice(0, 6).forEach((m, i) => teren(13, 2 + 4 * i, m.tip || ''))
  bif(7, 1, { 'autorizarea desființării': 'Proiect pentru autorizarea desf', 'intervenții asupra clădirilor existente': 'Proiect pentru interv', 'autorizarea amenajării': 'Proiect pentru autorizarea amen' }[V('ac_pr')] || 'Proiect pentru autorizarea constr')
  if (v.ac_cc) bif(8, 1, v.ac_cc); an.forEach(k => bif(10, ORD.indexOf(k) + 1, k + ')'))
  lista('ac_lucrari').forEach(x => { const i = x.indexOf(': '), o = F_A_01[x.slice(0, i)]?.[x.slice(i + 2)]; if (o) { bif(14, o[0], o[1]); o.slice(2).forEach(q => bif(14, ...q)) } })
  bif(15, 1, ex ? 'nu este liber' : 'liber'); if (v.ac_acces) bif(15, 2, v.ac_acces)
  const lu = val(CAMP.ac_lucrari, P); if (/realizează construcția nouă: în zona de protecție|B\.2 (monument|în zona de protecție)/.test(lu)) bif(15, 3, 'terenul se află în zona'); if (/nouă: în zone construite protejate|B\.2 în zone construite/.test(lu)) bif(15, 3, 'terenul se află în zone')
  bif(17, 3, V('ac_obiect')); bif(17, 3, interv(v) ? 'existentă' : 'propusă')
  if (pr && P.tip === 'locuinta') lista('ac_loc').forEach(x => bif(18, 2, x))
  lista('ac_utilit').forEach(x => bif(19, 1, x)); if (V('ac_alteut')) bif(19, 1, 'alte utilități')
  return { L, B, alteUtil: V('ac_alteut'), cu: an.includes('e') && [V('cu_nr'), ziua(v.cu_data)] }
}
// Capacități funcționale: cheie, rând, celulă, eticheta din formular
export const CAP = [['san', 5, 0, 'sănătate'], ['inv', 5, 1, 'învățământ'], ['cul', 5, 2, 'cultură'], ['hot', 6, 0, 'hoteliere'], ['clt', 6, 1, 'culte'], ['adm', 6, 2, 'administrative'], ['com', 7, 0, 'comerț'], ['ali', 7, 1, 'alimentație'], ['srv', 7, 2, 'servicii'], ['spo', 7, 3, 'sport'], ['agr', 8, 0, 'agricole'], ['pro', 8, 1, 'producție'], ['dep', 8, 2, 'depozitare']]
