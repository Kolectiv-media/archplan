// Ce se deduce din memoriul de arhitectură pentru cererea de autorizație (F_A_01). Fără importuri: îl folosește campuri.js
const NOU = 'Construire nouă'
const nr = x => { let s = String(x ?? '').replace(/[^\d.,]/g, ''); if (!s) return NaN; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return parseFloat(s) }
const T = x => String(x ?? '').trim(), fp = x => T(x).replace(/[.;\s]+$/, '')
export const desf = v => v.c_operatie === 'DESFIINȚARE'
export const interv = v => desf(v) || (v.lucrare || NOU) !== NOU
export const areEx = v => interv(v) || nr(v.s_ex) > 0

// Categoriile de lucrări: grupă → opțiune → [rândul din tabel, textul de după casetă, casetele-părinte]
const A1 = [3, 'A.1'], IP = [4, 'construcții pentru instituții']
const pub = Object.fromEntries(['sănătate', 'asistență socială', 'învățământ', 'cultură', 'turism', 'culte', 'administrație și finanțe', 'comerț', 'servicii', 'sport', 'recreere'].map(x => [x, [4, 'pentru ' + x, A1, IP]]))
const rand = (r, o) => Object.fromEntries(o.map(x => [x, [r, x]]))
export const F_A_01 = {
  'A. Unde se realizează construcția nouă': rand(2, ['în afara zonelor de protecție a monumentelor istorice', 'în zona de protecție a monumentelor istorice', 'în afara zonelor construite protejate', 'în zone construite protejate']),
  'A.1 Locuințe noi': { individuale: [3, 'individuale', A1], semicolective: [3, 'semicolective', A1], colective: [3, 'colective', A1] },
  'A.1 Instituții publice și servicii, clădiri noi': pub,
  'A.2 Clădiri industriale noi': { 'pentru producție': [5, 'pentru producție', [5, 'A.2']], 'pentru depozitare': [5, 'pentru depozitare', [5, 'A.2']] },
  'A.3 Clădiri agricole noi': { 'pentru producție': [6, 'pentru producție', [6, 'A.3']], 'pentru depozitare': [6, 'pentru depozitare', [6, 'A.3']] },
  'A.4 Caracter special': { 'clădiri / construcții cu caracter special': [6, 'A.4'] },
  'B. Felul intervenției': { ...rand(7, ['reparații capitale', 'intervenție în primă urgență', 'extindere a amprentei la sol și a volumului', 'supraetajare', 'refuncționalizare / schimbare de destinație', 'consolidare', 'modernizare, reabilitare', 'strămutare', 'reconstruire', 'conservare și restaurare', 'remodelare exterioară', 'mansardare', 'remodelare interioară', 'desființare sau demontare parțială sau totală', 'desființare sau demontare totală', 'conservare la întreruperea temporară a execuției']) },
  'B. Construcția existentă': { 'B.1 alta decât cele de la B.2 și B.3': [8, 'B.1'], 'B.2 monument istoric': [10, 'construcții monument istoric', [9, 'B.2']], 'B.2 în zona de protecție a monumentelor istorice': [10, 'construcții în zona de protecție', [9, 'B.2']], 'B.2 în zone construite protejate': [10, 'construcții în zone construite', [9, 'B.2']], 'B.2 cu valoare arhitecturală sau istorică deosebită': [10, 'construcții cu valoare', [9, 'B.2']], 'B.3 cu caracter special, neîncadrată la B.2': [11, 'nu se încadrează', [11, 'B.3']], 'B.3 cu caracter special, încadrată la B.2': [11, 'se încadrează', [11, 'B.3']] },
  'C. Amenajări': Object.fromEntries(['amenajări civile', 'amenajări și îmbunătățiri funciare', 'construcții provizorii / cu caracter temporar', 'cercetarea / prospectarea terenurilor, foraje, excavări', 'cercetări pentru zăcăminte naturale', 'spații verzi, plantate', 'spații publice', 'organizare de șantier'].map((x, i) => [x, [13, `C.${i + 1}`]])),
  'D. Lucrări inginerești': Object.fromEntries(['infrastructură de transport', 'infrastructură energetică', 'rețele de comunicații electronice', 'gospodărirea apelor', 'hidrotehnice', 'miniere', 'alte lucrări de interes public'].map((x, i) => [x, [15, `D.${i + 1}`]])) }
export const LUCRARI_AC = Object.fromEntries(Object.entries(F_A_01).map(([g, o]) => [g, Object.keys(o)]))

export const ANEXE_AC = { a: 'extras de plan cadastral și extras de carte funciară, sub 30 de zile', b: 'actele care atestă dreptul titularului', c: 'proiectul pentru autorizare', d: 'referatele de verificare', e: 'avizele și acordurile din certificatul de urbanism', f: 'punctul de vedere sau actul autorității de mediu', g: 'declarația pentru avize aprobate tacit', h: 'acordul vecinilor', i: 'expertiza preliminară privind influența asupra vecinătăților', j: 'expertizele tehnice, la construcții existente', k: 'raportul nZEB', l: 'auditul energetic, la clădiri existente', m: 'proiectul pentru acordul administratorului drumului', n: 'dovada luării în evidență la OAR', o: 'devizul general', p: 'dovada plății taxelor', q: 'anexa la cerere (este în același fișier)' }
export const UTIL_AC = ['apă', 'canalizare', 'energie electrică', 'energie termică', 'gaze naturale', 'telefonizare', 'salubritate', 'transport urban']

const areUtil = x => T(x) && !/^(nu\b|fără|nu este|inexist)/i.test(T(x))
const camere = s => { const N = { o: 1, un: 1, una: 1, două: 2, doua: 2, trei: 3, patru: 4, cinci: 5 }; let t = 0; for (const m of T(s).toLowerCase().matchAll(/(\d+|(?<![a-zăâîșț])(?:o|un|una|două|doua|trei|patru|cinci))\s+(?:de\s+)?(?:camer|dormito|living|birou|cameră)/g)) t += +m[1] || N[m[1]]; return t }
export const AUTO = {
  lucrari: ({ v, tip }) => {
    const r = new Set(), cu = T(v.c_lucrari).split('|'), are = (g, o) => cu.includes(g + ': ' + o), zU = 'A. Unde se află construcția nouă', zA = 'A. Unde se realizează construcția nouă', zB = 'B. Intervenții asupra construcțiilor existente', zE = 'B. Construcția existentă', zF = 'B. Felul intervenției'
    if (!interv(v) && (v.c_incadrare || 'clădiri și amenajări') !== 'lucrări inginerești') {
      if (are(zU, 'în afara zonei de protecție a monumentelor')) r.add(zA + ': în afara zonelor de protecție a monumentelor istorice')
      if (are(zU, 'în zona de protecție a monumentelor')) r.add(zA + ': în zona de protecție a monumentelor istorice')
      for (const o of ['în afara zonelor construite protejate', 'în zone construite protejate']) if (are(zU, o)) r.add(zA + ': ' + o)
      if (tip === 'locuinta' && nr(v.l_unitati) === 1) r.add('A.1 Locuințe noi: individuale')
      if (tip === 'birouri') r.add('A.1 Instituții publice și servicii, clădiri noi: servicii')
      if (tip === 'comercial') r.add('A.1 Instituții publice și servicii, clădiri noi: comerț')
      if (tip === 'hala') { const a = T(v.functiune) + ' ' + T(v.h_activ); if (/produc/i.test(a)) r.add('A.2 Clădiri industriale noi: pentru producție'); if (/depozit/i.test(a)) r.add('A.2 Clădiri industriale noi: pentru depozitare') }
    } else if (!desf(v)) {
      const L = v.lucrare, x = T(v.lucrari)
      if (L === 'Extindere') r.add(zF + ': extindere a amprentei la sol și a volumului')
      if (L === 'Schimbare de destinație') r.add(zF + ': refuncționalizare / schimbare de destinație')
      if (L === 'Amenajare spațiu existent') r.add(zF + ': remodelare interioară')
      if (/consolid/i.test(x)) r.add(zF + ': consolidare'); if (/supraetaj/i.test(x)) r.add(zF + ': supraetajare'); if (/mansard/i.test(x)) r.add(zF + ': mansardare')
    }
    const b = { 'B.1. la alte clădiri decât cele de la B.2 și B.3': 0, 'B.2. monument istoric': 1, 'B.2. în zona de protecție a monumentelor istorice': 2, 'B.2. în zone construite protejate': 3, 'B.2. cu valoare arhitecturală sau istorică deosebită': 4, 'B.3. cu caracter special, altele decât cele de la B.2': 5, 'B.3. cu caracter special, din categoria celor de la B.2': 6 }, E = Object.keys(F_A_01[zE])
    if (interv(v)) for (const k in b) if (are(zB, k)) r.add(zE + ': ' + E[b[k]])
    for (const g of ['C. Amenajări', 'D. Lucrări inginerești']) for (const o in F_A_01[g]) if (are(g, o)) r.add(g + ': ' + o)
    return [...r].join('|')
  },
  proiect: ({ v }) => desf(v) ? 'autorizarea desființării' : interv(v) ? 'intervenții asupra clădirilor existente' : 'autorizarea construirii',
  anexe: ({ v }) => ['a', 'b', 'c', 'd', 'e', ...(/mediu/i.test(T(v.avize)) ? ['f'] : []), ...(interv(v) && !desf(v) ? ['j'] : []), ...(!desf(v) && /nzeb/i.test(T(v.studii)) ? ['k'] : []), 'n', 'o', 'p', 'q'].map(k => k + ') ' + ANEXE_AC[k]).join('|'),
  avize: ({ v }) => T(v.avize),
  strada: ({ v }) => T(v.adresa).replace(/[\s,]+(?:nr\.?|numărul)\s*\d.*$/i, ''),
  denumire: ({ v }) => fp(desf(v) ? v.ace_fn : v.functiune),
  descriere: ({ v }) => [fp(desf(v) ? v.ace_fn : v.functiune), T(desf(v) ? v.ace_regim : v.regim) && 'regim de înălțime ' + fp(desf(v) ? v.ace_regim : v.regim)].filter(Boolean).join(', '),
  sistem: ({ v }) => fp(v.structura).split(/[.;\n]/)[0],
  material: ({ v }) => { const s = T(v.structura).toLowerCase(); return [[/beton/, 'beton armat'], [/zidări/, 'zidărie'], [/lemn/, 'lemn'], [/metal|oțel/, 'metal']].filter(x => x[0].test(s)).map(x => x[1]).join(', ') },
  acoperis: ({ v }) => { const s = T(v.acoperis); return [/șarpant/i.test(s) && 'șarpantă', /teras/i.test(s) && 'terasă'].filter(Boolean).join(' și ') },
  invelitoare: ({ v }) => { const s = fp(v.acoperis), m = /(?:învelitoare[aă]?|învelită)\s+(?:este\s+)?(?:din\s+|cu\s+)?(.+)$/is.exec(s); return m ? m[1] : s },
  finisaj: ({ v }) => [fp(v.fin_fat), T(v.tamplarie) && 'tâmplărie: ' + fp(v.tamplarie)].filter(Boolean).join('; '),
  utilizatori: ({ v, tip }) => tip === 'birouri' ? T(v.b_util) : '',
  utilitati: ({ v }) => [areUtil(v.apa) && 'apă', areUtil(v.canal) && 'canalizare', areUtil(v.electric) && 'energie electrică', /termoficare|rețea(ua)? termică/i.test(T(v.incalzire)) && 'energie termică', areUtil(v.gaz) && 'gaze naturale', areUtil(v.gunoi) && 'salubritate'].filter(Boolean).join('|'),
  foc: ({ v }) => [v.foc_evac, v.foc_inst, T(v.pciv) && 'Protecție civilă: ' + fp(v.pciv)].map(fp).filter(Boolean).join('. '),
  mediu: ({ v }) => [v.mediu_ex, v.mediu_f].map(fp).filter(Boolean).join('. '),
  camere: k => ({ v }) => { const n = camere(v.l_camere); return nr(v.l_unitati) === 1 && n && Math.min(n, 5) === k ? '1' : '' } }
for (const k of ['incalzire:incalzire', 'stabilitate:foc_nivel', 'masuri:santier']) { const [a, b] = k.split(':'); AUTO[a] = ({ v }) => fp(v[b]) }
