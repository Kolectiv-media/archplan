// Regulile ofertei. Tarifele nu stau în cod: se păstrează în contul biroului.
import { suma } from '../lib/bani.js'

export const STARI = { ciorna: 'Ciornă', trimisa: 'Trimisă', acceptata: 'Acceptată', refuzata: 'Refuzată' }
export const MODURI = { normal: 'Cu plată', gratuit: 'Oferit gratuit', reducere: 'Reducere din total' }
export const TVA = ['', 'Prețurile nu includ TVA.', 'Prețurile includ TVA.', 'Neplătitor de TVA.']
export const FAZE = { dtac: 'DTAC / PAC', pt: 'Proiect tehnic' }
export const TARIFE = [['arh', 'Arhitectură'], ['rez', 'Rezistență'], ['inst', 'Instalații']]

const S = (s, d, um, x = {}) => ({ s, d, um, cant: '', pret: '', auto: false, mod: 'normal', faza: '', ...x })
export const SERVICII = [
  S('Analiză teren', 'analiză urbanistică preliminară', 'buc'),
  S('Certificat de urbanism', 'documentație pentru obținerea certificatului de urbanism', 'buc', { cant: '1', mod: 'gratuit' }),
  S('Avize utilități', 'elaborare documentație, depunere, ridicare aviz*', 'buc'),
  S('Proiect DTAC', 'documentație autorizare: arhitectură și specialități (rezistență, instalații)', 'm²', { auto: true, faza: 'dtac' }),
  S('Proiect tehnic', 'proiect tehnic: arhitectură și specialități (rezistență, instalații)', 'm²', { auto: true, faza: 'pt' }),
  S('Asistență tehnică', 'suport execuție', 'buc'),
]
export const NOTA = '*Calculul pentru documentația de obținere a avizelor se va reactualiza după certificatul de urbanism.'
export const BONUS = 'la semnarea contractului oferim documentația pentru certificatul de urbanism'

const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100
export const arr = x => !x ? [] : Array.isArray(x) ? x : Object.values(x)
export const tarif = (t, f) => r2(TARIFE.reduce((a, [k]) => a + suma(t?.[f + '_' + k]), 0))
export const cantitate = (l, o) => l.auto ? suma(o.sup) : suma(l.cant)
export const valoare = (l, o) => { const v = r2(cantitate(l, o) * Math.abs(suma(l.pret))); return l.mod === 'gratuit' ? 0 : l.mod === 'reducere' ? -v : v }
export const total = o => r2(arr(o.linii).reduce((t, l) => t + valoare(l, o), 0))
export const eur = n => n.toLocaleString('ro-RO', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €'
export const nrf = n => n.toLocaleString('ro-RO', { maximumFractionDigits: 2 })
export const zi = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('.') : ''
export const azi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const panaLa = o => { const z = parseInt(o.zile); if (!o.data || !z) return ''; const d = new Date(o.data + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + z); return d.toISOString().slice(0, 10) }

// Numărul următor din an: cel mai mare folosit, plus unu
export const numar = (oferte, an = azi().slice(2, 4)) => {
  const n = oferte.map(o => new RegExp(`^SK_${an}_(\\d+)$`).exec(String(o.nr || '').trim())).filter(Boolean).map(m => +m[1])
  return `SK_${an}_${String(Math.max(0, ...n) + 1).padStart(3, '0')}`
}
export const cuTarife = (linii, t) => arr(linii).map(l => l.faza && tarif(t, l.faza) ? { ...l, pret: String(tarif(t, l.faza)).replace('.', ',') } : l)
export const nou = (oferte, set) => ({
  nr: numar(oferte), data: azi(), zile: '15', beneficiar: '', tel: '', email: '', proiect: '', amplasament: '', sup: '',
  linii: cuTarife(arr(set?.linii).length ? arr(set.linii).map(l => ({ ...S('', '', 'buc'), ...l })) : SERVICII, set?.tarife),
  bonus: set?.bonus ?? BONUS, nota: set?.nota ?? NOTA, tva: set?.tva || '', stare: 'ciorna',
})

export const probleme = (o, oferte = []) => [
  !o.nr?.trim() && 'Lipsește numărul ofertei',
  oferte.some(x => x.id !== o.id && x.nr?.trim() === o.nr?.trim()) && `Numărul ${o.nr} este folosit și la altă ofertă`,
  !o.data && 'Lipsește data', !o.beneficiar?.trim() && 'Lipsește beneficiarul', !o.proiect?.trim() && 'Lipsește proiectul',
  arr(o.linii).some(l => l.auto && suma(l.pret)) && !suma(o.sup) && 'Lipsește suprafața, iar unele servicii se calculează pe m²',
  arr(o.linii).some(l => cantitate(l, o) && !suma(l.pret) && l.mod === 'normal') && 'Un serviciu are cantitate, dar nu are preț',
  total(o) <= 0 && 'Totalul ofertei este zero sau negativ',
].filter(Boolean)

// Doar ce vede clientul. Telefonul, emailul, starea și tarifele interne nu intră aici.
export const publica = o => ({
  nr: o.nr || '', data: o.data || '', pana: panaLa(o), beneficiar: o.beneficiar || '', proiect: o.proiect || '', amplasament: o.amplasament || '', sup: suma(o.sup),
  linii: arr(o.linii).filter(l => l.s?.trim() && cantitate(l, o) > 0).map(l => ({ s: l.s, d: l.d || '', um: l.um || '', cant: cantitate(l, o), pret: Math.abs(suma(l.pret)), mod: l.mod, total: valoare(l, o) })),
  bonus: o.bonus || '', nota: o.nota || '', tva: o.tva || '', total: total(o),
})
export const amprenta = o => JSON.stringify(publica(o))
