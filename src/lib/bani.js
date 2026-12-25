// „1.500,50”, „1500.50” și „1 500” se citesc la fel ca pe factură
export const suma = v => {
  let s = String(v ?? '').replace(/[^\d.,-]/g, '')
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  return parseFloat(s) || 0
}
export const lei = n => n.toLocaleString('ro-RO', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' RON'
export const situatie = facturi => (facturi || []).reduce((t, f) => {
  const s = suma(f.suma); t.total += s
  if (f.status === 'incasata') t.incasat += s; else if (f.status === 'restanta') t.restant += s
  return t
}, { total: 0, incasat: 0, restant: 0 })

// ── Control cost ──
export const CATEGORII = {
  colab: 'Colaboratori și specialiști', studii: 'Studii: topo, geotehnic, expertize', taxe: 'Taxe și avize',
  depl: 'Deplasări', print: 'Printuri', birou: 'Software și consumabile', timp: 'Timpul tău și biroul', alte: 'Alte cheltuieli',
}
export const TINTA = 30
const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100
const lista = x => Object.values(x || {})

// Orele și printurile sunt costuri interne: scad profitul, dar nu sunt plăți ale proiectului
export const intern = c => c.tip === 'ore' || c.tip === 'print'
// Costul estimat la final ia, la fiecare categorie, maximul dintre buget și cât s-a cheltuit deja
export const control = (contract = {}, cheltuieli, facturi) => {
  const valoare = suma(contract?.valoare), t = suma(contract?.marjaTinta), tinta = contract?.marjaTinta ? t : TINTA
  const cat = Object.keys(CATEGORII).map(k => {
    const chelt = r2(lista(cheltuieli).filter(c => (CATEGORII[c.cat] ? c.cat : 'alte') === k).reduce((a, c) => a + suma(c.suma), 0)), buget = suma(contract?.buget?.[k])
    return { k, chelt, buget, final: Math.max(chelt, buget), depasit: buget > 0 && chelt > buget ? r2(chelt - buget) : 0 }
  })
  const cheltuit = r2(cat.reduce((a, c) => a + c.chelt, 0)), final = r2(cat.reduce((a, c) => a + c.final, 0))
  const platit = r2(lista(cheltuieli).filter(c => c.platit !== false && !intern(c)).reduce((a, c) => a + suma(c.suma), 0)), incasat = situatie(lista(facturi)).incasat
  const profit = r2(valoare - final), marja = valoare > 0 ? profit / valoare * 100 : null
  return { valoare, tinta, cat, cheltuit, final, platit, dePlatit: r2(lista(cheltuieli).filter(c => c.platit === false && !intern(c)).reduce((a, c) => a + suma(c.suma), 0)), internTotal: r2(lista(cheltuieli).filter(intern).reduce((a, c) => a + suma(c.suma), 0)), incasat, numerar: r2(incasat - platit), profitAcum: r2(valoare - cheltuit), profit, marja, areBuget: cat.some(c => c.buget), areDate: cheltuit > 0 || final > 0,
    stare: marja === null ? 'fara' : marja < 0 ? 'pierdere' : marja + 1e-9 < tinta ? 'sub' : 'bine' }
}
export const STARE = { fara: 'Lipsește valoarea contractului', pierdere: 'În pierdere', sub: 'Sub țintă', bine: 'Pe țintă' }
export const pct = n => n.toLocaleString('ro-RO', { maximumFractionDigits: 1 }) + ' %'
